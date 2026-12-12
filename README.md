# AudioSnob v1.0.20

*Your Music. Your Standards. Your Attitude.* — A modern, lightweight Windows desktop music player built with **Tauri 2**, **Rust**, **Rodio**, **Lofty**, and **Vite**.

## Features

- **Library & Playback**
  - Recursive folder scanning, watched music folders (auto-scan on startup), and individual file loading (`MP3`, `FLAC`, `WAV`, `AAC`, `OGG`, `M4A`)
  - Artist → Albums → Album List View drill-down, **All songs**, **Recents**, **Artists**, **Albums**, and custom **Playlists**
  - Metadata & album artwork extraction via `lofty` with disk-cached covers and fallback duration detection
  - Full-width resizable bottom playback bar with seek bar, shuffle, repeat, gapless pre-queuing, **Crossfade (`1–10s`)**, and **ReplayGain** normalization
  - 5-star track ratings, duplicate track finder, startup-only library backups (up to 10 snapshots), system tray integration, and global media keys

- **10-Band DSP Equalizer & Real-Time Visualizers (EQ)**
  - Custom Rust **10-band biquad peaking EQ** (`31 Hz` – `16 kHz`, `−12 dB` to `+12 dB`) with 8 studio presets (*Flat, Rock, Hip-Hop, Jazz, Bass Boost, Vocal, Electronic, Classical*)
  - Live PCM & stereo L/R audio tap (`get_eq_data`) with `1–10` sensitivity control
  - 12 distinct theme- & accent-synced visualizers in both the Desktop playback bar and Mini Player drawers:
    - **Spectrum Analyzer**, **Spectrum**, **Pixel Visualizer**, **Stereo Dual Channel**, **Oscilloscope**, **Mirrored Bars**, **Floating Dots**, **Filled Wave**, **Stereo VU Meters**, **Vertical EQ**, **Sonic Spikes**, and **Dual Horizon**

- **Inline Metadata Editor & Free Online Lookup (ID3v2.3)**
  - Right-click any track → **✎ Edit metadata & cover** to edit Title, Artist, Album, Genre, Year, and front cover art
  - Built-in free online metadata & cover art lookup via **MusicBrainz**, **Cover Art Archive**, and **iTunes Search API** (no API key required)
  - Batch **🌐 Update Missing Tags (ID3v2.3)** scanner in **Settings → Settings**, saving MP3 tags in **ID3v2.3** format

- **Hardware-Style Turntable Mini Player**
  - Always-on-top compact turntable deck (`M` or `▣ Mini`) with recessed OLED readout and machined transport controls
  - Spinning vinyl disc with center album art, animated brushed-aluminum tonearm, clickable deck power button, **green/red** playback LED, and slide-down EQ drawer

- **Windows Integration & Customization**
  - Two-way **Windows Core Audio system volume sync** (with Settings toggle)
  - 15 curated themes (including **Monochrome**, **OLED Onyx**, and **Studio Split**), 13 solid accents, and 8 gradient accents
  - Frameless custom Windows titlebar, turntable app icon, splash intro, and NSIS installer with in-place upgrade support

## Desktop Player, Mini Player & Settings

| Main Player | Turntable Mini Player |
| --- | --- |
| ![Main Player](screenshots/player.png) | ![Turntable Mini Player](screenshots/mini-player.png) |

| Equalizer & Visualizers | Settings & Themes |
| --- | --- |
| ![EQ & Visualizers](screenshots/settings-eq.png) | ![Settings](screenshots/settings.png) |

## Splash Intro & Stereo Rack UX Designs

| Vinyl Splash Intro | Technics Dual VU Rack |
| --- | --- |
| ![Splash Intro](screenshots/splash.png) | ![Technics Dual VU Rack](screenshots/stereo-technics.png) |

| Champagne Hi-Fi Deck | Alpine Car Audio |
| --- | --- |
| ![Champagne Hi-Fi Deck](screenshots/stereo-champagne.png) | ![Alpine Car Audio](screenshots/stereo-alpine.png) |

| Sony Walnut Studio | |
| --- | --- |
| ![Sony Walnut Studio](screenshots/stereo-walnut.png) | |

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
- Windows Installer (`.msi`): `src-tauri/target/release/bundle/msi/AudioSnob_1.0.20_x64_en-US.msi`
