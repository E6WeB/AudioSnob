# AudioSnob — macOS (Apple Silicon) Port & Task Checklist

> **Current Repo State:** `v1.0.31` on `main`
> **Apple Silicon CI Build:** [.github/workflows/build-macos.yml](.github/workflows/build-macos.yml) (`macos-latest`, `aarch64-apple-darwin`)

---

## 1. Setup on Your Mac
If cloning fresh:
```bash
git clone https://github.com/E6WeB/AudioSnob.git
cd AudioSnob
npm install
npm run tauri dev
```
If already cloned:
```bash
git pull origin main
npm install
npm run tauri dev
```

To build an Apple Silicon `.app` and `.dmg` locally:
```bash
rustup target add aarch64-apple-darwin
npm run tauri build -- --target aarch64-apple-darwin
```

If macOS Gatekeeper blocks an unsigned build:
```bash
xattr -cr /Applications/AudioSnob.app
```

---

## 2. Already Completed for macOS
- [x] `icons/icon.icns` configured in `src-tauri/tauri.conf.json`
- [x] `"targets": "all"` in `src-tauri/tauri.conf.json` (builds `.app` and `.dmg` on macOS, `.msi` and `.exe` on Windows)
- [x] `reveal_in_explorer` in `src-tauri/src/lib.rs` updated with `#[cfg(target_os = "macos")]` (`open -R <path>` for Finder)
- [x] `open_visualizers_folder` in `src-tauri/src/lib.rs` already supports macOS (`open`)
- [x] `#[cfg(not(target_os = "windows"))]` stubs in place for Windows SMTC (`souvlaki`) and Endpoint Volume so `cargo check` / `tauri build` compiles on macOS
- [x] GitHub Actions Apple Silicon workflow added at `.github/workflows/build-macos.yml`

---

## 3. macOS Tasks to Test & Polish on Mac
- [ ] **Verify Apple Silicon `npm run tauri dev` & audio playback** (`rodio` / `cpal` CoreAudio output, visualizer PCM tap, 10-band EQ, crossfade, ReplayGain)
- [ ] **Window chrome & Stereo/Mini modes on macOS:**
  - Verify frameless window dragging (`start_drag`), custom titlebar buttons, Mini Player (`M`), and 4-unit Stereo Rack (`820×825`) on macOS Retina scaling
  - Adjust titlebar / traffic-light spacing in `index.html` / `src/style.css` if needed for macOS
- [x] **macOS Sound Settings shortcut:**
  - Wire `open_audio_settings` (or equivalent output settings command) in `src-tauri/src/lib.rs` to open macOS Sound Settings (`open x-apple.systempreferences:com.apple.Sound-Settings.extension`)
- **Optional macOS Native Integrations:**
  - [x] Wire `get_system_volume` / `set_system_volume` in `src-tauri/src/lib.rs` using `osascript` or CoreAudio on `#[cfg(target_os = "macos")]`
  - [ ] Test/enable macOS Media Keys & Now Playing (`souvlaki` / `MPNowPlayingInfoCenter`)
- [ ] **Optional Local Build & GitHub Release:**
  - Run `npm run tauri build -- --target aarch64-apple-darwin` and verify the `.dmg` in `src-tauri/target/aarch64-apple-darwin/release/bundle/dmg/`

---

## 4. Project Rule Reminder (`AGENTS.md`)
Whenever making code, UI, or config changes, bump the patch version consistently across all 4 files:
1. `package.json` (`"version"`)
2. `src-tauri/tauri.conf.json` (`"version"`)
3. `src-tauri/Cargo.toml` (`version`)
4. `index.html` (`.about-row` `<strong>...</strong>`)

