#![windows_subsystem = "windows"]

use serde::Deserialize;
use serde_json::{json, Value};
use std::env;
use std::fs;
use std::io::{BufRead, BufReader, Read};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::{Arc, Mutex, OnceLock};
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder, EventLoopProxy};
use tao::window::{Icon, WindowBuilder};
use wry::http::{header::CONTENT_TYPE, Response};
use wry::WebViewBuilder;

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;

const CREATE_NO_WINDOW: u32 = 0x0800_0000;

const HTML_INDEX: &str = include_str!("../../app/src/main/assets/www/index.html");
const CSS_STYLES: &str = include_str!("../../app/src/main/assets/www/styles.css");
const JS_LESSONS: &str = include_str!("../../app/src/main/assets/www/lessons.js");
const JS_ARENA_120: &str = include_str!("../../app/src/main/assets/www/rustcode_120.js");
const JS_APP: &str = include_str!("../../app/src/main/assets/www/app.js");
const JS_PC_BRIDGE: &str = include_str!("pc_bridge.js");
const APP_ICON_RGBA: &[u8] = include_bytes!("../assets/icon_64.rgba");
const APP_ICON_PNG: &[u8] = include_bytes!("../../app/src/main/assets/www/icon.png");

#[derive(Debug)]
enum AppEvent {
    EvalJs(String),
}

#[derive(Deserialize)]
struct IpcReq {
    id: u64,
    method: String,
    args: Vec<Value>,
}

fn no_win(mut cmd: Command) -> Command {
    #[cfg(target_os = "windows")]
    {
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    cmd
}

fn pc_config_path() -> PathBuf {
    let base = env::var("APPDATA").unwrap_or_else(|_| env::temp_dir().to_string_lossy().into_owned());
    let dir = Path::new(&base).join("RustRush");
    let _ = fs::create_dir_all(&dir);
    dir.join("pc_config.json")
}

fn get_custom_base_dir() -> Option<String> {
    let raw = fs::read_to_string(pc_config_path()).ok()?;
    let j: Value = serde_json::from_str(&raw).ok()?;
    let b = j["baseDir"].as_str()?.trim().trim_end_matches('\\').to_string();
    if b.is_empty() { None } else { Some(b) }
}

fn set_custom_base_dir(base: &str) -> Result<(), String> {
    let clean = base.trim().trim_end_matches('\\');
    let j = json!({ "baseDir": clean });
    fs::write(pc_config_path(), j.to_string()).map_err(|e| e.to_string())
}

fn active_rustup_home() -> Option<String> {
    get_custom_base_dir()
        .map(|b| format!("{b}\\rustup"))
        .or_else(|| env::var("RUSTUP_HOME").ok())
}

fn active_cargo_home() -> Option<String> {
    get_custom_base_dir()
        .map(|b| format!("{b}\\cargo"))
        .or_else(|| env::var("CARGO_HOME").ok())
}

fn apply_storage_env(cmd: &mut Command) {
    cmd.env("PATH", enriched_path());
    if let Some(rh) = active_rustup_home() {
        cmd.env("RUSTUP_HOME", rh);
    }
    if let Some(ch) = active_cargo_home() {
        cmd.env("CARGO_HOME", ch);
    }
}

fn enriched_path() -> String {
    let cur = env::var("PATH").unwrap_or_default();
    let user_profile = env::var("USERPROFILE").unwrap_or_else(|_| ".".into());
    let mut extra = Vec::<String>::new();
    if let Some(b) = get_custom_base_dir() {
        extra.push(format!("{b}\\cargo\\bin"));
        extra.push(format!("{b}\\tools\\VSCode\\bin"));
        extra.push(format!("{b}\\tools\\Git\\cmd"));
        extra.push(format!("{b}\\tools\\Zed"));
    }
    extra.extend([
        format!("{user_profile}\\.cargo\\bin"),
        format!("{user_profile}\\AppData\\Local\\Programs\\Microsoft VS Code\\bin"),
        format!("{user_profile}\\AppData\\Local\\Microsoft\\WindowsApps"),
        "C:\\Program Files\\Git\\cmd".into(),
        "C:\\Program Files\\LLVM\\bin".into(),
    ]);
    let mut parts: Vec<String> = extra.into_iter().filter(|p| Path::new(p).exists()).collect();
    if !cur.is_empty() {
        parts.push(cur);
    }
    parts.join(";")
}

fn find_bin_in_dir(dir: &Path, bin: &str) -> Option<PathBuf> {
    let lower = bin.to_ascii_lowercase();
    if lower.ends_with(".exe") || lower.ends_with(".cmd") || lower.ends_with(".bat") || lower.ends_with(".com") {
        let exact = dir.join(bin);
        if exact.is_file() {
            return Some(exact);
        }
    }
    for ext in [".exe", ".cmd", ".bat", ".com"] {
        let cand = dir.join(format!("{bin}{ext}"));
        if cand.is_file() {
            return Some(cand);
        }
    }
    None
}

fn find_tool(bin: &str) -> Option<PathBuf> {
    let path_env = enriched_path();
    for dir in path_env.split(';') {
        if dir.trim().is_empty() {
            continue;
        }
        if let Some(p) = find_bin_in_dir(Path::new(dir), bin) {
            return Some(p);
        }
    }
    None
}

fn build_tool_command(program: &str) -> Command {
    let trimmed = program.trim();
    let lower = trimmed.to_ascii_lowercase();
    if lower.ends_with(".cmd") || lower.ends_with(".bat") {
        let mut cmd = no_win(Command::new("cmd"));
        cmd.args(["/C", trimmed]);
        cmd
    } else {
        no_win(Command::new(trimmed))
    }
}

fn http_agent() -> &'static ureq::Agent {
    static AGENT: OnceLock<ureq::Agent> = OnceLock::new();
    AGENT.get_or_init(|| {
        let tls = native_tls::TlsConnector::new().expect("native-tls init");
        ureq::AgentBuilder::new()
            .tls_connector(Arc::new(tls))
            .build()
    })
}

fn emit_pc_log(proxy: &EventLoopProxy<AppEvent>, line: &str, replace_last: bool) {
    let script = format!(
        "window.__pcStreamLog && window.__pcStreamLog({}, {});",
        json!(line),
        replace_last
    );
    let _ = proxy.send_event(AppEvent::EvalJs(script));
}

fn run_cmd_capture(program: &str, args: &[&str], cwd: Option<&Path>) -> (bool, String) {
    let mut cmd = build_tool_command(program);
    apply_storage_env(&mut cmd);
    cmd.args(args);
    if let Some(dir) = cwd {
        cmd.current_dir(dir);
    }
    match cmd.output() {
        Ok(out) => {
            let stdout = String::from_utf8_lossy(&out.stdout).to_string();
            let stderr = String::from_utf8_lossy(&out.stderr).to_string();
            let combined = format!("{}{}", stdout, stderr).trim().to_string();
            (out.status.success(), combined)
        }
        Err(e) => (false, format!("Не удалось запустить `{program}`: {e}")),
    }
}

fn run_cmd_stream(program: &str, args: &[&str], cwd: Option<&Path>, proxy: &EventLoopProxy<AppEvent>) -> (bool, String) {
    run_cmd_stream_env(program, args, cwd, &[], proxy)
}

fn run_cmd_stream_env(program: &str, args: &[&str], cwd: Option<&Path>, extra_envs: &[(&str, &str)], proxy: &EventLoopProxy<AppEvent>) -> (bool, String) {
    let mut cmd = build_tool_command(program);
    apply_storage_env(&mut cmd);
    for (k, v) in extra_envs {
        cmd.env(k, v);
    }
    cmd.args(args);
    if let Some(dir) = cwd {
        cmd.current_dir(dir);
    }
    cmd.stdout(Stdio::piped()).stderr(Stdio::piped());

    let mut child = match cmd.spawn() {
        Ok(c) => c,
        Err(e) => return (false, format!("Не удалось запустить `{program}`: {e}")),
    };

    let collected = Arc::new(Mutex::new(Vec::<String>::new()));

    let out_pipe = child.stdout.take();
    let err_pipe = child.stderr.take();

    let c1 = Arc::clone(&collected);
    let p1 = proxy.clone();
    let t_out = std::thread::spawn(move || {
        if let Some(pipe) = out_pipe {
            let reader = BufReader::new(pipe);
            for line in reader.lines().map_while(Result::ok) {
                let clean = line.trim().to_string();
                if !clean.is_empty() {
                    emit_pc_log(&p1, &clean, false);
                    c1.lock().unwrap().push(clean);
                }
            }
        }
    });

    let c2 = Arc::clone(&collected);
    let p2 = proxy.clone();
    let t_err = std::thread::spawn(move || {
        if let Some(pipe) = err_pipe {
            let reader = BufReader::new(pipe);
            for line in reader.lines().map_while(Result::ok) {
                let clean = line.trim().to_string();
                if !clean.is_empty() {
                    emit_pc_log(&p2, &clean, false);
                    c2.lock().unwrap().push(clean);
                }
            }
        }
    });

    let ok = child.wait().map(|s| s.success()).unwrap_or(false);
    let _ = t_out.join();
    let _ = t_err.join();
    let full = collected.lock().unwrap().join("\n");
    (ok, full)
}

fn progress_candidate_paths() -> Vec<PathBuf> {
    let mut list = Vec::new();
    let appdata = env::var("APPDATA").unwrap_or_else(|_| env::temp_dir().to_string_lossy().into_owned());
    let ad_dir = Path::new(&appdata).join("RustRush");
    let _ = fs::create_dir_all(&ad_dir);
    list.push(ad_dir.join("progress.json"));
    list.push(ad_dir.join("progress.json.bak"));

    if let Ok(exe) = env::current_exe() {
        if let Some(dir) = exe.parent() {
            list.push(dir.join("rustrush_progress.json"));
        }
    }
    if let Some(b) = get_custom_base_dir() {
        let bdir = PathBuf::from(format!("{b}\\backups"));
        let _ = fs::create_dir_all(&bdir);
        list.push(bdir.join("rustrush_progress.json"));
    }
    if let Ok(up) = env::var("USERPROFILE") {
        let docs = Path::new(&up).join("Documents");
        if docs.exists() {
            list.push(docs.join("RustRush_Progress_Backup.json"));
        }
    }
    list
}

fn progress_score(raw: &str) -> (u64, u64) {
    let v: Value = match serde_json::from_str::<Value>(raw) {
        Ok(x) if x.is_object() => x,
        _ => return (0, 0),
    };
    let xp = v["xp"].as_u64().unwrap_or(0);
    let done = v["done"].as_array().map(|a| a.len() as u64).unwrap_or(0);
    let arena = v["arenaDone"].as_array().map(|a| a.len() as u64).unwrap_or(0);
    let ts = v["savedAtMs"].as_u64().unwrap_or(0);
    (xp * 100 + done + arena, ts)
}

fn load_best_progress() -> String {
    let mut best_raw = "{}".to_string();
    let mut best_key = (0u64, 0u64);
    for p in progress_candidate_paths() {
        if let Ok(txt) = fs::read_to_string(&p) {
            let key = progress_score(&txt);
            if key > best_key || (best_raw == "{}" && txt.trim().starts_with('{')) {
                best_key = key;
                best_raw = txt;
            }
        }
    }
    best_raw
}

fn save_progress_everywhere(raw: &str) -> Vec<String> {
    let mut saved_paths = Vec::new();
    let mut enriched = raw.to_string();
    if let Ok(mut v) = serde_json::from_str::<Value>(raw) {
        if let Some(obj) = v.as_object_mut() {
            let now_ms = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .map(|d| d.as_millis() as u64)
                .unwrap_or(0);
            obj.insert("savedAtMs".into(), json!(now_ms));
            enriched = v.to_string();
        }
    }
    for p in progress_candidate_paths() {
        if p.file_name().and_then(|n| n.to_str()) == Some("progress.json.bak") {
            let _ = fs::write(&p, &enriched);
            continue;
        }
        let tmp = p.with_extension("json.tmp");
        if fs::write(&tmp, &enriched).is_ok() {
            if fs::rename(&tmp, &p).is_err() {
                let _ = fs::write(&p, &enriched);
                let _ = fs::remove_file(&tmp);
            }
            saved_paths.push(p.to_string_lossy().into_owned());
        }
    }
    saved_paths
}

fn default_projects_dir() -> String {
    if let Some(b) = get_custom_base_dir() {
        return format!("{b}\\projects\\my_rust_app");
    }
    let up = env::var("USERPROFILE").unwrap_or_else(|_| "C:\\Users\\Public".into());
    format!("{up}\\RustProjects\\my_rust_app")
}

fn run_rust_code(code: &str) -> Value {
    if let Some(rustc_path) = find_tool("rustc") {
        let stamp = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_millis())
            .unwrap_or(1);
        let pid = std::process::id();
        let src_path = env::temp_dir().join(format!("rustrush_{pid}_{stamp}.rs"));
        let exe_path = env::temp_dir().join(format!("rustrush_{pid}_{stamp}.exe"));

        if fs::write(&src_path, code).is_ok() {
            let mut rcmd = no_win(Command::new(&rustc_path));
            apply_storage_env(&mut rcmd);
            let compile_out = rcmd
                .arg("--edition=2021")
                .arg(&src_path)
                .arg("-o")
                .arg(&exe_path)
                .output();
            let _ = fs::remove_file(&src_path);

            match compile_out {
                Ok(cout) if cout.status.success() => {
                    let run_res = no_win(Command::new(&exe_path)).output();
                    let _ = fs::remove_file(&exe_path);
                    match run_res {
                        Ok(rout) => {
                            let stdout = String::from_utf8_lossy(&rout.stdout).to_string();
                            let stderr = String::from_utf8_lossy(&rout.stderr).to_string();
                            return json!({
                                "ok": true,
                                "local": true,
                                "success": rout.status.success(),
                                "stdout": stdout,
                                "stderr": stderr
                            });
                        }
                        Err(e) => {
                            return json!({
                                "ok": true,
                                "local": true,
                                "success": false,
                                "stdout": "",
                                "stderr": format!("Ошибка запуска exe: {e}")
                            });
                        }
                    }
                }
                Ok(cout) => {
                    let _ = fs::remove_file(&exe_path);
                    let stderr = String::from_utf8_lossy(&cout.stderr).to_string();
                    return json!({
                        "ok": true,
                        "local": true,
                        "success": false,
                        "stdout": "",
                        "stderr": stderr
                    });
                }
                Err(_) => {}
            }
        }
    }

    // Fallback to official Rust Playground if local rustc is not installed yet
    let payload = json!({
        "channel": "stable",
        "mode": "debug",
        "edition": "2021",
        "crateType": "bin",
        "tests": false,
        "code": code
    });
    match http_agent()
        .post("https://play.rust-lang.org/execute")
        .set("Content-Type", "application/json")
        .send_json(payload)
    {
        Ok(resp) => match resp.into_json::<Value>() {
            Ok(v) => json!({
                "ok": true,
                "local": false,
                "success": v.get("success").and_then(|x| x.as_bool()).unwrap_or(false),
                "stdout": v.get("stdout").and_then(|x| x.as_str()).unwrap_or(""),
                "stderr": v.get("stderr").and_then(|x| x.as_str()).unwrap_or("")
            }),
            Err(e) => json!({ "ok": false, "message": format!("Ошибка ответа playground: {e}") }),
        },
        Err(e) => json!({
            "ok": false,
            "offline": true,
            "message": format!("Нет локального rustc и нет сети ({e}). Установи Rust в разделе «🖥 ПК и Крейты»!")
        }),
    }
}

fn ask_ai_mentor(api_key: &str, context: &str, question: &str) -> Value {
    let key = api_key.trim();
    if key.is_empty() {
        return json!({
            "ok": false,
            "message": "Вставь бесплатный API-ключ Google AI Studio или нажми «Открыть Gemini»."
        });
    }
    let prompt = format!(
        "Ты — дружелюбный наставник RustRush на ПК (как JavaRush + Duolingo).\n\
         Если ученик застрял в задаче — НЕ пиши готовое решение целиком сразу, сначала дай наводку, объясни ошибку rustc или покажи 1-2 строки идеи.\n\n\
         Контекст:\n{context}\n\nВопрос:\n{question}"
    );
    let url = format!(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={key}"
    );
    let body = json!({
        "contents": [{ "parts": [{ "text": prompt }] }]
    });
    match http_agent()
        .post(&url)
        .set("Content-Type", "application/json")
        .send_json(body)
    {
        Ok(resp) => match resp.into_json::<Value>() {
            Ok(v) => {
                let txt = v["candidates"][0]["content"]["parts"][0]["text"]
                    .as_str()
                    .unwrap_or("")
                    .to_string();
                json!({ "ok": !txt.is_empty(), "text": if txt.is_empty() { "Пустой ответ".into() } else { txt } })
            }
            Err(e) => json!({ "ok": false, "message": format!("Ошибка JSON: {e}") }),
        },
        Err(e) => json!({ "ok": false, "message": format!("Ошибка Gemini API: {e}") }),
    }
}

fn is_newer_ver(remote: &str, current: &str) -> bool {
    let parse = |s: &str| -> Vec<u32> {
        s.split('.').filter_map(|p| p.parse::<u32>().ok()).collect()
    };
    let r = parse(remote);
    let c = parse(current);
    let len = r.len().max(c.len());
    for i in 0..len {
        let rv = *r.get(i).unwrap_or(&0);
        let cv = *c.get(i).unwrap_or(&0);
        if rv > cv { return true; }
        if rv < cv { return false; }
    }
    false
}

fn check_updates(repo: &str) -> Value {
    let url = format!("https://api.github.com/repos/{}/releases/latest", repo.trim());
    match http_agent()
        .get(&url)
        .set("Accept", "application/vnd.github+json")
        .set("User-Agent", "RustRush-PC")
        .call()
    {
        Ok(resp) => match resp.into_json::<Value>() {
            Ok(j) => {
                let tag = j["tag_name"].as_str().unwrap_or("").trim();
                let remote = tag.trim_start_matches('v').trim_start_matches('V');
                let cur = env!("CARGO_PKG_VERSION");
                let mut asset_url = String::new();
                if let Some(arr) = j["assets"].as_array() {
                    for a in arr {
                        let name = a["name"].as_str().unwrap_or("");
                        if name.ends_with(".zip") {
                            asset_url = a["browser_download_url"].as_str().unwrap_or("").to_string();
                            break;
                        }
                    }
                    if asset_url.is_empty() {
                        for a in arr {
                            let name = a["name"].as_str().unwrap_or("");
                            if name.ends_with(".exe") {
                                asset_url = a["browser_download_url"].as_str().unwrap_or("").to_string();
                                break;
                            }
                        }
                    }
                }
                let has_upd = !remote.is_empty() && is_newer_ver(remote, cur);
                json!({
                    "ok": true,
                    "currentVersion": cur,
                    "latestVersion": remote,
                    "hasUpdate": has_upd,
                    "apkUrl": asset_url,
                    "releaseUrl": j["html_url"].as_str().unwrap_or("")
                })
            }
            Err(e) => json!({ "ok": false, "message": format!("Ошибка JSON: {e}") }),
        },
        Err(e) => json!({ "ok": false, "message": format!("Ошибка сети GitHub: {e}") }),
    }
}

fn install_update_pc(zip_url: &str, proxy: &EventLoopProxy<AppEvent>) -> Value {
    if !zip_url.starts_with("https://") {
        return json!({ "ok": false, "message": "Некорректная ссылка на обновление" });
    }
    let exe_path = match env::current_exe() {
        Ok(p) => p,
        Err(e) => return json!({ "ok": false, "message": format!("Не найден путь exe: {e}") }),
    };
    let app_dir = match exe_path.parent() {
        Some(d) => d.to_path_buf(),
        None => return json!({ "ok": false, "message": "Не определена папка программы" }),
    };

    emit_pc_log(proxy, "⬇ Скачиваю обновление RustRush ПК…", false);
    let dl = http_agent().get(zip_url).set("User-Agent", "RustRush-PC").call();
    let resp = match dl {
        Ok(r) => r,
        Err(e) => return json!({ "ok": false, "message": format!("Ошибка скачивания: {e}") }),
    };

    let total_bytes: u64 = resp.header("Content-Length").and_then(|s| s.parse().ok()).unwrap_or(0);
    let pid = std::process::id();
    let zip_path = env::temp_dir().join(format!("rustrush_pc_upd_{pid}.zip"));
    let unpack_dir = env::temp_dir().join(format!("rustrush_pc_unpack_{pid}"));
    let _ = fs::remove_dir_all(&unpack_dir);

    let mut file = match fs::File::create(&zip_path) {
        Ok(f) => f,
        Err(e) => return json!({ "ok": false, "message": format!("Ошибка записи архива: {e}") }),
    };
    let mut reader = resp.into_reader();
    let mut buf = [0u8; 65536];
    let mut downloaded: u64 = 0;
    let mut last_rep: u64 = 0;
    loop {
        match reader.read(&mut buf) {
            Ok(0) => break,
            Ok(n) => {
                if std::io::Write::write_all(&mut file, &buf[..n]).is_err() {
                    return json!({ "ok": false, "message": "Ошибка записи архива на диск" });
                }
                downloaded += n as u64;
                if downloaded - last_rep >= 131_072 || (total_bytes > 0 && downloaded >= total_bytes) {
                    last_rep = downloaded;
                    let mb = downloaded as f64 / (1024.0 * 1024.0);
                    if total_bytes > 0 {
                        let pct = ((downloaded as f64 / total_bytes as f64) * 100.0).min(100.0) as u32;
                        emit_pc_log(proxy, &format!("⬇ Обновление: {mb:.2} МБ ({pct}%)"), true);
                    }
                }
            }
            Err(e) => return json!({ "ok": false, "message": format!("Обрыв загрузки: {e}") }),
        }
    }
    drop(file);

    emit_pc_log(proxy, "📦 Распаковываю и заменяю файлы в папке программы…", false);
    if zip_url.ends_with(".zip") {
        let ps = format!(
            "Expand-Archive -Path '{}' -DestinationPath '{}' -Force",
            zip_path.to_string_lossy().replace('\'', "''"),
            unpack_dir.to_string_lossy().replace('\'', "''")
        );
        let (ok, log) = run_cmd_capture("powershell", &["-NoProfile", "-Command", &ps], None);
        if !ok || !unpack_dir.join("rustrush-pc.exe").exists() {
            return json!({ "ok": false, "message": format!("Ошибка распаковки: {log}") });
        }
    } else {
        let _ = fs::create_dir_all(&unpack_dir);
        let _ = fs::copy(&zip_path, unpack_dir.join("rustrush-pc.exe"));
    }

    let bat_path = env::temp_dir().join(format!("rustrush_apply_{pid}.cmd"));
    let src_str = unpack_dir.to_string_lossy().replace('/', "\\");
    let dst_str = app_dir.to_string_lossy().replace('/', "\\");
    let exe_str = exe_path.to_string_lossy().replace('/', "\\");
    let bat_body = format!(
        "@echo off\r\n\
         ping -n 2 127.0.0.1 >nul\r\n\
         xcopy /Y /E \"{src_str}\\*\" \"{dst_str}\\\" >nul\r\n\
         rmdir /S /Q \"{src_str}\" >nul 2>&1\r\n\
         del /Q \"{}\" >nul 2>&1\r\n\
         start \"\" \"{exe_str}\"\r\n\
         del \"%~f0\" >nul 2>&1\r\n",
        zip_path.to_string_lossy().replace('/', "\\")
    );
    if let Err(e) = fs::write(&bat_path, bat_body) {
        return json!({ "ok": false, "message": format!("Ошибка создания скрипта обновления: {e}") });
    }

    match no_win(Command::new("cmd"))
        .args(["/c", &bat_path.to_string_lossy()])
        .spawn()
    {
        Ok(_) => {
            std::thread::spawn(|| {
                std::thread::sleep(std::time::Duration::from_millis(350));
                std::process::exit(0);
            });
            json!({ "ok": true, "message": "Обновляю файлы и перезапускаю программу…" })
        }
        Err(e) => json!({ "ok": false, "message": format!("Не удалось запустить автообновление: {e}") }),
    }
}

struct DrivePaths {
    is_d: bool,
    base: String,
    rustup_home: String,
    cargo_home: String,
    downloads_dir: PathBuf,
    vscode_ext_dir: String,
}

fn resolve_drive_paths(target_drive: &str, custom_d_base: &str) -> DrivePaths {
    let up = env::var("USERPROFILE").unwrap_or_else(|_| "C:\\Users\\Public".into());
    if target_drive.eq_ignore_ascii_case("D") {
        let mut b = custom_d_base.trim().replace('/', "\\");
        if b.is_empty() {
            b = get_custom_base_dir().unwrap_or_else(|| "D:\\RustDev".into());
        }
        b = b.trim_end_matches('\\').to_string();
        if b.len() == 2 && b.ends_with(':') {
            b.push_str("\\RustDev");
        }
        let dl = PathBuf::from(format!("{b}\\downloads"));
        let _ = fs::create_dir_all(&dl);
        let ext = format!("{b}\\tools\\VSCode\\extensions");
        let _ = fs::create_dir_all(&ext);
        DrivePaths {
            is_d: true,
            rustup_home: format!("{b}\\rustup"),
            cargo_home: format!("{b}\\cargo"),
            downloads_dir: dl,
            vscode_ext_dir: ext,
            base: b,
        }
    } else {
        DrivePaths {
            is_d: false,
            base: up.clone(),
            rustup_home: format!("{up}\\.rustup"),
            cargo_home: format!("{up}\\.cargo"),
            downloads_dir: env::temp_dir(),
            vscode_ext_dir: format!("{up}\\.vscode\\extensions"),
        }
    }
}

fn scan_dual_tool(bin: &str, flag: &str, custom_d: &str) -> Value {
    let up = env::var("USERPROFILE").unwrap_or_else(|_| ".".into());
    let d_base = if custom_d.trim().is_empty() {
        get_custom_base_dir().unwrap_or_else(|| "D:\\RustDev".into())
    } else {
        custom_d.trim().trim_end_matches('\\').to_string()
    };

    let d_dirs = [
        format!("{d_base}\\cargo\\bin"),
        format!("{d_base}\\tools\\VSCode\\bin"),
        format!("{d_base}\\tools\\VSCode"),
        format!("{d_base}\\tools\\Git\\cmd"),
        format!("{d_base}\\tools\\Zed"),
        format!("{d_base}\\tools\\RustRover\\bin"),
    ];
    let c_dirs = [
        format!("{up}\\.cargo\\bin"),
        format!("{up}\\AppData\\Local\\Programs\\Microsoft VS Code\\bin"),
        format!("{up}\\AppData\\Local\\Programs\\Zed\\bin"),
        format!("{up}\\AppData\\Local\\Microsoft\\WindowsApps"),
        "C:\\Program Files\\Git\\cmd".into(),
        "C:\\Program Files\\Microsoft VS Code\\bin".into(),
    ];

    let probe = |dirs: &[String]| -> Option<PathBuf> {
        for d in dirs {
            if let Some(p) = find_bin_in_dir(Path::new(d), bin) {
                return Some(p);
            }
        }
        None
    };

    let found_d = probe(&d_dirs);
    let mut found_c = probe(&c_dirs);
    if found_c.is_none() {
        if let Some(any) = find_tool(bin) {
            let s = any.to_string_lossy().to_lowercase();
            if !s.starts_with(&d_base.to_lowercase()) {
                found_c = Some(any);
            }
        }
    }

    let where_str = match (&found_d, &found_c) {
        (Some(_), Some(_)) => "D: + C:",
        (Some(_), None) => "D:",
        (None, Some(_)) => "C:",
        (None, None) => "",
    };

    if let Some(p) = found_d.or(found_c) {
        let (ok_ver, out) = run_cmd_capture(p.to_string_lossy().as_ref(), &[flag], None);
        let first = out.lines().next().unwrap_or("установлен").trim().to_string();
        json!({
            "installed": ok_ver,
            "where": where_str,
            "path": p.to_string_lossy(),
            "version": format!("[{where_str}] {first}")
        })
    } else {
        json!({ "installed": false, "where": "", "path": "", "version": "не найден (нет ни на C:, ни на D:)" })
    }
}

fn scan_vscode_exts(custom_d: &str) -> Value {
    let up = env::var("USERPROFILE").unwrap_or_else(|_| ".".into());
    let d_base = if custom_d.trim().is_empty() {
        get_custom_base_dir().unwrap_or_else(|| "D:\\RustDev".into())
    } else {
        custom_d.trim().trim_end_matches('\\').to_string()
    };
    let has_ra_in = |dir: &str| -> bool {
        if let Ok(entries) = fs::read_dir(dir) {
            for e in entries.flatten() {
                if e.file_name().to_string_lossy().to_lowercase().contains("rust-analyzer") {
                    return true;
                }
            }
        }
        false
    };
    let in_d = has_ra_in(&format!("{d_base}\\tools\\VSCode\\extensions"));
    let in_c = has_ra_in(&format!("{up}\\.vscode\\extensions"));
    let where_str = match (in_d, in_c) {
        (true, true) => "D: + C:",
        (true, false) => "D:",
        (false, true) => "C:",
        (false, false) => "",
    };
    if in_d || in_c {
        json!({ "installed": true, "where": where_str, "version": format!("[{where_str}] rust-analyzer найден") })
    } else {
        json!({ "installed": false, "where": "", "version": "плагины не найдены (C: / D:)" })
    }
}

fn scan_pc_env(custom_d: &str) -> Value {
    let d_base = if custom_d.trim().is_empty() {
        get_custom_base_dir().unwrap_or_else(|| "D:\\RustDev".into())
    } else {
        custom_d.trim().trim_end_matches('\\').to_string()
    };
    json!({
        "defaultProjectDir": default_projects_dir(),
        "customBaseDir": get_custom_base_dir().unwrap_or_default(),
        "suggestedBaseDir": d_base,
        "rustc": scan_dual_tool("rustc", "--version", &d_base),
        "cargo": scan_dual_tool("cargo", "--version", &d_base),
        "rustup": scan_dual_tool("rustup", "--version", &d_base),
        "git": scan_dual_tool("git", "--version", &d_base),
        "code": scan_dual_tool("code", "--version", &d_base),
        "vsc_exts": scan_vscode_exts(&d_base),
        "winget": scan_dual_tool("winget", "--version", &d_base)
    })
}

fn migrate_to_custom_base(target_raw: &str, proxy: &EventLoopProxy<AppEvent>) -> Value {
    let mut base = target_raw.trim().replace('/', "\\");
    if base.is_empty() {
        base = "D:\\RustDev".into();
    }
    base = base.trim_end_matches('\\').to_string();
    if base.len() == 2 && base.ends_with(':') {
        base.push_str("\\RustDev");
    }

    let drive_prefix: String = base.chars().take(3).collect();
    if drive_prefix.ends_with(":\\") && !Path::new(&drive_prefix).exists() {
        return json!({
            "ok": false,
            "log": format!("Диск {drive_prefix} не найден на этом ПК! Проверь букву диска.")
        });
    }

    let sub_rustup = format!("{base}\\rustup");
    let sub_cargo = format!("{base}\\cargo");
    let sub_projects = format!("{base}\\projects");
    let sub_downloads = format!("{base}\\downloads");
    let sub_tools = format!("{base}\\tools");

    for d in [&sub_rustup, &sub_cargo, &sub_projects, &sub_downloads, &sub_tools] {
        if let Err(e) = fs::create_dir_all(d) {
            return json!({ "ok": false, "log": format!("Не удалось создать {d}: {e}") });
        }
    }
    emit_pc_log(proxy, &format!("📁 Созданы папки в {base} (rustup, cargo, projects, downloads, tools)"), false);

    let up = env::var("USERPROFILE").unwrap_or_default();
    let mut moved_summary = Vec::<String>::new();
    let pairs = [
        (format!("{up}\\.rustup"), sub_rustup.clone(), "rustup"),
        (format!("{up}\\.cargo"), sub_cargo.clone(), "cargo"),
        (format!("{up}\\RustProjects"), sub_projects.clone(), "projects"),
    ];

    for (src, dst, label) in pairs {
        if Path::new(&src).exists() && src.to_lowercase() != dst.to_lowercase() {
            emit_pc_log(proxy, &format!("📦 Переношу {src} → {dst}…"), false);
            let mut cmd = no_win(Command::new("robocopy"));
            cmd.args([&src, &dst, "/E", "/MOVE", "/R:1", "/W:1", "/NP"]);
            match cmd.status() {
                Ok(st) if st.code().unwrap_or(16) < 8 => {
                    let _ = fs::remove_dir_all(&src);
                    moved_summary.push(format!("✔ {label}: перенесено с C: в {dst}"));
                }
                Ok(st) => {
                    moved_summary.push(format!("⚠ {label}: robocopy код {:?}", st.code()));
                }
                Err(e) => {
                    moved_summary.push(format!("⚠ {label}: ошибка {e}"));
                }
            }
        } else {
            moved_summary.push(format!("✔ {label}: готово к скачиванию в {dst}"));
        }
    }

    if let Err(e) = set_custom_base_dir(&base) {
        return json!({ "ok": false, "log": format!("Ошибка сохранения настроек: {e}") });
    }

    // Update Windows User Environment Variables so IDE & terminals use D:\RustDev too
    emit_pc_log(proxy, "⚙ Обновляю переменные среды Windows (RUSTUP_HOME, CARGO_HOME, Path)…", false);
    let ps_cmd = format!(
        "[Environment]::SetEnvironmentVariable('RUSTUP_HOME', '{}', 'User'); \
         [Environment]::SetEnvironmentVariable('CARGO_HOME', '{}', 'User'); \
         $bin = '{}\\bin'; \
         $cur = [Environment]::GetEnvironmentVariable('Path', 'User'); \
         if ([string]::IsNullOrEmpty($cur)) {{ $next = $bin }} \
         elseif (($cur -split ';') -notcontains $bin) {{ $next = \"$bin;$cur\" }} \
         else {{ $next = $cur }}; \
         [Environment]::SetEnvironmentVariable('Path', $next, 'User')",
        sub_rustup.replace('\'', "''"),
        sub_cargo.replace('\'', "''"),
        sub_cargo.replace('\'', "''")
    );
    let (ps_ok, ps_log) = run_cmd_capture("powershell", &["-NoProfile", "-Command", &ps_cmd], None);
    if !ps_ok && !ps_log.is_empty() {
        moved_summary.push(format!("⚠ Переменные среды: {ps_log}"));
    } else {
        moved_summary.push("✔ Переменные среды RUSTUP_HOME / CARGO_HOME / Path настроены!".into());
    }

    let report = moved_summary.join("\n");
    emit_pc_log(proxy, &report, false);
    json!({
        "ok": true,
        "baseDir": base,
        "defaultProjectDir": default_projects_dir(),
        "log": format!("Всё настроено на {base}!\n{report}")
    })
}

fn winget_install_with_dir(pkg_id: &str, folder_name: &str, dp: &DrivePaths, proxy: &EventLoopProxy<AppEvent>) -> (bool, String) {
    if dp.is_d {
        let loc = format!("{}\\tools\\{folder_name}", dp.base);
        let _ = fs::create_dir_all(&loc);
        emit_pc_log(proxy, &format!("⬇ winget install {pkg_id} → {loc}…"), false);
        let (ok, log) = run_cmd_stream(
            "winget",
            &["install", "-e", "--id", pkg_id, "--location", &loc, "--accept-package-agreements", "--accept-source-agreements"],
            None,
            proxy,
        );
        if ok {
            return (true, log);
        }
        emit_pc_log(proxy, "ℹ Установщик не поддерживает --location, пробую стандартный режим…", false);
    } else {
        emit_pc_log(proxy, &format!("⬇ winget install {pkg_id} (диск C:)…"), false);
    }
    run_cmd_stream(
        "winget",
        &["install", "-e", "--id", pkg_id, "--accept-package-agreements", "--accept-source-agreements"],
        None,
        proxy,
    )
}

fn install_tool(kind: &str, target_drive: &str, custom_d_base: &str, proxy: &EventLoopProxy<AppEvent>) -> Value {
    let dp = resolve_drive_paths(target_drive, custom_d_base);
    let drive_tag = if dp.is_d { &dp.base } else { "C: (по умолчанию)" };
    let envs = [
        ("RUSTUP_HOME", dp.rustup_home.as_str()),
        ("CARGO_HOME", dp.cargo_home.as_str()),
    ];

    match kind {
        "rust_gnu" => {
            let tmp_init = dp.downloads_dir.join("rustup-init-pc.exe");
            emit_pc_log(proxy, &format!("⬇ Качаю rustup-init.exe (цель: {drive_tag})…"), false);
            let dl = http_agent()
                .get("https://static.rust-lang.org/rustup/dist/x86_64-pc-windows-gnu/rustup-init.exe")
                .call();
            match dl {
                Ok(resp) => {
                    let total_bytes: u64 = resp
                        .header("Content-Length")
                        .and_then(|s| s.parse().ok())
                        .unwrap_or(0);
                    let mut reader = resp.into_reader();
                    let mut file = match fs::File::create(&tmp_init) {
                        Ok(f) => f,
                        Err(e) => return json!({ "ok": false, "log": format!("Не удалось создать файл: {e}") }),
                    };
                    let mut buf = [0u8; 65536];
                    let mut downloaded: u64 = 0;
                    let mut last_report: u64 = 0;
                    loop {
                        match reader.read(&mut buf) {
                            Ok(0) => break,
                            Ok(n) => {
                                if std::io::Write::write_all(&mut file, &buf[..n]).is_err() {
                                    return json!({ "ok": false, "log": "Ошибка записи на диск" });
                                }
                                downloaded += n as u64;
                                if downloaded - last_report >= 262_144 || (total_bytes > 0 && downloaded >= total_bytes) {
                                    last_report = downloaded;
                                    let mb = downloaded as f64 / (1024.0 * 1024.0);
                                    if total_bytes > 0 {
                                        let tot_mb = total_bytes as f64 / (1024.0 * 1024.0);
                                        let pct = ((downloaded as f64 / total_bytes as f64) * 100.0).min(100.0) as u32;
                                        emit_pc_log(proxy, &format!("⬇ Скачано {mb:.2} / {tot_mb:.2} МБ ({pct}%) → {}", tmp_init.display()), true);
                                    } else {
                                        emit_pc_log(proxy, &format!("⬇ Скачано {mb:.2} МБ…"), true);
                                    }
                                }
                            }
                            Err(e) => return json!({ "ok": false, "log": format!("Ошибка чтения потока: {e}") }),
                        }
                    }
                    drop(file);
                    let _ = fs::create_dir_all(&dp.rustup_home);
                    let _ = fs::create_dir_all(&dp.cargo_home);
                    emit_pc_log(proxy, &format!("⚙ Устанавливаю Rust GNU в {} & {}…", dp.rustup_home, dp.cargo_home), false);
                    let (ok, log) = run_cmd_stream_env(
                        tmp_init.to_string_lossy().as_ref(),
                        &["-y", "--default-toolchain", "stable-x86_64-pc-windows-gnu"],
                        None,
                        &envs,
                        proxy,
                    );
                    json!({ "ok": ok, "log": format!("Установка Rust GNU ({drive_tag}) завершена (ok={ok}).\n{log}") })
                }
                Err(e) => json!({ "ok": false, "log": format!("Ошибка загрузки rustup-init: {e}") }),
            }
        }
        "rust_msvc" => {
            let (ok, log) = winget_install_with_dir("Rustlang.Rustup", "Rustup", &dp, proxy);
            json!({ "ok": ok, "log": log })
        }
        "rust_components" => {
            let rustup_bin = find_tool("rustup").map(|p| p.to_string_lossy().into_owned()).unwrap_or_else(|| "rustup".into());
            emit_pc_log(proxy, &format!("🧩 Ставлю clippy, rustfmt, rust-analyzer + wasm32/android в {}…", dp.rustup_home), false);
            let (ok1, l1) = run_cmd_stream_env(&rustup_bin, &["component", "add", "clippy", "rustfmt", "rust-analyzer"], None, &envs, proxy);
            let (ok2, l2) = run_cmd_stream_env(&rustup_bin, &["target", "add", "wasm32-unknown-unknown", "aarch64-linux-android"], None, &envs, proxy);
            json!({ "ok": ok1 && ok2, "log": format!("{l1}\n{l2}") })
        }
        "git" => {
            let (ok, log) = winget_install_with_dir("Git.Git", "Git", &dp, proxy);
            json!({ "ok": ok, "log": log })
        }
        "vscode" => {
            let (ok, log) = winget_install_with_dir("Microsoft.VisualStudioCode", "VSCode", &dp, proxy);
            json!({ "ok": ok, "log": log })
        }
        "vscode_exts" => {
            let code_bin = resolve_vscode_bin(custom_d_base);
            let _ = fs::create_dir_all(&dp.vscode_ext_dir);
            emit_pc_log(proxy, &format!("🔌 CLI VS Code: {code_bin}"), false);
            emit_pc_log(proxy, &format!("🔌 Папка плагинов VS Code: {}", dp.vscode_ext_dir), false);
            let exts = [
                "rust-lang.rust-analyzer",
                "usernamehw.errorlens",
                "tamasfe.even-better-toml",
                "vadimcn.vscode-lldb",
                "serayuzgur.crates",
            ];
            let mut logs = Vec::new();
            let mut all_ok = true;
            let ext_envs = [("VSCODE_EXTENSIONS", dp.vscode_ext_dir.as_str())];
            for ext in exts {
                emit_pc_log(proxy, &format!("🔌 Ставлю {ext} → {}…", dp.vscode_ext_dir), false);
                let (ok, l) = run_cmd_stream_env(
                    &code_bin,
                    &["--extensions-dir", &dp.vscode_ext_dir, "--install-extension", ext, "--force"],
                    None,
                    &ext_envs,
                    proxy,
                );
                all_ok = all_ok && ok;
                logs.push(format!("[{ext}] {l}"));
            }
            json!({ "ok": all_ok, "log": logs.join("\n") })
        }
        "zed" => {
            let (ok, log) = winget_install_with_dir("ZedIndustries.Zed", "Zed", &dp, proxy);
            json!({ "ok": ok, "log": log })
        }
        "rustrover" => {
            let (ok, log) = winget_install_with_dir("JetBrains.RustRover", "RustRover", &dp, proxy);
            json!({ "ok": ok, "log": log })
        }
        "cargo_tools" => {
            let cargo_bin = find_tool("cargo").map(|p| p.to_string_lossy().into_owned()).unwrap_or_else(|| "cargo".into());
            emit_pc_log(proxy, &format!("🛠 Ставлю CLI (cargo-watch, cargo-edit, tauri-cli, trunk) в {}…", dp.cargo_home), false);
            let (ok, log) = run_cmd_stream_env(&cargo_bin, &["install", "--root", &dp.cargo_home, "cargo-watch", "cargo-edit", "tauri-cli", "trunk"], None, &envs, proxy);
            json!({ "ok": ok, "log": log })
        }
        _ => json!({ "ok": false, "log": "Неизвестный инструмент" }),
    }
}

fn resolve_vscode_bin(custom_d: &str) -> String {
    let up = env::var("USERPROFILE").unwrap_or_else(|_| ".".into());
    let dp_d = resolve_drive_paths("D", custom_d);
    let dirs = [
        format!("{}\\tools\\VSCode\\bin", dp_d.base),
        format!("{up}\\AppData\\Local\\Programs\\Microsoft VS Code\\bin"),
        "C:\\Program Files\\Microsoft VS Code\\bin".into(),
    ];
    for d in &dirs {
        if let Some(p) = find_bin_in_dir(Path::new(d), "code") {
            return p.to_string_lossy().into_owned();
        }
    }
    find_tool("code")
        .map(|p| p.to_string_lossy().into_owned())
        .unwrap_or_else(|| "code.cmd".into())
}

fn resolve_cargo_bin(dp: &DrivePaths) -> Option<String> {
    let preferred = Path::new(&dp.cargo_home).join("bin").join("cargo.exe");
    if preferred.is_file() {
        return Some(preferred.to_string_lossy().into_owned());
    }
    find_tool("cargo").map(|c| c.to_string_lossy().into_owned())
}

fn ensure_cargo_project(dir: &str, target_drive: &str, custom_d_base: &str) -> Value {
    let p = Path::new(dir.trim());
    if p.as_os_str().is_empty() {
        return json!({ "ok": false, "log": "Укажи путь к папке проекта." });
    }
    if fs::create_dir_all(p).is_err() {
        return json!({ "ok": false, "log": "Не удалось создать директорию." });
    }
    let dp = resolve_drive_paths(target_drive, custom_d_base);
    let _ = fs::create_dir_all(&dp.cargo_home);
    let _ = fs::create_dir_all(&dp.rustup_home);
    let cargo_bin = match resolve_cargo_bin(&dp) {
        Some(c) => c,
        None => return json!({ "ok": false, "log": "Сначала установи Rust (rustup + cargo) кнопкой выше!" }),
    };
    if !p.join("Cargo.toml").exists() {
        let mut cmd = no_win(Command::new(&cargo_bin));
        apply_storage_env(&mut cmd);
        cmd.env("CARGO_HOME", &dp.cargo_home);
        cmd.env("RUSTUP_HOME", &dp.rustup_home);
        cmd.args(["init", "--edition", "2021"]).current_dir(p);
        let (ok, log) = match cmd.output() {
            Ok(out) => (
                out.status.success(),
                format!(
                    "{}{}",
                    String::from_utf8_lossy(&out.stdout),
                    String::from_utf8_lossy(&out.stderr)
                )
                .trim()
                .to_string(),
            ),
            Err(e) => (false, format!("Не удалось запустить `{cargo_bin}`: {e}")),
        };
        json!({ "ok": ok, "log": format!("Создан проект в {} (кэш: {})\n{log}", p.display(), dp.cargo_home) })
    } else {
        json!({ "ok": true, "log": format!("Cargo.toml уже существует в {}", p.display()) })
    }
}

fn cargo_add_crate(
    dir: &str,
    crate_spec: &str,
    target_drive: &str,
    custom_d_base: &str,
    proxy: &EventLoopProxy<AppEvent>,
) -> Value {
    let p = Path::new(dir.trim());
    if p.as_os_str().is_empty() {
        return json!({ "ok": false, "log": "Укажи путь к папке проекта." });
    }
    let dp = resolve_drive_paths(target_drive, custom_d_base);
    let _ = fs::create_dir_all(&dp.cargo_home);
    let _ = fs::create_dir_all(&dp.rustup_home);
    let cargo_bin = match resolve_cargo_bin(&dp) {
        Some(c) => c,
        None => return json!({ "ok": false, "log": "Сначала установи Rust (cargo)!" }),
    };
    let cargo_envs = [
        ("CARGO_HOME", dp.cargo_home.as_str()),
        ("RUSTUP_HOME", dp.rustup_home.as_str()),
    ];
    if !p.join("Cargo.toml").exists() {
        let _ = fs::create_dir_all(p);
        let (ok_init, log_init) =
            run_cmd_stream_env(&cargo_bin, &["init", "--edition", "2021"], Some(p), &cargo_envs, proxy);
        if !ok_init {
            return json!({ "ok": false, "log": format!("Не удалось создать проект: {log_init}") });
        }
    }
    let parts: Vec<&str> = crate_spec.split_whitespace().collect();
    if parts.is_empty() {
        return json!({ "ok": false, "log": "Введи имя крейта с crates.io (например: tokio --features full)" });
    }
    let mut args = vec!["add"];
    args.extend_from_slice(&parts);
    let drive_tag = if dp.is_d { "D" } else { "C" };
    emit_pc_log(
        proxy,
        &format!("⬇ [Диск {drive_tag}:] cargo {} (CARGO_HOME={})…", args.join(" "), dp.cargo_home),
        false,
    );
    let (ok_add, log_add) = run_cmd_stream_env(&cargo_bin, &args, Some(p), &cargo_envs, proxy);
    if !ok_add {
        return json!({ "ok": false, "log": log_add });
    }
    emit_pc_log(
        proxy,
        &format!("📦 [Диск {drive_tag}:] Скачиваю зависимости в {}…", dp.cargo_home),
        false,
    );
    let (ok_fetch, log_fetch) = run_cmd_stream_env(&cargo_bin, &["fetch"], Some(p), &cargo_envs, proxy);
    json!({
        "ok": ok_add && ok_fetch,
        "log": format!("Диск: {drive_tag}: ({})\ncargo {}\n{}\n{}", dp.cargo_home, args.join(" "), log_add, log_fetch)
    })
}

fn send_windows_notification(title: &str, body: &str) {
    let t = title.replace('\'', "");
    let b = body.replace('\'', "");
    let ps = format!(
        "Add-Type -AssemblyName System.Windows.Forms; \
         $n = New-Object System.Windows.Forms.NotifyIcon; \
         $n.Icon = [System.Drawing.SystemIcons]::Information; \
         $n.Visible = $true; \
         $n.ShowBalloonTip(6000, '{t}', '{b}', [System.Windows.Forms.ToolTipIcon]::Info); \
         Start-Sleep -Seconds 6; $n.Dispose()"
    );
    let _ = no_win(Command::new("powershell"))
        .args(["-NoProfile", "-WindowStyle", "Hidden", "-Command", &ps])
        .spawn();
}

fn handle_ipc_request(req: IpcReq, proxy: EventLoopProxy<AppEvent>) {
    std::thread::spawn(move || {
        let result: Value = match req.method.as_str() {
            "loadProgress" => Value::String(load_best_progress()),
            "saveProgress" => {
                let raw = req.args.first().and_then(|v| v.as_str()).unwrap_or("{}");
                let paths = save_progress_everywhere(raw);
                json!({ "ok": !paths.is_empty(), "paths": paths })
            }
            "getBackupPaths" => {
                let list: Vec<String> = progress_candidate_paths()
                    .into_iter()
                    .map(|p| p.to_string_lossy().into_owned())
                    .collect();
                json!({ "paths": list })
            }
            "installUpdatePc" => {
                let url = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                install_update_pc(url, &proxy)
            }
            "runRustCode" => {
                let code = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                Value::String(run_rust_code(code).to_string())
            }
            "askAiMentor" => {
                let key = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                let ctx = req.args.get(1).and_then(|v| v.as_str()).unwrap_or("");
                let q = req.args.get(2).and_then(|v| v.as_str()).unwrap_or("");
                Value::String(ask_ai_mentor(key, ctx, q).to_string())
            }
            "checkUpdates" => {
                let repo = req.args.first().and_then(|v| v.as_str()).unwrap_or("mastermindexperience/rustrush");
                Value::String(check_updates(repo).to_string())
            }
            "openExternalUrl" | "openGeminiAppOrWeb" => {
                let url = if req.method == "openGeminiAppOrWeb" {
                    "https://gemini.google.com"
                } else {
                    req.args.first().and_then(|v| v.as_str()).unwrap_or("https://rust-lang.org")
                };
                let _ = no_win(Command::new("cmd")).args(["/c", "start", "", url]).spawn();
                json!(true)
            }
            "sendTestSprintNotification" => {
                send_windows_notification(
                    "RustRush ПК • Спринт 14 дней 🔥",
                    "Ferris напоминает: пора решить пару задач в RustCode или подтянуть Ownership!",
                );
                json!(true)
            }
            "scanPcEnv" => {
                let custom_d = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                scan_pc_env(custom_d)
            }
            "migrateToBaseDir" => {
                let dir = req.args.first().and_then(|v| v.as_str()).unwrap_or("D:\\RustDev");
                migrate_to_custom_base(dir, &proxy)
            }
            "installTool" => {
                let kind = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                let drive = req.args.get(1).and_then(|v| v.as_str()).unwrap_or("C");
                let custom_d = req.args.get(2).and_then(|v| v.as_str()).unwrap_or("");
                install_tool(kind, drive, custom_d, &proxy)
            }
            "ensureCargoProject" => {
                let dir = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                let drive = req.args.get(1).and_then(|v| v.as_str()).unwrap_or("D");
                let custom_d = req.args.get(2).and_then(|v| v.as_str()).unwrap_or("");
                ensure_cargo_project(dir, drive, custom_d)
            }
            "cargoAddCrate" => {
                let dir = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                let spec = req.args.get(1).and_then(|v| v.as_str()).unwrap_or("");
                let drive = req.args.get(2).and_then(|v| v.as_str()).unwrap_or("D");
                let custom_d = req.args.get(3).and_then(|v| v.as_str()).unwrap_or("");
                cargo_add_crate(dir, spec, drive, custom_d, &proxy)
            }
            "openFolder" => {
                let dir = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                let _ = no_win(Command::new("explorer")).arg(dir).spawn();
                json!(true)
            }
            "openInVscode" => {
                let dir = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                let custom_d = req.args.get(1).and_then(|v| v.as_str()).unwrap_or("");
                let code_bin = resolve_vscode_bin(custom_d);
                let dp_d = resolve_drive_paths("D", custom_d);
                let mut cmd = build_tool_command(&code_bin);
                apply_storage_env(&mut cmd);
                if Path::new(&dp_d.vscode_ext_dir).exists() {
                    cmd.args(["--extensions-dir", &dp_d.vscode_ext_dir]);
                }
                let _ = cmd.arg(dir).spawn();
                json!(true)
            }
            _ => json!(null),
        };

        let payload = json!({ "id": req.id, "result": result }).to_string();
        let script = format!("window.__rustPcResolve && window.__rustPcResolve({payload});");
        let _ = proxy.send_event(AppEvent::EvalJs(script));
    });
}

fn main() -> wry::Result<()> {
    let event_loop = EventLoopBuilder::<AppEvent>::with_user_event().build();
    let proxy = event_loop.create_proxy();

    let mut wb = WindowBuilder::new()
        .with_title(format!("RustRush ПК v{} — Обучение Rust, 120 задач и Менеджер Крейтов", env!("CARGO_PKG_VERSION")))
        .with_inner_size(tao::dpi::LogicalSize::new(1080.0, 760.0))
        .with_min_inner_size(tao::dpi::LogicalSize::new(420.0, 600.0));
    if let Ok(icon) = Icon::from_rgba(APP_ICON_RGBA.to_vec(), 64, 64) {
        wb = wb.with_window_icon(Some(icon));
    }
    let window = wb.build(&event_loop).expect("window build");

    let webview = Arc::new(Mutex::new(None));
    let wv_built = WebViewBuilder::new()
        .with_custom_protocol("app".into(), move |_id, request| {
            let path = request.uri().path();
            let (mime, body): (&str, &[u8]) = match path {
                "/styles.css" => ("text/css; charset=utf-8", CSS_STYLES.as_bytes()),
                "/lessons.js" => ("application/javascript; charset=utf-8", JS_LESSONS.as_bytes()),
                "/rustcode_120.js" => ("application/javascript; charset=utf-8", JS_ARENA_120.as_bytes()),
                "/app.js" => ("application/javascript; charset=utf-8", JS_APP.as_bytes()),
                "/pc_bridge.js" => ("application/javascript; charset=utf-8", JS_PC_BRIDGE.as_bytes()),
                "/icon.png" => ("image/png", APP_ICON_PNG),
                _ => ("text/html; charset=utf-8", HTML_INDEX.as_bytes()),
            };
            Response::builder()
                .header(CONTENT_TYPE, mime)
                .body(body.to_vec().into())
                .unwrap()
        })
        .with_ipc_handler(move |msg| {
            if let Ok(req) = serde_json::from_str::<IpcReq>(msg.body()) {
                handle_ipc_request(req, proxy.clone());
            }
        })
        .with_url("http://app.localhost/index.html")
        .build(&window)?;

    *webview.lock().unwrap() = Some(wv_built);

    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;
        match event {
            Event::WindowEvent { event: WindowEvent::CloseRequested, .. } => {
                *control_flow = ControlFlow::Exit;
            }
            Event::UserEvent(AppEvent::EvalJs(js)) => {
                if let Some(ref wv) = *webview.lock().unwrap() {
                    let _ = wv.evaluate_script(&js);
                }
            }
            _ => {}
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn https_tls_agent_connects_to_rust_lang() {
        let resp = http_agent()
            .head("https://static.rust-lang.org/rustup/dist/x86_64-pc-windows-gnu/rustup-init.exe")
            .call()
            .expect("HTTPS request to static.rust-lang.org must succeed");
        assert!((200..400).contains(&resp.status()));
        let len: u64 = resp.header("Content-Length").and_then(|s| s.parse().ok()).unwrap_or(0);
        assert!(len > 1_000_000, "Expected rustup-init.exe > 1MB, got {len}");
    }

    #[test]
    fn find_bin_skips_posix_script_and_runs_cmd() {
        let dir = env::temp_dir().join(format!("rr_cmd_test_{}", std::process::id()));
        let _ = fs::create_dir_all(&dir);
        // Extensionless POSIX script like VS Code's `bin/code`
        fs::write(dir.join("code"), "#!/usr/bin/env sh\necho posix\n").unwrap();
        // Windows batch launcher like VS Code's `bin/code.cmd`
        fs::write(dir.join("code.cmd"), "@echo off\r\necho WIN_CMD_OK %1\r\n").unwrap();

        let resolved = find_bin_in_dir(&dir, "code").expect("must find code.cmd");
        assert!(
            resolved.to_string_lossy().to_ascii_lowercase().ends_with("code.cmd"),
            "Expected code.cmd instead of extensionless POSIX script, got {:?}",
            resolved
        );

        let (ok, out) = run_cmd_capture(resolved.to_string_lossy().as_ref(), &["--version"], None);
        let _ = fs::remove_dir_all(&dir);
        assert!(ok, "cmd /C code.cmd must succeed, output: {out}");
        assert!(out.contains("WIN_CMD_OK --version"), "Unexpected output: {out}");
    }
}
