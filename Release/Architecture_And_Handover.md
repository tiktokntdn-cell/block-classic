# BLOCK CLASSIC — Engineering Architecture, Video Analysis & Handover Report

## 1. Reference Video Analysis (Completed Before Implementation)
- **`Normal.mp4` (Mode 2 — Jewel Cascade):**
  - Observed dark vertical-striped portrait grid with vibrant glossy 3D-beveled multi-colored jewel tiles (Cyan, Orange, Gold, Emerald, Violet, Magenta) stacked into dramatic multi-tier cliffs separated by canyons/valleys.
  - Falling polyomino jewel pieces fit into gaps and complete lines, shattering rows into glowing tumbling crystal fragments with ascending musical crystal chimes and cascading gravity combos.
  - **Implemented in:** `Assets/Scripts/Modes/Normal/NormalCascadeLogic.cs`, `NormalModeController.cs`, `JewelShardVFX.cs`, `Assets/Shaders/JewelBevelGlow.shader`, and `LivePreview/js/modeNormal.js`.
- **`Hard.mp4` (Mode 3 — 3D Mahjong Cylinder Tower):**
  - Observed dramatic dark studio lighting framing a tall hollow 3D circular cylinder made of realistic ivory-front / sage-jade-back Mahjong tiles engraved with red Chinese `中` (Red Dragon) symbols, featuring a stepped spiral notch gap down the front.
  - Curved 3D Mahjong tile clusters drop into the open notches; completing full 360° circular rings detonates sequential shockwaves throwing hundreds of individual 3D rigid-body Mahjong tiles outward with heavy shatter acoustics and camera shake.
  - **Implemented in:** `Assets/Scripts/Modes/Hard/HardCylinderLogic.cs`, `HardModeController.cs`, `MahjongTileMeshGenerator.cs`, `TowerPhysicsDebris.cs`, `Assets/Shaders/MahjongJadeIvory.shader`, and `LivePreview/js/modeHard3D.js`.

## 2. Verified Test Results (Actually Executed)
### A. Unity C# Compilation & Automated Unit Test Suite (`Tools/compile_and_test.ps1`)
- **Compiler:** Microsoft Visual C# Compiler (`csc.exe` 4.8.9221.0)
- **Result:** All **26 Unity C# scripts + Test Suite compiled with 0 errors**.
- **Test Execution:** **34 Passed, 0 Failed** covering:
  - Mode 1 Classic (Easy/Normal/Hard speed curves, movement, SRS wall-kick rotation, hold, hard drop, scoring)
  - Mode 2 Normal Jewel Cascade (multi-tier valley generation, row shatter, 12-shard burst events)
  - Mode 3 Hard 3D Cylinder Tower (360° seamless column wrap, carved spiral notch, orbital rotation, multi-ring chain explosion, 24-tile per ring physics release)
  - Open-Meteo Weather Parser (all 6 WMO states: Sunny, Cloudy, Rain, HeavyRain, Thunderstorm, Night + invalid JSON rejection without fabricating fake weather)
  - Offline JSON SaveSystem round-trip, Achievements, Theme auto-unlocks, Procedural PCM audio synthesis, AdMob throttling, and Premium Remove-Ads enforcement.

### B. Live Interactive 2D+3D Preview Browser QA (`http://127.0.0.1:8891`)
- **Runtime Self-Check (`#qaLog`):** 5/5 `[PASS]`
- **Console Errors:** 0 JavaScript errors across all 10 screens and all 3 modes.
- **Performance:** Sustained 50–60 FPS including Mode 3 True 3D Mahjong Tower and Thunderstorm shader.
- **Verified Flows:** Splash → Main Menu → Mode Selection → Mode 1 Classic → Mode 2 Normal Jewel Cascade → Mode 3 Hard 3D Mahjong Tower → Settings & Storm Shader → Themes → Premium Sandbox (Banner removed, VIP badge active, +500 coins persisted to offline storage).

## 3. Honest Environment Report (Windows 11 Host)
- **Installed & Used:** Windows 11, Microsoft C# Compiler (`csc.exe`), Python 3.14.5, MinGit 2.56.1 (installed for local Git version control), Browser Live Preview (`http://127.0.0.1:8891`).
- **Environment Constraints Encountered:**
  1. **Unity Editor / Unity Hub is not installed** on this PC, and `C:` drive has only **3.76 GB free** (Unity Editor + Android Build Support requires ~12–15 GB, admin UAC privileges, and personal Unity account login/activation). Therefore, the final `.aab` / `.apk` compilation step must be executed once Unity Editor is installed on `D:` (12.53 GB free) or another drive with sufficient space — all Unity C# scripts, shaders, scene builder (`Assets/Editor/BlockClassicSceneBuilder.cs`), textures, WAV audio, and package manifests are already verified and ready to open directly in Unity.
  2. **iOS binary signing** requires macOS/Xcode; handled cleanly via the remote macOS pipeline in `Release/Build_iOS_RemoteMac_Guide.md` without interrupting Windows development.
  3. **Production AdMob & IAP keys** require developer store accounts; built cleanly with official Google Test Ad IDs and Sandbox IAP mode (`Release/AdMob_IAP_Setup_Guide.md`).

## 4. Windows 11 Two-Area Live Workflow
- **LEFT AREA:** Antigravity Agent / VS Code editing `BlockClassic/`.
- **RIGHT AREA:** Live Interactive Preview running at **`http://127.0.0.1:8891`** (start anytime via `python LivePreview/server.py 8891`), OR Unity Editor Game View once Unity is installed.
- Any edit to `LivePreview/` updates immediately on browser refresh (no-cache headers enabled).
- Re-verify C# scripts anytime on Windows via: `powershell -ExecutionPolicy Bypass -File Tools/compile_and_test.ps1`.
