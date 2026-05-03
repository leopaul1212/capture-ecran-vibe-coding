use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use image::GenericImageView;
use serde::Serialize;
use std::fs;
use std::process::Command;
use tauri::{AppHandle, Emitter, Manager};

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CapturedImage {
    data_url: String,
    width: u32,
    height: u32,
}

#[tauri::command]
pub async fn capture_region(app: AppHandle) -> Result<CapturedImage, String> {
    hide_main_window(&app);

    let result = tauri::async_runtime::spawn_blocking(run_capture)
        .await
        .map_err(|error| error.to_string())?;

    show_main_window(&app);

    match result {
        Ok(image) => {
            app.emit("capture-ready", image.clone()).map_err(|error| error.to_string())?;
            Ok(image)
        }
        Err(error) => Err(error),
    }
}

fn run_capture() -> Result<CapturedImage, String> {
    let path = std::env::temp_dir().join(format!("quickdraw-ai-{}.png", std::process::id()));
    let status = Command::new("/usr/sbin/screencapture")
        .arg("-i")
        .arg("-r")
        .arg("-x")
        .arg(&path)
        .status()
        .map_err(|error| format!("Impossible de lancer screencapture: {error}"))?;

    if !status.success() {
        let _ = fs::remove_file(&path);
        return Err("Capture annulée.".to_string());
    }

    let bytes = fs::read(&path).map_err(|error| format!("Impossible de lire la capture: {error}"))?;
    let _ = fs::remove_file(&path);

    if bytes.is_empty() {
        return Err("Capture vide.".to_string());
    }

    let image = image::load_from_memory(&bytes).map_err(|error| format!("PNG invalide: {error}"))?;
    let (width, height) = image.dimensions();
    let data_url = format!("data:image/png;base64,{}", STANDARD.encode(bytes));

    Ok(CapturedImage { data_url, width, height })
}

fn hide_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.hide();
    }
}

fn show_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
    }
}
