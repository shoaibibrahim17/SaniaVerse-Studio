# SANIA_EP001 — Phase 07 Audio QA Report

- **Original Narration**: `SAN_EP001_NARRATION_V1.wav`
  - **SHA-256**: `886086c74c67c5579704b2ee5c6ab8ffd5c3427d647fc95cdd13fdb3e509248a` (verified untouched)
- **Full Mix Stem**: `SAN_EP001_FULL_MIX_PREVIEW_48K.wav` (`48000 Hz`, `2` channels, `pcm_s16le`, `93.266667 s`, `17,907,244 B`)
- **Muxed Preview Audio Stream (`ffprobe`)**: `aac`, `48000 Hz`, `2` channels, `192 kbps`, `4372` AAC frames

## 1. Flow Native Audio Review
- All 12 Flow raw clips contain synthetic AAC audio (`48000 Hz`, stereo, RMS `-44.56 dB` to `-18.94 dB` TP `0.0 dB` on `SH06`).
- Per production policy (avoiding unwanted synthetic music and generated Flow dialogue), all 12 Flow native audio tracks are muted (`muted` in `<OffthreadVideo>` and `-an` during proxy conform).

## 2. Sample-Exact Sound Design & Narration Dominance
- Generated via `scripts/sound_design_engine.py` using sample-exact integer offsets (`round((start_frame + offset_frames) / 30 * 48000)`).
- `24` unique SFX cues across the 25-shot timeline (`SH07` and `SH13` intentionally left free of SFX for clean vocal clarity; zero duplicate SFX).
- Dynamic narration-aware ducking (`0.30x` ambience / `~0.62x` SFX during active speech, `0.95x` in pauses) preserves original narration dominance throughout `93.27 s`.
- **Status**: **PASS**.
