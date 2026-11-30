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
use tao::window::WindowBuilder;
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

fn enriched_path() -> String {
    let cur = env::var("PATH").unwrap_or_default();
    let user_profile = env::var("USERPROFILE").unwrap_or_else(|_| ".".into());
    let extra = [
        format!("{user_profile}\\.cargo\\bin"),
        format!("{user_profile}\\AppData\\Local\\Programs\\Microsoft VS Code\\bin"),
        format!("{user_profile}\\AppData\\Local\\Microsoft\\WindowsApps"),
        "C:\\Program Files\\Git\\cmd".into(),
        "C:\\Program Files\\LLVM\\bin".into(),
    ];
    let mut parts: Vec<String> = extra.into_iter().filter(|p| Path::new(p).exists()).collect();
    if !cur.is_empty() {
        parts.push(cur);
    }
    parts.join(";")
}

fn find_tool(bin: &str) -> Option<PathBuf> {
    let path_env = enriched_path();
    for dir in path_env.split(';') {
        if dir.trim().is_empty() {
            continue;
        }
        for ext in ["", ".exe", ".cmd", ".bat"] {
            let cand = Path::new(dir).join(format!("{bin}{ext}"));
            if cand.is_file() {
                return Some(cand);
            }
        }
    }
    None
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
    let mut cmd = no_win(Command::new(program));
    cmd.env("PATH", enriched_path());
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
    let mut cmd = no_win(Command::new(program));
    cmd.env("PATH", enriched_path());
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

fn progress_file_path() -> PathBuf {
    let base = env::var("APPDATA").unwrap_or_else(|_| env::temp_dir().to_string_lossy().into_owned());
    let dir = Path::new(&base).join("RustRush");
    let _ = fs::create_dir_all(&dir);
    dir.join("progress.json")
}

fn default_projects_dir() -> String {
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
            let compile_out = no_win(Command::new(&rustc_path))
                .env("PATH", enriched_path())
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
                        if name.ends_with(".exe") || name.ends_with(".zip") {
                            asset_url = a["browser_download_url"].as_str().unwrap_or("").to_string();
                            break;
                        }
                    }
                }
                json!({
                    "ok": true,
                    "currentVersion": cur,
                    "latestVersion": remote,
                    "hasUpdate": remote != cur && !remote.is_empty(),
                    "apkUrl": asset_url,
                    "releaseUrl": j["html_url"].as_str().unwrap_or("")
                })
            }
            Err(e) => json!({ "ok": false, "message": format!("Ошибка JSON: {e}") }),
        },
        Err(e) => json!({ "ok": false, "message": format!("Ошибка сети GitHub: {e}") }),
    }
}

fn scan_pc_env() -> Value {
    let tool_ver = |bin: &str, flag: &str| -> Value {
        if let Some(p) = find_tool(bin) {
            let (_, out) = run_cmd_capture(p.to_string_lossy().as_ref(), &[flag], None);
            let first = out.lines().next().unwrap_or("установлен").trim().to_string();
            json!({ "installed": true, "path": p.to_string_lossy(), "version": first })
        } else {
            json!({ "installed": false, "path": "", "version": "не найден" })
        }
    };
    json!({
        "defaultProjectDir": default_projects_dir(),
        "rustc": tool_ver("rustc", "--version"),
        "cargo": tool_ver("cargo", "--version"),
        "rustup": tool_ver("rustup", "--version"),
        "git": tool_ver("git", "--version"),
        "code": tool_ver("code", "--version"),
        "winget": tool_ver("winget", "--version"),
        "gcc": tool_ver("gcc", "--version")
    })
}

fn install_tool(kind: &str, proxy: &EventLoopProxy<AppEvent>) -> Value {
    match kind {
        "rust_gnu" => {
            let tmp_init = env::temp_dir().join("rustup-init-pc.exe");
            emit_pc_log(proxy, "⬇ Подключаюсь к static.rust-lang.org (TLS SChannel)…", false);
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
                    emit_pc_log(proxy, "⬇ Начинаю загрузку rustup-init.exe…", false);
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
                                        emit_pc_log(proxy, &format!("⬇ Скачано {mb:.2} / {tot_mb:.2} МБ ({pct}%)"), true);
                                    } else {
                                        emit_pc_log(proxy, &format!("⬇ Скачано {mb:.2} МБ…"), true);
                                    }
                                }
                            }
                            Err(e) => return json!({ "ok": false, "log": format!("Ошибка чтения потока: {e}") }),
                        }
                    }
                    drop(file);
                    emit_pc_log(proxy, "⚙ Скачано! Запускаю установку stable-x86_64-pc-windows-gnu…", false);
                    let (ok, log) = run_cmd_stream(
                        tmp_init.to_string_lossy().as_ref(),
                        &["-y", "--default-toolchain", "stable-x86_64-pc-windows-gnu"],
                        None,
                        proxy,
                    );
                    json!({ "ok": ok, "log": format!("Установка Rust GNU завершена (ok={ok}).\n{log}") })
                }
                Err(e) => json!({ "ok": false, "log": format!("Ошибка загрузки rustup-init: {e}") }),
            }
        }
        "rust_msvc" => {
            emit_pc_log(proxy, "⬇ Запускаю winget install Rustlang.Rustup…", false);
            let (ok, log) = run_cmd_stream(
                "winget",
                &["install", "-e", "--id", "Rustlang.Rustup", "--accept-package-agreements", "--accept-source-agreements"],
                None,
                proxy,
            );
            json!({ "ok": ok, "log": log })
        }
        "rust_components" => {
            emit_pc_log(proxy, "🧩 Устанавливаю clippy, rustfmt, rust-analyzer + цели wasm32/android…", false);
            let (ok1, l1) = run_cmd_stream("rustup", &["component", "add", "clippy", "rustfmt", "rust-analyzer"], None, proxy);
            let (ok2, l2) = run_cmd_stream("rustup", &["target", "add", "wasm32-unknown-unknown", "aarch64-linux-android"], None, proxy);
            json!({ "ok": ok1 && ok2, "log": format!("{l1}\n{l2}") })
        }
        "git" => {
            emit_pc_log(proxy, "⬇ Запускаю winget install Git.Git…", false);
            let (ok, log) = run_cmd_stream("winget", &["install", "-e", "--id", "Git.Git", "--accept-package-agreements", "--accept-source-agreements"], None, proxy);
            json!({ "ok": ok, "log": log })
        }
        "vscode" => {
            emit_pc_log(proxy, "⬇ Запускаю winget install Microsoft.VisualStudioCode…", false);
            let (ok, log) = run_cmd_stream("winget", &["install", "-e", "--id", "Microsoft.VisualStudioCode", "--accept-package-agreements", "--accept-source-agreements"], None, proxy);
            json!({ "ok": ok, "log": log })
        }
        "vscode_exts" => {
            let code_bin = find_tool("code").map(|p| p.to_string_lossy().into_owned()).unwrap_or_else(|| "code".into());
            let exts = [
                "rust-lang.rust-analyzer",
                "usernamehw.errorlens",
                "tamasfe.even-better-toml",
                "vadimcn.vscode-lldb",
                "serayuzgur.crates",
            ];
            let mut logs = Vec::new();
            let mut all_ok = true;
            for ext in exts {
                emit_pc_log(proxy, &format!("🔌 Ставлю плагин {ext}…"), false);
                let (ok, l) = run_cmd_stream(&code_bin, &["--install-extension", ext, "--force"], None, proxy);
                all_ok = all_ok && ok;
                logs.push(format!("[{ext}] {l}"));
            }
            json!({ "ok": all_ok, "log": logs.join("\n") })
        }
        "zed" => {
            emit_pc_log(proxy, "⬇ Запускаю winget install ZedIndustries.Zed…", false);
            let (ok, log) = run_cmd_stream("winget", &["install", "-e", "--id", "ZedIndustries.Zed", "--accept-package-agreements", "--accept-source-agreements"], None, proxy);
            json!({ "ok": ok, "log": log })
        }
        "rustrover" => {
            emit_pc_log(proxy, "⬇ Запускаю winget install JetBrains.RustRover…", false);
            let (ok, log) = run_cmd_stream("winget", &["install", "-e", "--id", "JetBrains.RustRover", "--accept-package-agreements", "--accept-source-agreements"], None, proxy);
            json!({ "ok": ok, "log": log })
        }
        "cargo_tools" => {
            let cargo_bin = find_tool("cargo").map(|p| p.to_string_lossy().into_owned()).unwrap_or_else(|| "cargo".into());
            emit_pc_log(proxy, "🛠 Ставлю CLI (cargo-watch, cargo-edit, tauri-cli, trunk)…", false);
            let (ok, log) = run_cmd_stream(&cargo_bin, &["install", "cargo-watch", "cargo-edit", "tauri-cli", "trunk"], None, proxy);
            json!({ "ok": ok, "log": log })
        }
        _ => json!({ "ok": false, "log": "Неизвестный инструмент" }),
    }
}

fn ensure_cargo_project(dir: &str) -> Value {
    let p = Path::new(dir.trim());
    if p.as_os_str().is_empty() {
        return json!({ "ok": false, "log": "Укажи путь к папке проекта." });
    }
    if fs::create_dir_all(p).is_err() {
        return json!({ "ok": false, "log": "Не удалось создать директорию." });
    }
    let cargo_bin = match find_tool("cargo") {
        Some(c) => c.to_string_lossy().into_owned(),
        None => return json!({ "ok": false, "log": "Сначала установи Rust (rustup + cargo) кнопкой выше!" }),
    };
    if !p.join("Cargo.toml").exists() {
        let (ok, log) = run_cmd_capture(&cargo_bin, &["init", "--edition", "2021"], Some(p));
        json!({ "ok": ok, "log": format!("Создан проект в {}\n{log}", p.display()) })
    } else {
        json!({ "ok": true, "log": format!("Cargo.toml уже существует в {}", p.display()) })
    }
}

fn cargo_add_crate(dir: &str, crate_spec: &str, proxy: &EventLoopProxy<AppEvent>) -> Value {
    let p = Path::new(dir.trim());
    let cargo_bin = match find_tool("cargo") {
        Some(c) => c.to_string_lossy().into_owned(),
        None => return json!({ "ok": false, "log": "Сначала установи Rust (cargo)!" }),
    };
    if !p.join("Cargo.toml").exists() {
        let _ = fs::create_dir_all(p);
        let (ok_init, log_init) = run_cmd_stream(&cargo_bin, &["init", "--edition", "2021"], Some(p), proxy);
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
    emit_pc_log(proxy, &format!("⬇ cargo {}…", args.join(" ")), false);
    let (ok_add, log_add) = run_cmd_stream(&cargo_bin, &args, Some(p), proxy);
    if !ok_add {
        return json!({ "ok": false, "log": log_add });
    }
    emit_pc_log(proxy, "📦 Скачиваю зависимости (cargo fetch)…", false);
    let (ok_fetch, log_fetch) = run_cmd_stream(&cargo_bin, &["fetch"], Some(p), proxy);
    json!({
        "ok": ok_add && ok_fetch,
        "log": format!("cargo {}\n{}\n{}", args.join(" "), log_add, log_fetch)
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
            "loadProgress" => {
                let txt = fs::read_to_string(progress_file_path()).unwrap_or_else(|_| "{}".into());
                Value::String(txt)
            }
            "saveProgress" => {
                let raw = req.args.first().and_then(|v| v.as_str()).unwrap_or("{}");
                let _ = fs::write(progress_file_path(), raw);
                json!(true)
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
            "scanPcEnv" => scan_pc_env(),
            "installTool" => {
                let kind = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                install_tool(kind, &proxy)
            }
            "ensureCargoProject" => {
                let dir = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                ensure_cargo_project(dir)
            }
            "cargoAddCrate" => {
                let dir = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                let spec = req.args.get(1).and_then(|v| v.as_str()).unwrap_or("");
                cargo_add_crate(dir, spec, &proxy)
            }
            "openFolder" => {
                let dir = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                let _ = no_win(Command::new("explorer")).arg(dir).spawn();
                json!(true)
            }
            "openInVscode" => {
                let dir = req.args.first().and_then(|v| v.as_str()).unwrap_or("");
                let code_bin = find_tool("code").map(|p| p.to_string_lossy().into_owned()).unwrap_or_else(|| "code".into());
                let _ = no_win(Command::new(code_bin)).env("PATH", enriched_path()).arg(dir).spawn();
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

    let window = WindowBuilder::new()
        .with_title("RustRush ПК v3.0 — Обучение Rust, 120 задач и Менеджер Крейтов")
        .with_inner_size(tao::dpi::LogicalSize::new(1080.0, 760.0))
        .with_min_inner_size(tao::dpi::LogicalSize::new(420.0, 600.0))
        .build(&event_loop)
        .expect("window build");

    let webview = Arc::new(Mutex::new(None));
    let wv_built = WebViewBuilder::new()
        .with_custom_protocol("app".into(), move |_id, request| {
            let path = request.uri().path();
            let (mime, body) = match path {
                "/styles.css" => ("text/css; charset=utf-8", CSS_STYLES),
                "/lessons.js" => ("application/javascript; charset=utf-8", JS_LESSONS),
                "/rustcode_120.js" => ("application/javascript; charset=utf-8", JS_ARENA_120),
                "/app.js" => ("application/javascript; charset=utf-8", JS_APP),
                "/pc_bridge.js" => ("application/javascript; charset=utf-8", JS_PC_BRIDGE),
                _ => ("text/html; charset=utf-8", HTML_INDEX),
            };
            Response::builder()
                .header(CONTENT_TYPE, mime)
                .body(body.as_bytes().to_vec().into())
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
}
