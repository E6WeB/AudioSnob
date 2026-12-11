# AudioSnob v1.0.13 — Feature Roadmap (Simplest to Most Complex)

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

## Next Up
1. **Multiple Libraries (Separate Music Collections)**
   - Support multiple named libraries (e.g. *Main*, *Lossless*, *DJ Crates*) where each library stores its own `library_<id>.json`, with a quick switcher in the sidebar or Settings.

2. **Integration & Metadata Plugins**
   - **Scrobbling & Presence:** Add optional Last.fm / ListenBrainz scrobbling and Discord Rich Presence ("Now Playing" status).
   - **Extra Taggers:** Pluggable metadata and cover-art providers beyond MusicBrainz and iTunes (e.g., Discogs).

3. **Audio & DSP Plugins + WASAPI Exclusive Mode (Advanced)**
   - **WASAPI Exclusive Mode:** Optional bit-perfect exclusive audio device output for audiophiles.
   - **Custom DSP Effect Chains:** Extensible biquad filter chains, reverb, stereo widening, and compressor/limiter presets.
   - **VST3 / CLAP Hosting:** Optional native audio plugin hosting for pro-audio effects while keeping the core player lightweight.
