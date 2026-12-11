---
name: github-release
description: >-
  Build and publish an AudioSnob release update to GitHub Releases. Use when the
  user asks to push, publish, or update a release on GitHub.
---

# AudioSnob GitHub Release Workflow

Follow these steps to build and publish a new AudioSnob release to GitHub (`E6WeB/AudioSnob`):

## Prerequisites
- Ensure the version number (`<version>`) is bumped consistently across `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, and `index.html` (per `AGENTS.md`).
- Confirm GitHub CLI is available (`gh` or `"C:\Program Files\GitHub CLI\gh.exe"`) and authenticated (`gh auth status`).

## Steps
1. **Build the Release Bundle**
   Run `npm run tauri:build` and verify the NSIS installer exists at:
   `src-tauri\target\release\bundle\nsis\AudioSnob_<version>_x64-setup.exe`
2. **Commit & Push to `origin/main`**
   Check `git status -sb`. If there are uncommitted or unpushed changes, commit them and push to `origin main`.
3. **Create & Publish the GitHub Release**
   Run `gh release create` with the `v<version>` tag, title `AudioSnob v<version>`, target `main`, release notes summarizing the changes, and the NSIS installer asset:
   ```powershell
   & "C:\Program Files\GitHub CLI\gh.exe" release create "v<version>" "F:\GitHub\AudioSnob\src-tauri\target\release\bundle\nsis\AudioSnob_<version>_x64-setup.exe" --title "AudioSnob v<version>" --target main --notes "<release-notes>"
   ```
4. **Verify**
   Confirm the command exits with code `0` and returns the published release URL (`https://github.com/E6WeB/AudioSnob/releases/tag/v<version>`).

