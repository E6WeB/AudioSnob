# AudioSnob v1.0.52

*Your Music. Your Standards. Your Attitude.* — A modern, offline-first music player for **Windows**, **macOS (Apple Silicon)**, and **Android (`arm64`)** built with **Tauri 2**, **Rust**, **Rodio**, **Lofty**, and **Vite**.

## Features

- **Library & Playback**
  - Recursive folder scanning, watched music folders (auto-scan on startup), and individual file loading (`MP3`, `FLAC`, `WAV`, `AAC`, `OGG`, `M4A`)
  - Artist → Albums → Album List View drill-down, **All songs**, **Recents**, **Artists**, **Albums**, and custom **Playlists**
  - Metadata & album artwork extraction via `lofty` with disk-cached covers and fallback duration detection
  - Full-width resizable bottom playback bar with seek bar, shuffle, repeat, gapless pre-queuing, **Crossfade (`1–10s`)**, and **ReplayGain** normalization
  - 5-star track ratings, duplicate track finder, startup-only library backups (up to 10 snapshots), system tray integration, and global media keys

- **10-Band DSP Equalizer & Real-Time Visualizers (EQ)**
  - Custom Rust **10-band biquad peaking EQ** (`31 Hz` – `16 kHz`, `−12 dB` to `+12 dB`) with studio presets (*Flat, Rock, Hip-Hop, Jazz, Bass Boost, Vocal, Electronic, Classical*)
  - Live PCM & stereo L/R audio tap (`get_eq_data`) with `1–10` sensitivity control
  - Hardware-styled VFD / CRT / LED visualizers with graticule grids, scanlines, peak-hold caps, and phosphor bloom — including **Spectrum Analyzer**, **Matrix Rain**, **Stereo VU Meter II** (Fluoroscan `W(8Ω)` power meter), **Stereo VU Meters**, **Stereo Dual Channel**, **Oscilloscope**, **Pixel Visualizer**, **Filled Wave**, **Dual Horizon**, and custom `.js` visualizer plugins

- **4-Unit Vintage Hi-Fi Stereo Rack UX (9 Designs)**
  - Switchable component-stacking rigs including **Snob-A-Tron 9000**, **Trust Fund Champagne**, **1994 Civic Trunk Rattler**, **Mahogany & Superiority**, **70s Basement Disco**, **Y2K Chrome Deck**, **Vinyl Villain 666**, **Audiophile Lab Coat**, and **Silver-Face Overcompensator**
  - **Soft Touch Cassette Deck** with spinning C-90 tape spools, scrolling `Artist | Album | Song Title` VFD marquee, mechanical `TAPE` counter (`RST`), `DOLBY NR` / `REM TIME` / `MUTE` LED push-buttons, machined metallic faders, live telemetry (`KBPS` / `KHZ`), and 7 mechanical piano-key controls (including inline `⏏ Eject`)
  - **Dual Analog VU Meters** with elliptical dB / `%` scales, peak LEDs, and aligned bottom pivot caps
  - **Integrated Amplifier** with **Mini 5-Band Hardware EQ** (`60Hz · 250Hz · 1kHz · 4kHz · 16kHz`), 3D toggle switches (`POWER`, `LOUDNESS`, `TONE`, `MUTING -20dB`), and rotary `BASS`, `TREBLE`, and `VOLUME` knobs

- **Inline Metadata Editor & Free Online Lookup (ID3v2.3)**
  - Right-click any track → **✎ Edit metadata & cover** to edit Title, Artist, Album, Genre, Year, and front cover art
  - Built-in free online metadata & cover art lookup via **MusicBrainz**, **Cover Art Archive**, **iTunes Search API**, and **Discogs**
  - Batch **🌐 Update Missing Tags (ID3v2.3)** scanner in **Settings → Settings**, saving MP3 tags in **ID3v2.3** format

- **Hardware-Style Turntable Mini Player**
  - Always-on-top compact turntable deck (`M` or `▣ Mini`) with recessed OLED readout and machined transport controls
  - Spinning vinyl disc with center album art, animated brushed-aluminum tonearm, clickable deck power button, **green/red** playback LED, and slide-down EQ drawer

- **Cross-Platform Integration & Customization**
  - **Windows Core Audio** & **macOS (`osascript`)** system volume sync, Finder/Explorer reveal, Sound Settings shortcut, and **Android (`arm64`)** mobile-responsive layout
  - **25 curated themes** (including **The Matrix**, **Lab Coat Silver**, **Silver Studio**, **Nordic Slate**, **Ebony & Ivory Split**, and **Monochrome**), custom solid & gradient accents, theme pack import/export, and multi-column Settings with a compact Watched Folders dropdown
  - Frameless window with custom titlebar, turntable app icon, spinning vinyl splash intro, and automated GitHub Actions builds for **Windows (`.msi` / portable `.zip`)**, **macOS Apple Silicon (`.dmg`)**, and **Android (`arm64` `.apk`)**

## Desktop Player, Mini Player & Settings

| Main Player | Turntable Mini Player |
| --- | --- |
| ![Main Player](screenshots/player.png) | ![Turntable Mini Player](screenshots/mini-player.png) |

| Equalizer & Visualizers | Settings & Themes |
| --- | --- |
| ![EQ & Visualizers](screenshots/settings-eq.png) | ![Settings](screenshots/settings.png) |

## Splash Intro & Stereo Rack UX Designs

| Vinyl Splash Intro | Snob-A-Tron 9000 |
| --- | --- |
| ![Splash Intro](screenshots/splash.png) | ![Snob-A-Tron 9000](screenshots/stereo-technics.png) |

| Trust Fund Champagne | 1994 Civic Trunk Rattler |
| --- | --- |
| ![Trust Fund Champagne](screenshots/stereo-champagne.png) | ![1994 Civic Trunk Rattler](screenshots/stereo-alpine.png) |

| Mahogany & Superiority | 70s Basement Disco |
| --- | --- |
| ![Mahogany & Superiority](screenshots/stereo-walnut.png) | ![70s Basement Disco](screenshots/stereo-disco.png) |

| Y2K Chrome Deck | Vinyl Villain 666 |
| --- | --- |
| ![Y2K Chrome Deck](screenshots/stereo-y2k.png) | ![Vinyl Villain 666](screenshots/stereo-villain.png) |

| Audiophile Lab Coat | Silver-Face Overcompensator |
| --- | --- |
| ![Audiophile Lab Coat](screenshots/stereo-lab.png) | ![Silver-Face Overcompensator](screenshots/stereo-silver.png) |

## Keyboard Shortcuts

| Action | Shortcut |
| --- | --- |
| Play / Pause | `Space` |
| Next / Previous Track | `N` / `P` |
| Toggle Shuffle / Cycle Repeat | `S` / `R` |
| Seek −5s / +5s | `←` / `→` |
| Volume +5% / −5% | `↑` / `↓` |
| Toggle Mini Player | `M` |
| Toggle Sidebar | `B` |
| Focus Search | `Ctrl + F` |

## Windows Prerequisites (Development)

1. Node.js LTS
2. Rust (`rustup`) with the MSVC toolchain
3. Microsoft C++ Build Tools (**Desktop development with C++** workload)
4. WebView2 Runtime (included on Windows 10/11)

## Development & Build

```powershell
npm install
npm run tauri:dev
```

To build the release executable and NSIS Windows installer:

```powershell
npm run tauri:build
```

Build outputs:
- Executable: `src-tauri/target/release/audiosnob.exe`
- Windows Installer (`.msi`): `src-tauri/target/release/bundle/msi/AudioSnob_1.0.52_x64_en-US.msi`
- macOS (Apple Silicon) & Android (`arm64` APK): built automatically via GitHub Actions on `v*` release tags (`.github/workflows/build-macos.yml` & `.github/workflows/build-android.yml`)
