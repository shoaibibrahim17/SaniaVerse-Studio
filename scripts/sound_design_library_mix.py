#!/usr/bin/env python3
"""
SaniaVerse Studio — Library-Driven Sound Design Engine (v2.0)
Builds the 48 kHz stereo ambience & SFX stems for EP001 using the
dedicated CC0 1.0 SaniaVerse SFX Library (assets/audio/wav/SV_*.wav),
with sample-exact offset placement and narration-aware dynamic ducking.
Original narration WAV is read non-destructively and never modified.
"""

from __future__ import annotations

import array
import hashlib
import json
import subprocess
import wave
from pathlib import Path

SR = 48000


def clamp_i16(x: float) -> int:
    v = int(round(x * 32767.0))
    return max(-32768, min(32767, v))


def read_stereo_wav(path: Path) -> tuple[list[float], list[float]]:
    with wave.open(str(path), "rb") as wf:
        assert wf.getnchannels() == 2, f"Expected stereo WAV: {path}"
        assert wf.getframerate() == SR, f"Expected 48 kHz WAV: {path}"
        raw = wf.readframes(wf.getnframes())
    arr = array.array("h")
    arr.frombytes(raw)
    left = [arr[i] / 32768.0 for i in range(0, len(arr), 2)]
    right = [arr[i + 1] / 32768.0 for i in range(0, len(arr), 2)]
    return left, right


def write_stereo_wav(path: Path, left: list[float], right: list[float]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    interleaved = array.array("h")
    for lv, rv in zip(left, right):
        interleaved.append(clamp_i16(lv))
        interleaved.append(clamp_i16(rv))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())


def read_wav_resampled_48k_mono(src_wav: Path, tmp_48k: Path) -> list[float]:
    tmp_48k.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(src_wav),
            "-ar",
            str(SR),
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(tmp_48k),
        ],
        check=True,
    )
    with wave.open(str(tmp_48k), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    arr = array.array("h")
    arr.frombytes(raw)
    return [x / 32768.0 for x in arr]


def add_stereo_clip(
    buf_l: list[float],
    buf_r: list[float],
    start_sample: int,
    clip_l: list[float],
    clip_r: list[float],
    gain: float = 1.0,
    max_samples: int | None = None,
) -> None:
    n = len(buf_l)
    limit = len(clip_l) if max_samples is None else min(len(clip_l), max_samples)
    for i in range(limit):
        idx = start_sample + i
        if 0 <= idx < n:
            buf_l[idx] += clip_l[i] * gain
            buf_r[idx] += clip_r[i] * gain


def compute_ducking_envelope(narration: list[float], total_samples: int) -> list[float]:
    win = int(0.04 * SR)  # 40ms RMS window
    env = [1.0] * total_samples
    if not narration:
        return env
    sq = [x * x for x in narration]
    prefix = [0.0] * (len(sq) + 1)
    for i, v in enumerate(sq):
        prefix[i + 1] = prefix[i] + v

    raw_duck = [1.0] * total_samples
    for i in range(0, total_samples, 240):
        a = max(0, i - win // 2)
        b = min(len(narration), i + win // 2)
        rms = ((prefix[b] - prefix[a]) / max(1, b - a)) ** 0.5 if b > a else 0.0
        target = 0.25 if rms > 0.018 else 0.92
        end = min(total_samples, i + 240)
        for j in range(i, end):
            raw_duck[j] = target

    # Smooth envelope (~65ms)
    cur = 1.0
    alpha = 0.00045
    for i in range(total_samples):
        cur += alpha * (raw_duck[i] - cur)
        env[i] = cur
    return env


def build_ambience_stem(
    shots: list[dict],
    total_samples: int,
    wav_dir: Path,
) -> tuple[list[float], list[float]]:
    amb_lab_l, amb_lab_r = read_stereo_wav(wav_dir / "SV_AMB_PLASMA_LAB.wav")
    amb_q_l, amb_q_r = read_stereo_wav(wav_dir / "SV_AMB_QUANTUM_SPACE.wav")
    amb_sc_l, amb_sc_r = read_stereo_wav(wav_dir / "SV_AMB_SPACECRAFT_HUM.wav")

    out_l = [0.0] * total_samples
    out_r = [0.0] * total_samples
    fade = int(0.35 * SR)

    for shot in shots:
        sid = shot["shot_id"]
        s0 = int(round((shot["start_frame"] / 30.0) * SR))
        s1 = int(round((shot["end_frame_exclusive"] / 30.0) * SR))
        seg_len = s1 - s0
        if shot["engine"] == "THREE" or sid == "SH24":
            src_l, src_r, gain = amb_q_l, amb_q_r, 0.065
        elif shot["engine"] == "HYBRID" or sid in ("SH05", "SH06"):
            src_l, src_r, gain = amb_sc_l, amb_sc_r, 0.055
        else:
            src_l, src_r, gain = amb_lab_l, amb_lab_r, 0.060

        src_len = len(src_l)
        for k in range(seg_len):
            idx = s0 + k
            if 0 <= idx < total_samples:
                w = 1.0
                if k < fade:
                    w = k / fade
                elif seg_len - k < fade:
                    w = (seg_len - k) / fade
                si = (s0 + k) % src_len
                out_l[idx] += src_l[si] * gain * w
                out_r[idx] += src_r[si] * gain * w
    return out_l, out_r


def main() -> int:
    repo_root = Path(__file__).resolve().parents[1]
    media_root = Path("/storage/emulated/0/SaniaVerseStudio")
    ep_rel = Path("projects/EP001_THE_IMPOSSIBLE_MOLECULE")

    wav_dir = repo_root / "assets/audio/wav"
    timeline_path = repo_root / ep_rel / "timeline/SAN_EP001_SHOT_CHOREOGRAPHY_V1.json"
    timeline = json.loads(timeline_path.read_text(encoding="utf-8"))
    shots = timeline["shots"]
    total_frames = int(timeline.get("total_frames") or shots[-1]["end_frame_exclusive"])
    total_samples = int(round((total_frames / 30.0) * SR))

    orig_wav = media_root / ep_rel / "input/audio/SAN_EP001_NARRATION_V1.wav"
    if not orig_wav.exists():
        orig_wav = repo_root / ep_rel / "input/audio/SAN_EP001_NARRATION_V1.wav"

    tmp_48k = Path("/data/user/0/ai.antigem/files/usr/tmp/narration_48k_mono.wav")
    narration = read_wav_resampled_48k_mono(orig_wav, tmp_48k)

    # Distinct, non-repetitive CC0 asset mapping per shot action
    cue_plan = {
        "SH01": [{"cue_id": "SFX_SH01_MACRO_BOWED_ENTRY", "asset_id": "SV_SFX_BOWED_TENSION", "offset_frames": 0, "duration_s": 2.1, "gain": 0.22, "purpose": "Macro dolly-in molecular wonder swell"}],
        "SH02": [{"cue_id": "SFX_SH02_REACTANT_FIELD", "asset_id": "SV_SFX_ALIEN_HUM", "offset_frames": 12, "duration_s": 2.4, "gain": 0.16, "purpose": "Reactant encounter & contour deformation"}],
        "SH03": [{"cue_id": "SFX_SH03_1960S_INSTRUMENT", "asset_id": "SV_SFX_VINTAGE_SHUTTER", "offset_frames": 6, "duration_s": 0.7, "gain": 0.22, "purpose": "1960s historical lab mechanical instrument click"}],
        "SH04": [{"cue_id": "SFX_SH04_MATCH_CUT_LAB", "asset_id": "SV_SFX_ELECTRO_LAB", "offset_frames": 4, "duration_s": 1.8, "gain": 0.14, "purpose": "Era match-cut older instruments to present"}],
        "SH05": [{"cue_id": "SFX_SH05_MODERN_CONSOLE", "asset_id": "SV_SFX_MACHINE_POWER", "offset_frames": 8, "duration_s": 1.6, "gain": 0.15, "purpose": "Modern lab console data focus"}],
        "SH06": [{"cue_id": "SFX_SH06_AMBER_VIAL_GLASS", "asset_id": "SV_SFX_GLASS_CLINK_DEEP", "offset_frames": 14, "duration_s": 1.5, "gain": 0.20, "purpose": "Sealed amber crystal vial glass resonance"}],
        "SH07": [],  # Clean vocal priority for Sania presenter intro
        "SH08": [{"cue_id": "SFX_SH08_HOLO_PLATFORM_ON", "asset_id": "SV_SFX_HOVER_ENGINE", "offset_frames": 18, "duration_s": 2.2, "gain": 0.16, "purpose": "Holographic platform R-B-B≡O hover activation"}],
        "SH09": [{"cue_id": "SFX_SH09_ATOM_SPACE_SHIFT", "asset_id": "SV_SFX_ALIEN_HUM", "offset_frames": 0, "duration_s": 2.2, "gain": 0.14, "purpose": "Microscopic B & O atomic space entry"}],
        "SH10": [{"cue_id": "SFX_SH10_BORATE_CRYSTAL", "asset_id": "SV_SFX_CRYSTAL_RESONANCE", "offset_frames": 10, "duration_s": 2.3, "gain": 0.14, "purpose": "Borate structural network harmonic glide"}],
        "SH11": [{"cue_id": "SFX_SH11_TRIPLE_BOND_LOCK", "asset_id": "SV_SFX_RISER_HIT", "offset_frames": 4, "duration_s": 2.5, "gain": 0.24, "purpose": "Cinematic riser-to-lock for B≡O triple bond"}],
        "SH12": [{"cue_id": "SFX_SH12_OXOBORANE_SUB_LOCK", "asset_id": "SV_SFX_CINEMATIC_IMPACT", "offset_frames": 2, "duration_s": 2.0, "gain": 0.22, "purpose": "Oxoborane core reveal sub-impact"}],
        "SH13": [],  # Clean vocal priority for rhetorical instability cutaway
        "SH14": [{"cue_id": "SFX_SH14_POLARITY_FIELD", "asset_id": "SV_SFX_HOVER_ENGINE", "offset_frames": 10, "duration_s": 2.4, "gain": 0.15, "purpose": "Uneven electron-density polarity field"}],
        "SH15": [{"cue_id": "SFX_SH15_FREEZE_POWER_SHIFT", "asset_id": "SV_SFX_MACHINE_POWER", "offset_frames": 18, "duration_s": 2.1, "gain": 0.16, "purpose": "Approach tension & reactivity freeze"}],
        "SH16": [{"cue_id": "SFX_SH16_PANEL_SWITCH", "asset_id": "SV_SFX_AMP_SWITCH", "offset_frames": 14, "duration_s": 0.35, "gain": 0.22, "purpose": "Dual Würzburg / Tezpur holographic panel snap"}],
        "SH17": [{"cue_id": "SFX_SH17_SYNTHESIS_EXPERIMENT", "asset_id": "SV_SFX_ELECTRO_LAB", "offset_frames": 40, "duration_s": 2.0, "gain": 0.15, "purpose": "Schematic reactant-to-product synthesis dissolve"}],
        "SH18": [{"cue_id": "SFX_SH18_BORYLENYL_SWELL", "asset_id": "SV_SFX_BOWED_TENSION", "offset_frames": 12, "duration_s": 2.4, "gain": 0.16, "purpose": "Electron-rich borylenyl donor stabilization"}],
        "SH19": [{"cue_id": "SFX_SH19_POLARITY_COMPARE", "asset_id": "SV_SFX_ALIEN_HUM", "offset_frames": 6, "duration_s": 2.5, "gain": 0.16, "purpose": "Split-screen polarity stabilization resolve"}],
        "SH20": [],  # Clean excited reaction cut
        "SH21": [{"cue_id": "SFX_SH21_TRIO_CRYSTAL", "asset_id": "SV_SFX_CRYSTAL_RESONANCE", "offset_frames": 6, "duration_s": 2.2, "gain": 0.16, "purpose": "1a / 1b / 1c crystalline trio harmonic"}],
        "SH22": [{"cue_id": "SFX_SH22_LATTICE_IMPACT", "asset_id": "SV_SFX_CINEMATIC_IMPACT", "offset_frames": 20, "duration_s": 2.2, "gain": 0.20, "purpose": "Macro push into crystalline lattice"}],
        "SH23": [{"cue_id": "SFX_SH23_RESEARCH_SWITCH", "asset_id": "SV_SFX_AMP_SWITCH", "offset_frames": 16, "duration_s": 0.35, "gain": 0.20, "purpose": "Future research holographic display activation"}],
        "SH24": [{"cue_id": "SFX_SH24_MOLECULAR_WONDER", "asset_id": "SV_SFX_BOWED_TENSION", "offset_frames": 0, "duration_s": 2.9, "gain": 0.20, "purpose": "Atmospheric luminous molecular world swell"}],
        "SH25": [],  # Clean vocal priority for Sania farewell outro
    }

    sfx_l = [0.0] * total_samples
    sfx_r = [0.0] * total_samples
    loaded_clips: dict[str, tuple[list[float], list[float]]] = {}
    cue_sheet_rows = []

    for shot in shots:
        sid = shot["shot_id"]
        cues = cue_plan.get(sid, [])
        shot_cues = []
        for cue in cues:
            aid = cue["asset_id"]
            if aid not in loaded_clips:
                loaded_clips[aid] = read_stereo_wav(wav_dir / f"{aid}.wav")
            clip_l, clip_r = loaded_clips[aid]
            start_frame = shot["start_frame"] + cue["offset_frames"]
            start_s = start_frame / 30.0
            start_sample = int(round(start_s * SR))
            max_samples = int(round(cue["duration_s"] * SR))
            add_stereo_clip(sfx_l, sfx_r, start_sample, clip_l, clip_r, gain=cue["gain"], max_samples=max_samples)
            shot_cues.append(
                {
                    "cue_id": cue["cue_id"],
                    "library_asset_id": aid,
                    "license": "CC0 1.0",
                    "start_frame": start_frame,
                    "start_s": round(start_s, 4),
                    "duration_s": cue["duration_s"],
                    "sample_offset": start_sample,
                    "gain": cue["gain"],
                    "purpose": cue["purpose"],
                }
            )
        cue_sheet_rows.append(
            {
                "shot_id": sid,
                "engine": shot["engine"],
                "start_frame": shot["start_frame"],
                "end_frame_exclusive": shot["end_frame_exclusive"],
                "cues": shot_cues,
            }
        )

    amb_l, amb_r = build_ambience_stem(shots, total_samples, wav_dir)
    duck_env = compute_ducking_envelope(narration, total_samples)

    nar_l = [narration[i] if i < len(narration) else 0.0 for i in range(total_samples)]
    nar_r = list(nar_l)

    ducked_bed_l = [amb_l[i] * duck_env[i] + sfx_l[i] * (0.42 + 0.58 * duck_env[i]) for i in range(total_samples)]
    ducked_bed_r = [amb_r[i] * duck_env[i] + sfx_r[i] * (0.42 + 0.58 * duck_env[i]) for i in range(total_samples)]

    full_mix_l = [max(-0.98, min(0.98, nar_l[i] + ducked_bed_l[i])) for i in range(total_samples)]
    full_mix_r = [max(-0.98, min(0.98, nar_r[i] + ducked_bed_r[i])) for i in range(total_samples)]

    for base in (repo_root, media_root):
        if not base.exists():
            continue
        audio_dir = base / ep_rel / "input/audio/stems"
        timeline_dir = base / ep_rel / "timeline"
        audio_dir.mkdir(parents=True, exist_ok=True)
        timeline_dir.mkdir(parents=True, exist_ok=True)
        write_stereo_wav(audio_dir / "SAN_EP001_AMBIENCE_STEM_48K.wav", amb_l, amb_r)
        write_stereo_wav(audio_dir / "SAN_EP001_SFX_STEM_48K.wav", sfx_l, sfx_r)
        write_stereo_wav(audio_dir / "SAN_EP001_FULL_MIX_PREVIEW_48K.wav", full_mix_l, full_mix_r)

        cue_doc = {
            "episode": "SANIA_EP001_THE_IMPOSSIBLE_MOLECULE",
            "sfx_library_source": "assets/audio/SFX_LIBRARY_MANIFEST.json (14 CC0 1.0 assets)",
            "dastaan_assets_reused": False,
            "sample_rate_hz": SR,
            "channels": 2,
            "fps": 30,
            "total_frames": total_frames,
            "duration_sec": round(total_samples / SR, 6),
            "original_narration_sha256": hashlib.sha256(orig_wav.read_bytes()).hexdigest(),
            "original_narration_modified": False,
            "total_cues": sum(len(r["cues"]) for r in cue_sheet_rows),
            "shots": cue_sheet_rows,
        }
        (timeline_dir / "SAN_EP001_SFX_CUE_SHEET_V2_LIBRARY.json").write_text(
            json.dumps(cue_doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )

    print("Built v2 library-driven 48 kHz mix with CC0 SFX & Ambience.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
