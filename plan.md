# Music Server & Multi-Platform Plan

This document outlines how to evolve **Temporary Music Player** from a local Windows desktop player into a **Host Server + Multi-Device Player** setup across **Windows**, **Android**, and **iOS**.

---

## 1. Host Music Server (Windows PC)

Two viable paths depending on how much custom control you want:

### Option A — Custom Rust Companion Server (extends this repo)
Reuse the existing Rust indexing logic (`walkdir` + `lofty` metadata + disk-cached `covers/<hash>`):
- **HTTP API (e.g. `axum`)**:
  - `GET /api/library` — tracks, albums, artists, playlists, favorites, ratings
  - `GET /api/covers/:file` — serves deduplicated cover images
  - `GET /api/stream/:id` — streams audio files with HTTP `Range` header support for seeking
  - `POST /api/playlists` / `POST /api/sync` — optional sync for playlists, ratings, and favorites
- **Remote Access**: Run on LAN (`http://<pc-ip>:<port>`) at home, or securely over **Tailscale** when away.

### Option B — Self-Hosted Standard Server (Navidrome or Jellyfin)
- Host **Navidrome** (Subsonic API) or **Jellyfin** on the PC pointing at your music folder.
- Gives instant compatibility with mature Android/iOS apps while still letting this Tauri desktop app connect via REST API.

---

## 2. Windows Desktop Player (Current App)
- Keep local offline playback (`rodio` + `lofty` + disk-cached covers) as the default mode.
- Add a **"Connect to Server"** source mode in Settings so the desktop app can also browse and stream from the host PC over HTTP.

---

## 3. Android App (Tauri 2 Mobile or Existing Client)
Tauri 2 already supports Android (`#[cfg_attr(mobile, tauri::mobile_entry_point)]` in `src-tauri/src/lib.rs`).

### Required Changes for a Tauri 2 Android Build
1. **Desktop-only guards (`#[cfg(desktop)]`)**:
   - Wrap system tray (`tray-icon`), global keyboard shortcuts (`tauri-plugin-global-shortcut`), Mini Player window resizing/dragging (`set_mini_mode`, `minimize_window`, `start_drag`), and Windows Explorer reveal (`reveal_in_explorer`).
2. **Background Audio & Lock-Screen Controls**:
   - Replace desktop `rodio` playback on Android with an Android **Foreground Service** + **Media Session** (e.g. `Media3 / ExoPlayer`) so music keeps playing with the screen off and supports Bluetooth/lock-screen controls.
3. **Mobile UI**:
   - Collapse the desktop sidebar/grid into a mobile bottom-tab navigation and full-screen Now Playing view.

*Alternative:* If using Navidrome/Jellyfin on the host PC, use an existing Android client (e.g., Symfonium or Tempo) immediately.

---

## 4. iOS Support (iPhone / iPad)
**Important constraint:** Apple requires **macOS + Xcode** to compile and sign native `.ipa` builds—iOS binaries cannot be built directly on Windows.

### Options for iOS
1. **Web App / PWA via Safari *(no Mac required)***:
   - Serve a responsive web build of this player from the host PC.
   - Open in iOS Safari (LAN or Tailscale) and use **Share → Add to Home Screen**.
   - Use HTML5 `<audio>` + the **Media Session API** (`navigator.mediaSession`) for background playback, lock-screen controls, and album artwork.
2. **Existing iOS App Store Clients *(with Navidrome/Jellyfin)***:
   - Use **Amperfy**, **play:Sub**, or **Finamp** for native CarPlay, offline caching, and lock-screen controls.
3. **Native Tauri 2 iOS Build *(requires Mac or macOS CI)***:
   - Build via macOS/Xcode (or GitHub Actions macOS runners) using Swift `AVPlayer` + `MPNowPlayingInfoCenter` for background audio and lock-screen integration.

