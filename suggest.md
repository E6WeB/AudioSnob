# AudioSnob v1.0.10 — Feature Roadmap & Suggested Next Steps

1. **Multiple Libraries (Separate Music Collections)**
   - Support multiple named libraries (e.g. *Main*, *Lossless*, *DJ Crates*) where each library stores its own `library_<id>.json`, with a quick switcher in the sidebar or Settings.

2. **Synchronized Lyrics (`.lrc` & Embedded Lyrics)**
   - Read sidecar `.lrc` files or embedded `USLT` tags and display a clean, auto-scrolling lyrics drawer alongside the playback bar.

3. **Frontend & Visual Plugins (Custom Visualizers & Theme Packs)**
   - **Custom Visualizer Plugins:** Load user-provided `.js` files from a `visualizers/` folder that export a `draw(ctx, { bars, leftBars, rightBars, wave, peaks, palette })` hook so community EQ styles can be added without rebuilding.
   - **Theme & Accent Packs:** Support importing/exporting JSON theme & gradient preset packs from a `themes/` folder.

4. **Integration & Metadata Plugins**
   - **Scrobbling & Presence:** Add optional Last.fm / ListenBrainz scrobbling and Discord Rich Presence ("Now Playing" status).
   - **Online Lyrics & Extra Taggers:** Pluggable providers for synced lyrics (e.g., LRCLIB) and additional metadata/cover-art sources beyond MusicBrainz and iTunes (e.g., Discogs).

5. **Audio & DSP Plugins (Rust / Rodio)**
   - **Custom DSP Effect Chains:** Extensible biquad filter chains, reverb, stereo widening, and compressor/limiter presets.
   - **VST3 / CLAP Hosting (Advanced):** Optional native audio plugin hosting for pro-audio effects while keeping the core player lightweight.
