# AudioSnob v1.0.14 — Feature Roadmap

## Completed in v1.0.14
- [x] **About Page Turntable Icon** (replaced SVG with `/turntable-icon.png`)
- [x] **Multiple Libraries** (`library_<id>.json` storage, sidebar switcher, and Settings library manager)
- [x] **Integration & Metadata Plugins** (ListenBrainz scrobbling, Discord Rich Presence, and Discogs database tagger)
- [x] **Custom DSP Effect Chains** (Mid/Side Stereo Width, Soft Limiter, and DSP Chain Presets)

## Completed in v1.0.13
- [x] **Expanded System Tray Playback Controls** (Stop Playback menu item + live Now Playing tooltip)
- [x] **Up Next Queue Drawer** (drag-and-drop reordering, move up/down, play now, clear, Save as Playlist)
- [x] **Custom Visualizer Plugins (`.js` Drop-In)** (`visualizers/` folder loader, reload button, and plugin API)
- [x] **Gapless Playback** (dedicated Gapless Playback toggle in Settings)

## Completed in v1.0.12
- [x] **`.msi` Windows Installer & Portable `.zip` Releases**
- [x] **Audio Spec Badge** (`FLAC • 24-bit / 96 kHz`, `MP3 • 320 kbps`)
- [x] **Smart Playlists** (*Most Played*, *Top Rated*, *Never Played*, *Lossless / Hi-Res*)
- [x] **Theme & Accent Packs (JSON Import/Export)**

## Optional Future / Advanced
1. **WASAPI Exclusive Mode & Native VST3 / CLAP Hosting**
   - Requires dedicated native audio-driver exclusive stream management and C++ VST3/CLAP host bindings.
