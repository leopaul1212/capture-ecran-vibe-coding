use arboard::{Clipboard, ImageData};
use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use std::borrow::Cow;

#[tauri::command]
pub fn copy_png_to_clipboard(data_url: String) -> Result<(), String> {
    let encoded = data_url
        .strip_prefix("data:image/png;base64,")
        .ok_or_else(|| "Format PNG attendu.".to_string())?;
    let bytes = STANDARD
        .decode(encoded)
        .map_err(|error| format!("Base64 invalide: {error}"))?;
    let image = image::load_from_memory(&bytes).map_err(|error| format!("PNG invalide: {error}"))?;
    let rgba = image.to_rgba8();
    let width = rgba.width() as usize;
    let height = rgba.height() as usize;

    Clipboard::new()
        .map_err(|error| format!("Presse-papier indisponible: {error}"))?
        .set_image(ImageData {
            width,
            height,
            bytes: Cow::Owned(rgba.into_raw()),
        })
        .map_err(|error| format!("Impossible de copier l’image: {error}"))
}
