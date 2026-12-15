---
description: Project guidelines for AudioSnob, including version bump and theme consistency requirements.
---

# AudioSnob Project Rules

## Version Number Updates
Whenever you make code, UI, or configuration changes to AudioSnob (and at least once per change set / release-ready edit), bump the patch version (e.g., `1.0.8` -> `1.0.9`) consistently across all four version locations:
1. `package.json` (`"version"`)
2. `src-tauri/tauri.conf.json` (`"version"`)
3. `src-tauri/Cargo.toml` (`version`)
4. `index.html` (the About modal version `<strong>...</strong>` in `.about-row`)

## Theme & Color Palette Updates
Whenever you add or update theme colors (`THEMES` / `ACCENT_PRESETS` in `src/main.js` and `:root[data-theme=...]` in `src/style.css`), also update the corresponding **Mini Player** (`.mini-shell` / theme overrides in `src/style.css`) and **Stereo Player** (`STEREO_UX_DESIGNS` swatches in `src/main.js` and `[data-stereo-ux=...]` in `src/style.css`) so all three player modes stay visually consistent.

