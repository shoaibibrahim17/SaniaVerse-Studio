# SAN_EP001_PHASE05B_QA_REPORT — Pilot Renders, Sound Design & Visual QA

**Episode**: `SANIA_EP001_THE_IMPOSSIBLE_MOLECULE`  
**Phase**: `PHASE 05B` (Cinematic CGI Benchmark & Procedural Sound Design)  
**Verified At (UTC)**: `2026-12-18T10:16:00Z`  
**Codespace Status**: `Shutdown` (`bug-free-carnival-rvr44rr46xv2pv6q`)

---

## 1. Pilot MP4 Verification (`540×960`, `30 FPS`, `H.264` + `AAC 48 kHz` Stereo)

| Pilot File | Engine | Video Frames / Dur | Audio Stream | Size (bytes) | Frame-Exact Match |
| :--- | :--- | :--- | :--- | ---: | :--- |
| `SAN_EP001_SH11_R3F_ENHANCED_540x960.mp4` | Remotion + R3F + Postprocessing (`swangle`) | `84` / `2.800000 s` | `aac`, `48000 Hz`, Stereo (`2.80 s`) | `204,164` | `PASS` |
| `SAN_EP001_SH11_BLENDER_540x960.mp4` | Blender `5.3.1` Cycles CPU (`16` samples) | `84` / `2.800000 s` | `aac`, `48000 Hz`, Stereo (`2.80 s`) | `204,626` | `PASS` |
| `SAN_EP001_SH19_ENHANCED_540x960.mp4` | Remotion + R3F + Postprocessing (`swangle`) | `105` / `3.500000 s` | `aac`, `48000 Hz`, Stereo (`3.50 s`) | `385,487` | `PASS` |

---

## 2. Visual & Scientific QA (Frame-by-Frame Inspection)
1. **`SAN_EP001_SH11_R3F_ENHANCED_540x960.mp4`** (`sh11_r3f_start.png`, `sh11_r3f_end.png`):
   - **Framing & Clipping**: `PASS` — `R` placeholder (`#8B7BA8` + ring), `B` (`#78B967`), `O` (`#D9484E`), and all 3 parallel neutral-metallic bond cylinders remain completely unclipped from start to finish.
   - **Materials & Depth**: Soft Bloom (`luminanceThreshold=0.9`, `intensity=0.28`) + Vignette adds polished specular sheen without distorting official atom colors.
   - **Scientific Disclosure**: `SCHEMATIC R–B≡O CORE`, `Three cylinders represent bond order 3 (not physical rods)`, `Scalar B≡O ≈ 1.21 Å`.
2. **`SAN_EP001_SH19_ENHANCED_540x960.mp4`** (`sh19_enh_mid.png`):
   - **Framing & Clarity**: `PASS` — Top tier (`TRANSIENT R–B≡O · HIGH POLARITY`) and bottom tier (`STABILIZED 1a · REDUCED POLARITY`) align cleanly at locked magnification and orientation with zero HUD overlap.
   - **Polarity Contrast**: Top tier renders vivid `δ+` blue / `δ−` coral-red symbolic capsule + dipole rings (`BO B: +1.09`); bottom tier renders emerald-mint `Borylenyl donor` halo + σ-donation pulse beads along `B–B` (`1.669 Å`) with a visibly diffused, muted `B≡O` shell (`BO B: +0.97`).
   - **Scientific Disclosure**: `Symbolic surface only (not computed DFT electron density)` and `CCDC 2540135 scalar core + R placeholder (CIF blocked)`.
3. **`SAN_EP001_SH11_BLENDER_540x960.mp4`** (`sh11_blender_start.png`, `sh11_blender_end.png`):
   - **CGI Quality**: `PASS` — Cycles Area lights, AgX tone mapping, brushed-metal triple-bond cylinders, and shallow DOF on Boron produce superior physical reflections.
   - **Issues Flagged in QA (for future Blender plate workflow)**:
     - `52mm` camera lens at `z=7.45` slightly clipped the outer edge of `R` (left) and `O` (right) in `540×960` portrait framing (recommend `40mm` lens or `z=8.4`).
     - PIL's default bitmap font rendered Unicode symbols (`•`, `≡`, `≈`, `Å`) as missing-glyph tofu boxes (`▯`); future Blender renders should export clean plates without PIL text and composite all HUD typography in Remotion.

---

## 3. Sound Design & Audio QA (`48000 Hz`, Stereo)
Generated via `scripts/sound_design_engine.py` into `projects/EP001_THE_IMPOSSIBLE_MOLECULE/timeline/SAN_EP001_SFX_CUE_SHEET_V1.json` (`23` frame-accurate cues across `25` shots; original `SAN_EP001_NARRATION_V1.wav` untouched):

| Audio Stem / Pilot Slice | Integrated Loudness | True Peak | Duration | Narration Dominance Margin |
| :--- | ---: | ---: | ---: | :--- |
| `SAN_EP001_AMBIENCE_STEM_48K.wav` | `-41.2 LUFS` | `-28.6 dBTP` | `93.266667 s` | `-21.0 LU` below narration |
| `SAN_EP001_SFX_STEM_48K.wav` | `-30.9 LUFS` | `-16.9 dBTP` | `93.266667 s` | `-10.7 LU` raw / ducked during speech |
| `SAN_EP001_FULL_MIX_PREVIEW_48K.wav` | `-17.2 LUFS` | `-1.5 dBTP` | `93.266667 s` | Narration clear & dominant |
| `SAN_EP001_SH11_PILOT_AUDIO_48K.wav` | `-17.2 LUFS` | `-4.5 dBTP` | `2.800000 s` | `+14.9 LU` over SFX+Ambience (`-32.1 LUFS`) |
| `SAN_EP001_SH19_PILOT_AUDIO_48K.wav` | `-19.1 LUFS` | `-3.9 dBTP` | `3.500000 s` | `+14.0 LU` over SFX+Ambience (`-33.1 LUFS`) |

- **Synchronization**:
  - `SH11`: Staggered 3-tone harmonic bond-lock resonance (`440 Hz`, `554.37 Hz`, `659.25 Hz`) lands at frames `975`, `989`, `1003`, aligned with the 3-cylinder bond resolution (`frames 8..50`).
  - `SH19`: Split-comparison calibration ping + descending interval settle (`392→330 Hz` / `588→495 Hz`) accompanies the polarity reduction transition without masking speech.
