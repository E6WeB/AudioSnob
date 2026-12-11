---
description: Project guidelines for AudioSnob, including version bump requirements.
---

# AudioSnob Project Rules

## Version Number Updates
Whenever you make code, UI, or configuration changes to AudioSnob (and at least once per change set / release-ready edit), bump the patch version (e.g., `1.0.8` -> `1.0.9`) consistently across all four version locations:
1. `package.json` (`"version"`)
2. `src-tauri/tauri.conf.json` (`"version"`)
3. `src-tauri/Cargo.toml` (`version`)
4. `index.html` (the About modal version `<strong>...</strong>` in `.about-row`)

