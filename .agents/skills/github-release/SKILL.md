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
1. **Build the Release Bundles**
   Run `npm run tauri:build` and verify the Windows `.msi` installer exists at:
   `src-tauri\target\release\bundle\msi\AudioSnob_<version>_x64_en-US.msi`
   Also create a portable `.zip` of the main binary (`audiosnob.exe`):
   ```powershell
   Compress-Archive -Path "F:\GitHub\AudioSnob\src-tauri\target\release\audiosnob.exe" -DestinationPath "F:\GitHub\AudioSnob\src-tauri\target\release\AudioSnob_<version>_portable_x64.zip" -Force
   ```
2. **Update `README.md` (and Screenshots if UI Changed)**
   Review `README.md` and update feature lists, themes, visualizers, supported platforms, and `screenshots/` (plus `public/stereo-*.png` previews if Stereo UX changed) so the GitHub homepage reflects the release.
3. **Commit & Push to `origin/main`**
   Check `git status -sb`. If there are uncommitted or unpushed changes, commit them and push to `origin main`.
4. **Create & Publish the GitHub Release**
   Run `gh release create` with the `v<version>` tag, title `AudioSnob v<version>`, target `main`, release notes summarizing the changes, and upload the `.msi` installer and portable `.zip` (avoiding raw NSIS `.exe` if Defender flags it):
   ```powershell
   & "C:\Program Files\GitHub CLI\gh.exe" release create "v<version>" "F:\GitHub\AudioSnob\src-tauri\target\release\bundle\msi\AudioSnob_<version>_x64_en-US.msi" "F:\GitHub\AudioSnob\src-tauri\target\release\AudioSnob_<version>_portable_x64.zip" --title "AudioSnob v<version>" --target main --notes "<release-notes>"
   ```
5. **Verify**
   Confirm the command exits with code `0` and returns the published release URL (`https://github.com/E6WeB/AudioSnob/releases/tag/v<version>`).

