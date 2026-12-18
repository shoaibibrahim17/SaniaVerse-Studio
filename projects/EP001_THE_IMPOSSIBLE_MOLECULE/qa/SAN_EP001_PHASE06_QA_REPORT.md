# SAN_EP001_PHASE06_QA_REPORT — Full CGI Production & Flow Prep

**Episode**: `SANIA_EP001_THE_IMPOSSIBLE_MOLECULE`  
**Phase**: `PHASE 06` (Full CGI Production, Sound Design Integration & Flow Pilot Prep)  
**Verified At (UTC)**: `2026-12-18T11:14:00Z`  
**Codespace Status**: `Shutdown` (`bug-free-carnival-rvr44rr46xv2pv6q`)

---

## 1. Master Assembly & Hero Plate Verification (`540×960`, `30 FPS`, `H.264` + `AAC 48 kHz` Stereo)

| Deliverable | Engine | Frames / Dur | Render Time / Speed | Final Muxed Size | Status |
| :--- | :--- | :--- | :--- | ---: | :--- |
| `SAN_EP001_PHASE06_CGI_MASTER_540x960.mp4` | Remotion + R3F + Postprocessing + Manim (`swangle`) | `2798/2798` (`93.266667 s`) | `302.38 s` (`9.25 FPS`) | `6,168,750 B` | `PASS` |
| `SAN_EP001_SH01_BLENDER_HERO_540x960.mp4` | Blender `5.3.1` Cycles CPU (`12` samples + OIDN, `40mm`) | `66/66` (`2.200000 s`) | `466.62 s` (`0.14 FPS`) | `153,866 B` | `PASS` |

---

## 2. All 13 Implemented CGI Shot Previews (`previews/shots/`)
All 13 shots rendered cleanly on `swangle`, verified frame-exact via `ffprobe`, and muxed with their corresponding sample-exact `48 kHz` narration + ducked SFX/ambience audio slices:

- `SH01`: `SAN_EP001_SH01_R3F_540x960.mp4` (`66/66` frames, `16.18 s`, `134,768 B`)
- `SH02`: `SAN_EP001_SH02_R3F_540x960.mp4` (`96/96` frames, `21.31 s`, `331,468 B`)
- `SH09`: `SAN_EP001_SH09_R3F_540x960.mp4` (`93/93` frames, `17.72 s`, `224,145 B`)
- `SH10`: `SAN_EP001_SH10_R3F_540x960.mp4` (`117/117` frames, `22.90 s`, `378,889 B`)
- `SH11`: `SAN_EP001_SH11_R3F_FIXED_540x960.mp4` (`84/84` frames, `16.16 s`, `186,829 B`) — *framing fixed; `R`, `B`, `O` unclipped*
- `SH12`: `SAN_EP001_SH12_R3F_540x960.mp4` (`129/129` frames, `23.45 s`, `240,752 B`)
- `SH14`: `SAN_EP001_SH14_R3F_540x960.mp4` (`138/138` frames, `29.60 s`, `427,076 B`)
- `SH15`: `SAN_EP001_SH15_R3F_540x960.mp4` (`138/138` frames, `29.13 s`, `415,400 B`)
- `SH17`: `SAN_EP001_SH17_HYBRID_MANIM_R3F_540x960.mp4` (`108/108` frames, `21.89 s`, `223,993 B`) — *Manim Chemistry diagram crossfade + R3F core*
- `SH18`: `SAN_EP001_SH18_R3F_540x960.mp4` (`102/102` frames, `18.50 s`, `251,727 B`)
- `SH19`: `SAN_EP001_SH19_ENLARGED_540x960.mp4` (`105/105` frames, `22.11 s`, `380,739 B`) — *enlarged mobile-legible labels, zero overlap*
- `SH21`: `SAN_EP001_SH21_R3F_540x960.mp4` (`72/72` frames, `14.35 s`, `260,282 B`)
- `SH22`: `SAN_EP001_SH22_LATTICE_540x960.mp4` (`132/132` frames, `23.41 s`, `1,017,210 B`)

---

## 3. Google Flow Pilot Export (`0` Credits Spent)
- **Single-Pose Reference Crops Created** (originals `R00–R11` preserved untouched):
  - `projects/EP001_THE_IMPOSSIBLE_MOLECULE/references/SAN_R09_CROP_SH07_INTRO_GESTURE.png` (`512×512`)
  - `projects/EP001_THE_IMPOSSIBLE_MOLECULE/references/SAN_R06_CROP_SH24_WALK_WONDER.png` (`512×512`)
- **Exported Queue & Prompts**:
  - `projects/EP001_THE_IMPOSSIBLE_MOLECULE/timeline/SAN_EP001_FLOW_PILOT_QUEUE_PHASE06.json` (`SH07` and `SH24`, max 3 references each, SHA-256 verified)
  - `projects/EP001_THE_IMPOSSIBLE_MOLECULE/screenplay/SAN_EP001_FLOW_PILOT_PROMPTS_PHASE06.md`
  - Full 13-clip reference queue preserved in `timeline/SAN_EP001_FLOW_QUEUE_V1.json`.
