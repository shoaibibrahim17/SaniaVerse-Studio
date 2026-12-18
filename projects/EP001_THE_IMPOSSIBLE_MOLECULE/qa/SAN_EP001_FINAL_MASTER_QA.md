# SANIA_EP001 — Final 1080×1920 Master QA Report

- **Final Master**: `exports/SAN_EP001_FINAL_1080x1920.mp4`
- **Specs Verified (`ffprobe`)**:
  - **Video**: `1080×1920` (9:16), `30/1 FPS`, `2,331` frames, `77.723083 s` (`1.2x` acceleration), `h264` (`yuv420p`), `53,815,413 B` (`~52 MB`)
  - **Audio**: `aac` `256 kbps`, `48000 Hz`, stereo (`2` channels), `3,644` AAC frames
- **Loudness & True Peak (`ebur128`)**:
  - **Integrated Loudness**: `-16.0 LUFS`
  - **True Peak**: `-1.5 dBFS` (`-1.50 dBTP`)
  - **Loudness Range (LRA)**: `3.1 LU`
- **Pitch & Synchronization**:
  - Narration, CC0 ambience, and CC0 SFX stems were accelerated together by `1.2x` using FFmpeg WSOLA pitch-preserving `atempo=1.2` alongside video `setpts=PTS/1.2` (`-r 30`), maintaining exact synchronization (`77.723 s`) with zero pitch shift.
- **Commercial Lip-Sync Resolution**:
  - `Rudrabha/Wav2Lip` was audited and found **strictly non-commercial** (trained on LRS2; commercial use prohibited).
  - Wav2Lip-processed clips were **excluded** from the `1080×1920` master. `SH07` and `SH25` use the original, commercially permitted Google Flow presenter shots (`SH7.mp4` and `SH25.mp4`), preserving crisp `1080×1920` facial detail without non-commercial weights or mouth blur.
- **Preservation Verification**:
  - Original narration `SAN_EP001_NARRATION_V1.wav` untouched (`SHA-256: 886086c74c67c5579704b2ee5c6ab8ffd5c3427d647fc95cdd13fdb3e509248a`).
  - Previous preview `SAN_EP001_PHASE07_FULL_PREVIEW_540x960.mp4` preserved untouched.
  - Decode integrity verified (`ffmpeg -v error -i SAN_EP001_FINAL_1080x1920.mp4 -f null -`: 0 errors).
- **Status**: **PASS — READY FOR COMMERCIAL DELIVERY**.
