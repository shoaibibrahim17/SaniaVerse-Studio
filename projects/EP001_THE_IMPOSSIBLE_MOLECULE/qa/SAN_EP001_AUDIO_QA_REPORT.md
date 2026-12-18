# SAN_EP001_AUDIO_QA_REPORT — Phase 01 Technical & ASR Verification

**Episode**: `SANIA_EP001_THE_IMPOSSIBLE_MOLECULE`  
**Source File**: `SAN_EP001_NARRATION_V1.wav` (Preserved unmodified)  
**Verified At (UTC)**: `2026-12-18T07:47:34.634302+00:00`

## 1. Integrity & Format Verification
- **SHA-256**: `886086c74c67c5579704b2ee5c6ab8ffd5c3427d647fc95cdd13fdb3e509248a` (Matches Phase 00 `asset-manifest.json`: `True`)
- **Format / Codec**: `WAV` / `pcm_s16le` (`16-bit` signed PCM)
- **Sample Rate / Channels**: `24000 Hz`, `1` channel (Mono)
- **Exact Duration / Samples**: `93.25 s` (`2,238,000` samples)

## 2. Technical Audio QA Measurements
- **Integrated Loudness (EBU R128)**: `-20.2 LUFS` (Threshold: `-30.6 LUFS`)
- **True Peak**: `-1.6 dBTP` (Sample Peak: `-1.56 dBFS`)
- **RMS Level**: `-20.556 dBFS`
- **Dynamic Range**: Loudness Range (`LRA`) = `3.9 LU` (`-22.7` to `-18.8 LUFS`); Crest Factor = `18.997 dB`
- **Clipping**: `0` clipped samples (`+32767`: `0`, `-32768`: `0`)
- **DC Offset**: `-4.81e-05` (negligible)
- **Discontinuities / Spikes**: `0` spikes in quiet windows (`<-45 dBFS`). Maximum sample-to-sample step (`37307` at `73.4948s`) was inspected directly in PCM and confirmed to be a normal high-frequency speech consonant oscillation inside `"स्टेबल"`, not a glitch or dropout.

## 3. Silence & Pause Analysis
- **Leading Silence (`< -50 dBFS`)**: `0.0 s` (narration begins immediately at `0.000 s`)
- **Trailing Silence (`< -50 dBFS`)**: `0.01 s` (narration ends at `93.180 s` / file ends at `93.250 s`)
- **Internal Pauses Detected**: `53` gaps (`<= -45 dBFS`, `>= 120 ms`); `25` major pauses (`<= -40 dBFS`, `>= 300 ms`).
- **Editorial Note**: Zero leading/trailing padding means Phase 02+ video assembly should apply explicit intro/outro pad frames in the Remotion/FFmpeg timeline rather than trimming the source WAV.

## 4. Groq Whisper `large-v3` ASR Summary
- **Parameters**: `model=whisper-large-v3`, `language=hi`, `response_format=verbose_json`, `timestamp_granularities=[segment, word]`, `temperature=0`
- **Completeness**: `19` segments, `215` words spanning `0.000 s` to `93.200 s` (full coverage of `93.250 s` file).
- **Timestamp Bleed Caveat**: Whisper placed 6 clause-opening words across preceding silence windows (`मैं`, `इसकी`, `लेकिन`, `नतीजा`, `सोचो`, `मिलते`). `SAN_EP001_SEGMENT_TIMESTAMPS.json` includes `measured_speech_onset_s` alongside raw Whisper `start_s` for frame-accurate Phase 02+ alignment.

## 5. Pronunciation & Terminology Summary
- Target scientific terms detected: `Boron` (`बोरॉन`), `Oxygen` (`ओक्सिजन`), `Oxoborane` (`ओक्सोबोरेन` / `ओक्सोबोरेंस`), `Triple bond` (`ट्रिपल बॉंड`), `Electron-rich chemical group` (`एलेक्ट्रॉन रिच केमिकल ग्रूप`), `Room temperature` (`रूम टेमपरचर`).
- Spoken phrasing uses `स्टेबल क्रिस्टल्स` rather than literal `crystalline solids`.
- High-priority manual audio review items: `अनीकुल` (`46.30s`, likely *unequal*), `एक्सप्लॉ` (`20.12s`, likely *explore*), `जोड़े` vs `जुड़े` (`30.84s`), and the spoken date `ओक्टोबर 2026` (`11.84s`).
