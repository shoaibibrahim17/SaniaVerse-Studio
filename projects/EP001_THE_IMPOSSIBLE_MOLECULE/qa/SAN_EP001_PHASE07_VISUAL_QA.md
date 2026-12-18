# SANIA_EP001 — Phase 07 Visual QA Report

- **Episode**: `SANIA_EP001_THE_IMPOSSIBLE_MOLECULE`
- **Preview File**: `projects/EP001_THE_IMPOSSIBLE_MOLECULE/previews/SAN_EP001_PHASE07_FULL_PREVIEW_540x960.mp4`
- **Specs Verified (`ffprobe`)**: `540×960` (9:16), `30/1 FPS`, `2798` frames, `93.266667 s`, `h264` (`yuv420p`), `18,911,710 B` (`~19 MB`)
- **Render Engine**: Remotion 4.0.550 (`EP001-FullAssembly`, `swangle` GL backend) + FFmpeg muxing (`340.99 s` render, `8.21 FPS`, `284 MB` peak Node RSS)

## 1. Flow Clip Verification (`footage/raw`, 12/13 shots)
- All 12 Google Flow clips (`SH03`, `SH04`, `SH05`, `SH06`, `SH7->SH07`, `SHO8->SH08`, `SH16`, `SH20`, `SH22`, `SH23`, `SH24`, `SH25`) decoded with zero errors (`ffmpeg -v error -i ... -f null -`), `720×1280`, `24 FPS`, `h264`.
- Filename typos (`SH7.mp4` and `SHO8.mp4`) normalized cleanly to `SH07.mp4` and `SH08.mp4` and conformed to `540×960 @ 30 FPS` proxies in `public/footage/`.
- Sania character consistency (lavender hijab, safety goggles, white lab coat, floral kurta) verified across all presenter/reaction shots.
- Note: Faint Veo/Gemini corner mark appears in bottom-right of raw Flow renders; unobtrusive in `540×960` preview and tracked for final `1080×1920` polish if desired.

## 2. Missing `SH13` Resolution (Zero Credits)
- `SH13` (`[1182..1269)`, `87` frames) resolved with deterministic Three.js/R3F CGI cutaway (`SH13CgiCutaway.tsx`): polarized `R–B≡O` core with glowing B/O orbital rings and `"Why so reactive? / Probing the polarized B≡O bond (schematic)"` mobile-readable callout.

## 3. Hybrid & Overlay Visual Inspection
- `SH03` (`1960s`), `SH04` (`60+ years`), `SH05` (`27 Oct 2026 • Published`), `SH06` (`Illustrative sample`), `SH24` (`Conceptual molecular world`): verified readable badges with high-contrast dark scrims.
- `SH08`: 3D `R–B–B≡O` hologram positioned cleanly above the foreground circular platform.
- `SH16`: Dual `"Würzburg / Germany"` and `"Tezpur University / India"` cards aligned inside Sania's left/right holographic panels.
- `SH22`: Crystalline `1b` lattice motif integrated over amber vial macro footage with `"Schematic 3D lattice"` disclosure.
- `SH23`: `"Further oxoborane research"` card aligned cleanly inside the vertical glass display.
- **Status**: **PASS** (approved for user review before `1080×1920` master).
