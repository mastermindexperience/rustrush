use std::env;
use std::path::{Path, PathBuf};
use std::process::Command;

fn find_windres() -> Option<PathBuf> {
    if let Ok(linker) = env::var("CARGO_TARGET_X86_64_PC_WINDOWS_GNULLVM_LINKER") {
        if let Some(dir) = Path::new(&linker).parent() {
            for name in ["llvm-windres.exe", "x86_64-w64-mingw32-windres.exe", "windres.exe"] {
                let p = dir.join(name);
                if p.is_file() {
                    return Some(p);
                }
            }
        }
    }
    if let Ok(path_var) = env::var("PATH") {
        for dir in env::split_paths(&path_var) {
            for name in ["llvm-windres.exe", "x86_64-w64-mingw32-windres.exe", "windres.exe"] {
                let p = dir.join(name);
                if p.is_file() {
                    return Some(p);
                }
            }
        }
    }
    None
}

fn main() {
    println!("cargo:rerun-if-changed=rustrush.rc");
    println!("cargo:rerun-if-changed=assets/icon.ico");
    println!("cargo:rerun-if-changed=assets/icon_64.rgba");

    if env::var("CARGO_CFG_TARGET_OS").as_deref() != Ok("windows") {
        return;
    }

    let out_dir = PathBuf::from(env::var("OUT_DIR").expect("OUT_DIR"));
    let obj_path = out_dir.join("rustrush_res.o");
    let windres = find_windres().expect("windres not found to embed rustrush.rc icon");

    let mut cmd = Command::new(&windres);
    if windres
        .file_name()
        .and_then(|n| n.to_str())
        .map(|s| s.contains("llvm-windres"))
        .unwrap_or(false)
    {
        cmd.arg("--target=pe-x86-64");
    }
    let status = cmd
        .args(["-O", "coff", "-i", "rustrush.rc", "-o"])
        .arg(&obj_path)
        .status()
        .expect("failed to invoke windres");

    assert!(status.success(), "windres failed compiling rustrush.rc");
    println!("cargo:rustc-link-arg-bin=rustrush-pc={}", obj_path.display());
}
