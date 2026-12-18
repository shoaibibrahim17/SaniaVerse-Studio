# SANIA_EP001 — Phase 07 Lip-Sync QA Report

## 1. Tool Evaluation (CPU-Only Codespace Compatibility)
- **Selected Tool**: **Wav2Lip (`wav2lip_gan.pth`) + S3FD Face Detector** running on PyTorch CPU (`/workspaces/.venv-lipsync`).
- **Rationale**: Lightweight, deterministic mouth-region synthesis compatible with stylized 3D characters and CPU-only GitHub Codespaces without requiring GPU VRAM or modifying upper-face/hijab/goggles geometry.

## 2. Pilot Test — `SH07` (`17.20s–21.00s`, 3.80s / 114 frames)
- **Audio Input**: Exact untouched narration slice (`17.20s–21.00s`) from `SAN_EP001_NARRATION_V1.wav` resampled to `16 kHz` mono for inference only.
- **Visual Inspection (`0.5s`, `1.8s`, `3.2s`)**:
  - **Facial Identity**: 100% preserved (eyes, clear safety goggles, lavender hijab, skin shading intact).
  - **Mouth Articulation & Sync**: Natural closed-smile (`0.5s`), expressive open articulation (`1.8s` synchronized with hand gesture), and rounded vowel shape (`3.2s`) with no visible bounding-box seams.
  - **Duration Conform**: Output (`88` frames @ 24 FPS, `3.67s`) conformed cleanly via `-itsscale 1.05 -r 30 -t 3.80` to `114` frames @ 30 FPS.
- **Pilot Verdict**: **PASS**.

## 3. Rollout Policy Across Remaining Speaking Shots
- **`SH25` (Outro, `89.20s–93.27s`, direct-to-camera)**: Wav2Lip applied and verified (`1.0s`, `2.5s` QA frames); identity, smile, and articulation preserved cleanly (`94` frames conformed to `122` frames @ 30 FPS).
- **`SH08`, `SH16`, `SH20`, `SH23` (3/4 profile / holographic presentation / brief reaction)**: Retained as natural presenter/reaction shots without forced lip-sync to avoid side-angle artifacts.
- **`SH13` (Missing clip)**: Resolved via `SH13CgiCutaway` (`87` frames).
- **Status**: **PASS**.
