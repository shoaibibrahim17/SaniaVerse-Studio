#!/usr/bin/env python3
"""
Reusable Procedural Sound Design Engine for SaniaVerse Studio.
Generates 48 kHz stereo ambience & SFX stems using sample-exact offset placement,
computes narration-aware dynamic ducking without modifying original narration WAV,
and outputs shot-wise cue sheets + pilot audio mixes for SH11 and SH19.
"""

from __future__ import annotations

import array
import hashlib
import json
import math
import os
import random
import subprocess
import sys
import wave
from pathlib import Path

SR = 48000


def clamp_i16(x: float) -> int:
    v = int(round(x * 32767.0))
    return max(-32768, min(32767, v))


def write_stereo_wav(path: Path, left: list[float], right: list[float]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    interleaved = array.array("h")
    for l_val, r_val in zip(left, right):
        interleaved.append(clamp_i16(l_val))
        interleaved.append(clamp_i16(r_val))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())


def read_wav_resampled_48k_mono(src_wav: Path, tmp_48k: Path) -> list[float]:
    """Decode & resample source narration non-destructively to 48 kHz mono float list."""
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
) -> None:
    n = len(buf_l)
    for i, (lv, rv) in enumerate(zip(clip_l, clip_r)):
        idx = start_sample + i
        if 0 <= idx < n:
            buf_l[idx] += lv * gain
            buf_r[idx] += rv * gain


def synth_filtered_noise(
    dur_s: float,
    seed: int,
    low_hz: float,
    high_hz: float,
    pan: float = 0.0,
) -> tuple[list[float], list[float]]:
    rng = random.Random(seed)
    n = int(round(dur_s * SR))
    # Simple one-pole bandpass approximation (cascaded HPF + LPF)
    rc_hp = 1.0 / (2.0 * math.pi * max(20.0, low_hz))
    dt = 1.0 / SR
    alpha_hp = rc_hp / (rc_hp + dt)
    rc_lp = 1.0 / (2.0 * math.pi * max(low_hz + 20.0, high_hz))
    alpha_lp = dt / (rc_lp + dt)

    hp_prev_in = 0.0
    hp_prev_out = 0.0
    lp_prev = 0.0
    raw = []
    for _ in range(n):
        w = rng.uniform(-1.0, 1.0)
        hp_out = alpha_hp * (hp_prev_out + w - hp_prev_in)
        hp_prev_in = w
        hp_prev_out = hp_out
        lp_out = lp_prev + alpha_lp * (hp_out - lp_prev)
        lp_prev = lp_out
        raw.append(lp_out)

    peak = max((abs(x) for x in raw), default=1.0) or 1.0
    lg = math.sqrt(0.5 * (1.0 - max(-1.0, min(1.0, pan))))
    rg = math.sqrt(0.5 * (1.0 + max(-1.0, min(1.0, pan))))
    return [x / peak * lg for x in raw], [x / peak * rg for x in raw]


def synth_cue(cue_type: str, dur_s: float, seed: int, pan: float = 0.0) -> tuple[list[float], list[float]]:
    n = max(1, int(round(dur_s * SR)))
    lg = math.sqrt(0.5 * (1.0 - pan))
    rg = math.sqrt(0.5 * (1.0 + pan))
    l_out = [0.0] * n
    r_out = [0.0] * n

    if cue_type == "macro_swell":
        nl, nr = synth_filtered_noise(dur_s, seed, 110.0, 780.0, pan)
        for i in range(n):
            t = i / n
            env = math.sin(math.pi * t) ** 1.6
            sub = math.sin(2.0 * math.pi * (58.0 + 24.0 * t) * (i / SR)) * 0.25 * env
            l_out[i] = nl[i] * env * 0.55 + sub * lg
            r_out[i] = nr[i] * env * 0.55 + sub * rg

    elif cue_type == "polarity_pulse":
        nl, nr = synth_filtered_noise(dur_s, seed, 240.0, 1400.0, pan)
        for i in range(n):
            ts = i / SR
            t = i / n
            env = math.sin(math.pi * t) ** 1.3
            freq = 165.0 + 75.0 * math.sin(math.pi * t)
            mod = 0.5 + 0.5 * math.sin(2.0 * math.pi * 6.5 * ts)
            tone = math.sin(2.0 * math.pi * freq * ts) * 0.45 + math.sin(2.0 * math.pi * freq * 2.01 * ts) * 0.2
            l_out[i] = (tone * (0.4 + 0.6 * mod) + nl[i] * 0.35) * env * lg
            r_out[i] = (tone * (0.4 + 0.6 * mod) + nr[i] * 0.35) * env * rg

    elif cue_type == "lab_click":
        nl, nr = synth_filtered_noise(dur_s, seed, 900.0, 4800.0, pan)
        for i in range(n):
            ts = i / SR
            env = math.exp(-ts * 38.0)
            click = math.sin(2.0 * math.pi * 1350.0 * ts) * math.exp(-ts * 55.0) * 0.55
            l_out[i] = (nl[i] * 0.45 + click) * env * lg
            r_out[i] = (nr[i] * 0.45 + click) * env * rg

    elif cue_type == "glass_chime":
        for i in range(n):
            ts = i / SR
            attack = min(1.0, ts / 0.015)
            decay = math.exp(-ts * 3.8)
            s = (
                math.sin(2.0 * math.pi * 1046.5 * ts) * 0.5
                + math.sin(2.0 * math.pi * 1568.0 * ts) * 0.3
                + math.sin(2.0 * math.pi * 2637.0 * ts) * 0.15
            )
            l_out[i] = s * attack * decay * lg
            r_out[i] = s * attack * decay * rg

    elif cue_type == "holo_activate":
        nl, nr = synth_filtered_noise(dur_s, seed, 1200.0, 5200.0, pan)
        for i in range(n):
            ts = i / SR
            t = i / n
            attack = min(1.0, ts / 0.025)
            decay = math.exp(-ts * 4.2) * (1.0 - 0.35 * t)
            f = 520.0 + 340.0 * (1.0 - math.exp(-ts * 9.0))
            fm = math.sin(2.0 * math.pi * (f * 1.5) * ts) * 0.6 * math.exp(-ts * 6.0)
            carrier = math.sin(2.0 * math.pi * f * ts + fm) * 0.55
            shimmer = math.sin(2.0 * math.pi * 1320.0 * ts) * 0.25 * math.exp(-ts * 3.2)
            l_out[i] = (carrier + shimmer + nl[i] * 0.18 * math.exp(-ts * 5.0)) * attack * decay * lg
            r_out[i] = (carrier + shimmer + nr[i] * 0.18 * math.exp(-ts * 5.0)) * attack * decay * rg

    elif cue_type == "triple_bond_resolve":
        # Three staggered ascending crystalline bond-order lock resonances + subtle air bed
        nl, nr = synth_filtered_noise(dur_s, seed, 320.0, 2400.0, 0.0)
        onsets = [0.08, 0.54, 1.00]
        freqs = [440.0, 554.37, 659.25]  # A4 -> C#5 -> E5 pure harmonic fifth/triad resonance
        pans = [-0.28, 0.0, 0.28]
        for i in range(n):
            ts = i / SR
            t = i / n
            bed_env = math.sin(math.pi * t) ** 1.4
            val_l = nl[i] * bed_env * 0.22
            val_r = nr[i] * bed_env * 0.22
            for on, freq, p_pan in zip(onsets, freqs, pans):
                if ts >= on:
                    lt = ts - on
                    atk = min(1.0, lt / 0.014)
                    dec = math.exp(-lt * 3.6)
                    lock_click = math.sin(2.0 * math.pi * (freq * 2.5) * lt) * math.exp(-lt * 42.0) * 0.25
                    tone = (
                        math.sin(2.0 * math.pi * freq * lt) * 0.5
                        + math.sin(2.0 * math.pi * (freq * 2.0) * lt) * 0.2
                        + lock_click
                    ) * atk * dec
                    pl = math.sqrt(0.5 * (1.0 - p_pan))
                    pr = math.sqrt(0.5 * (1.0 + p_pan))
                    val_l += tone * pl
                    val_r += tone * pr
            l_out[i] = val_l
            r_out[i] = val_r

    elif cue_type == "polarity_compare_shift":
        # Split calibration ping + settling harmonic glide showing reduced reactivity
        nl, nr = synth_filtered_noise(dur_s, seed, 280.0, 1800.0, 0.0)
        for i in range(n):
            ts = i / SR
            t = i / n
            env = min(1.0, ts / 0.04) * math.exp(-max(0.0, ts - 0.15) * 1.4)
            # High-tension interval smoothly resolves to calm octave/fifth
            f1 = 392.0 - 62.0 * min(1.0, ts / 1.4)
            f2 = 588.0 - 93.0 * min(1.0, ts / 1.4)
            tone = (math.sin(2.0 * math.pi * f1 * ts) * 0.42 + math.sin(2.0 * math.pi * f2 * ts) * 0.28)
            split_ping = math.sin(2.0 * math.pi * 1180.0 * ts) * math.exp(-ts * 18.0) * 0.35
            l_out[i] = (tone + split_ping + nl[i] * 0.22) * env * lg
            r_out[i] = (tone + split_ping + nr[i] * 0.22) * env * rg

    elif cue_type == "crystal_shimmer":
        for i in range(n):
            ts = i / SR
            t = i / n
            env = math.sin(math.pi * t) ** 1.1
            s = (
                math.sin(2.0 * math.pi * 1318.5 * ts) * 0.38
                + math.sin(2.0 * math.pi * 1760.0 * ts) * 0.3
                + math.sin(2.0 * math.pi * 2093.0 * ts) * 0.22
            )
            l_out[i] = s * env * lg
            r_out[i] = s * env * rg

    elif cue_type == "sub_impact_soft":
        nl, nr = synth_filtered_noise(dur_s, seed, 60.0, 420.0, pan)
        for i in range(n):
            ts = i / SR
            atk = min(1.0, ts / 0.018)
            dec = math.exp(-ts * 4.5)
            sub = math.sin(2.0 * math.pi * (82.0 * math.exp(-ts * 2.2) + 42.0) * ts) * 0.72
            l_out[i] = (sub + nl[i] * 0.35) * atk * dec * lg
            r_out[i] = (sub + nr[i] * 0.35) * atk * dec * rg

    else:  # warm_resolve / air_transition
        nl, nr = synth_filtered_noise(dur_s, seed, 220.0, 1400.0, pan)
        for i in range(n):
            t = i / n
            env = math.sin(math.pi * t) ** 1.5
            l_out[i] = nl[i] * env * 0.5
            r_out[i] = nr[i] * env * 0.5

    return l_out, r_out


def build_ambience_stem(shots: list[dict], total_samples: int) -> tuple[list[float], list[float]]:
    """Continuous stereo room/macro ambience bed crossfaded cleanly per shot engine."""
    lab_l, lab_r = synth_filtered_noise(total_samples / SR + 0.5, 48001, 70.0, 420.0, 0.0)
    macro_l, macro_r = synth_filtered_noise(total_samples / SR + 0.5, 48002, 48.0, 260.0, 0.0)

    amb_l = [0.0] * total_samples
    amb_r = [0.0] * total_samples
    fade_samples = int(0.35 * SR)

    for shot in shots:
        s0 = int(round((shot["start_frame"] / 30.0) * SR))
        s1 = min(total_samples, int(round((shot["end_frame_exclusive"] / 30.0) * SR)))
        is_macro = shot["engine"] == "THREE" or shot["shot_id"] in {"SH24"}
        src_l = macro_l if is_macro else lab_l
        src_r = macro_r if is_macro else lab_r
        base_gain = 0.045 if is_macro else 0.028

        for idx in range(s0, s1):
            w = 1.0
            if idx - s0 < fade_samples:
                w = (idx - s0) / fade_samples
            elif s1 - idx < fade_samples:
                w = (s1 - idx) / fade_samples
            # Subtle sub-harmonic warmth for microscopic shots
            sub = math.sin(2.0 * math.pi * 62.0 * (idx / SR)) * 0.012 if is_macro else 0.0
            amb_l[idx] += (src_l[idx] * base_gain + sub) * w
            amb_r[idx] += (src_r[idx] * base_gain + sub) * w

    return amb_l, amb_r


def compute_ducking_envelope(narration: list[float], total_samples: int) -> list[float]:
    """Compute smooth narration-aware ducking gain curve (0.28 under voice, 0.95 in pauses)."""
    env = [0.95] * total_samples
    win = int(0.03 * SR)  # 30ms RMS window
    attack_coef = 1.0 - math.exp(-1.0 / (0.04 * SR))
    release_coef = 1.0 - math.exp(-1.0 / (0.28 * SR))

    cur_gain = 0.95
    # Precompute 10ms blocks for fast smooth envelope
    hop = 480  # 10ms
    block_targets = []
    for start in range(0, total_samples, hop):
        end = min(len(narration), start + win)
        if start >= len(narration):
            rms = 0.0
        else:
            chunk = narration[start:end]
            rms = math.sqrt(sum(x * x for x in chunk) / max(1, len(chunk)))
        # Speech active above -38 dBFS (~0.0125)
        target = 0.30 if rms > 0.012 else 0.95
        block_targets.append(target)

    for b_idx, target in enumerate(block_targets):
        s0 = b_idx * hop
        s1 = min(total_samples, s0 + hop)
        coef = attack_coef if target < cur_gain else release_coef
        for i in range(s0, s1):
            cur_gain += (target - cur_gain) * coef
            env[i] = cur_gain
    return env


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    media_root = Path(os.environ.get("SANIAVERSE_MEDIA_ROOT", "/storage/emulated/0/SaniaVerseStudio"))
    ep_rel = Path("projects/EP001_THE_IMPOSSIBLE_MOLECULE")

    choreo_path = repo_root / ep_rel / "timeline/SAN_EP001_SHOT_CHOREOGRAPHY_V1.json"
    choreo = json.loads(choreo_path.read_text(encoding="utf-8"))
    shots = choreo["shots"]
    total_frames = choreo["duration_frames"]  # 2798
    total_samples = int(round((total_frames / 30.0) * SR))

    orig_wav = media_root / ep_rel / "input/audio/SAN_EP001_NARRATION_V1.wav"
    if not orig_wav.exists():
        raise FileNotFoundError(f"Original narration WAV missing: {orig_wav}")

    tmp_48k = Path(os.environ.get("TMPDIR", "/tmp")) / "san_ep001_narration_48k_tmp.wav"
    narration = read_wav_resampled_48k_mono(orig_wav, tmp_48k)
    if tmp_48k.exists():
        tmp_48k.unlink()

    # Authoritative 25-shot SFX cue definitions (frame-accurate, illustrative, non-repetitive)
    cue_plan = {
        "SH01": [{"cue_id": "SFX_SH01_MACRO_ENTRY", "type": "macro_swell", "offset_frames": 2, "duration_s": 1.65, "gain": 0.19, "pan": 0.0, "purpose": "Immediate macro dolly-in entry"}],
        "SH02": [{"cue_id": "SFX_SH02_POLARITY_ENCOUNTER", "type": "polarity_pulse", "offset_frames": 18, "duration_s": 2.1, "gain": 0.17, "pan": 0.12, "purpose": "Reactant encounter & contour deformation"}],
        "SH03": [{"cue_id": "SFX_SH03_VINTAGE_INSTRUMENT", "type": "lab_click", "offset_frames": 6, "duration_s": 0.28, "gain": 0.16, "pan": -0.18, "purpose": "1960s historical lab instrument accent"}],
        "SH04": [{"cue_id": "SFX_SH04_MATCH_CUT_SWISH", "type": "air_transition", "offset_frames": 4, "duration_s": 0.75, "gain": 0.15, "pan": 0.0, "purpose": "Era match-cut transition"}],
        "SH05": [{"cue_id": "SFX_SH05_MODERN_CONSOLE", "type": "lab_click", "offset_frames": 10, "duration_s": 0.24, "gain": 0.15, "pan": 0.15, "purpose": "Modern equipment tactile focus pull"}],
        "SH06": [{"cue_id": "SFX_SH06_AMBER_VIAL_CHIME", "type": "glass_chime", "offset_frames": 16, "duration_s": 1.4, "gain": 0.13, "pan": 0.0, "purpose": "Sealed amber crystal vial sweep"}],
        "SH07": [],  # Clean vocal priority for Sania's presenter introduction
        "SH08": [{"cue_id": "SFX_SH08_HOLO_PLATFORM_ON", "type": "holo_activate", "offset_frames": 22, "duration_s": 1.15, "gain": 0.16, "pan": 0.22, "purpose": "Holographic platform activation on gesture"}],
        "SH09": [{"cue_id": "SFX_SH09_ELEMENT_ORBIT", "type": "macro_swell", "offset_frames": 0, "duration_s": 1.35, "gain": 0.16, "pan": -0.1, "purpose": "Cut into microscopic B & O space"}],
        "SH10": [{"cue_id": "SFX_SH10_BORATE_NETWORK", "type": "crystal_shimmer", "offset_frames": 12, "duration_s": 1.8, "gain": 0.11, "pan": 0.0, "purpose": "Borate structural network glide"}],
        "SH11": [{"cue_id": "SFX_SH11_TRIPLE_BOND_RESOLVE", "type": "triple_bond_resolve", "offset_frames": 6, "duration_s": 2.25, "gain": 0.22, "pan": 0.0, "purpose": "Staggered 3-cylinder B≡O bond formation lock"}],
        "SH12": [{"cue_id": "SFX_SH12_OXOBORANE_SUB_LOCK", "type": "sub_impact_soft", "offset_frames": 2, "duration_s": 0.95, "gain": 0.17, "pan": 0.0, "purpose": "Oxoborane core reveal weight"}],
        "SH13": [],  # Clean silence & vocal delivery for rhetorical question
        "SH14": [{"cue_id": "SFX_SH14_UNEQUAL_POLARITY", "type": "polarity_pulse", "offset_frames": 12, "duration_s": 2.3, "gain": 0.17, "pan": -0.12, "purpose": "Uneven electron-density contour reveal"}],
        "SH15": [{"cue_id": "SFX_SH15_REACTANT_APPROACH", "type": "macro_swell", "offset_frames": 20, "duration_s": 2.0, "gain": 0.16, "pan": 0.15, "purpose": "Approach tension before reaction freeze"}],
        "SH16": [{"cue_id": "SFX_SH16_AFFILIATION_PANELS", "type": "holo_activate", "offset_frames": 14, "duration_s": 1.1, "gain": 0.14, "pan": -0.2, "purpose": "Dual Würzburg / Tezpur holographic panels"}],
        "SH17": [{"cue_id": "SFX_SH17_SYNTHESIS_DISSOLVE", "type": "air_transition", "offset_frames": 46, "duration_s": 1.25, "gain": 0.15, "pan": 0.0, "purpose": "Schematic reactant-to-product crossfade (frames 50-76)"}],
        "SH18": [{"cue_id": "SFX_SH18_BORYLENYL_HALO", "type": "glass_chime", "offset_frames": 16, "duration_s": 1.45, "gain": 0.14, "pan": -0.16, "purpose": "Electron-rich borylenyl donor halo"}],
        "SH19": [{"cue_id": "SFX_SH19_POLARITY_COMPARE", "type": "polarity_compare_shift", "offset_frames": 6, "duration_s": 2.65, "gain": 0.2, "pan": 0.0, "purpose": "Split-screen polarity stabilization resolve"}],
        "SH20": [{"cue_id": "SFX_SH20_REVEAL_BREATH_RISE", "type": "air_transition", "offset_frames": 45, "duration_s": 0.85, "gain": 0.12, "pan": 0.0, "purpose": "Subtle rising breath swell into discovery reveal"}],
        "SH21": [{"cue_id": "SFX_SH21_TRIO_PEDESTALS", "type": "crystal_shimmer", "offset_frames": 8, "duration_s": 1.9, "gain": 0.15, "pan": 0.0, "purpose": "1a / 1b / 1c variant trio reveal"}],
        "SH22": [{"cue_id": "SFX_SH22_CRYSTAL_LATTICE", "type": "sub_impact_soft", "offset_frames": 24, "duration_s": 1.1, "gain": 0.15, "pan": 0.0, "purpose": "Macro push into crystalline lattice"}],
        "SH23": [{"cue_id": "SFX_SH23_RESEARCH_DISPLAY", "type": "holo_activate", "offset_frames": 18, "duration_s": 1.05, "gain": 0.14, "pan": 0.18, "purpose": "Future research holographic display"}],
        "SH24": [{"cue_id": "SFX_SH24_MICRO_PORTAL_WONDER", "type": "macro_swell", "offset_frames": 0, "duration_s": 2.4, "gain": 0.17, "pan": 0.0, "purpose": "Transition into luminous molecular world"}],
        "SH25": [{"cue_id": "SFX_SH25_OUTRO_RESOLVE", "type": "warm_resolve", "offset_frames": 54, "duration_s": 1.8, "gain": 0.12, "pan": 0.0, "purpose": "Warm airy tail on farewell"}],
    }

    sfx_l = [0.0] * total_samples
    sfx_r = [0.0] * total_samples
    cue_sheet_rows = []

    for shot in shots:
        sid = shot["shot_id"]
        cues = cue_plan.get(sid, [])
        shot_cues = []
        for c_idx, cue in enumerate(cues):
            start_frame = shot["start_frame"] + cue["offset_frames"]
            start_s = start_frame / 30.0
            start_sample = int(round(start_s * SR))
            clip_l, clip_r = synth_cue(cue["type"], cue["duration_s"], seed=1000 + shot["start_frame"] + c_idx, pan=cue["pan"])
            add_stereo_clip(sfx_l, sfx_r, start_sample, clip_l, clip_r, gain=cue["gain"])
            shot_cues.append(
                {
                    "cue_id": cue["cue_id"],
                    "generator_type": cue["type"],
                    "start_frame": start_frame,
                    "start_s": round(start_s, 4),
                    "duration_s": cue["duration_s"],
                    "end_s": round(start_s + cue["duration_s"], 4),
                    "sample_offset": start_sample,
                    "gain": cue["gain"],
                    "pan": cue["pan"],
                    "purpose": cue["purpose"],
                }
            )
        cue_sheet_rows.append(
            {
                "shot_id": sid,
                "engine": shot["engine"],
                "start_frame": shot["start_frame"],
                "end_frame_exclusive": shot["end_frame_exclusive"],
                "ambience_bed": "microscopic_sub_air" if (shot["engine"] == "THREE" or sid == "SH24") else "clean_chemistry_lab",
                "cues": shot_cues,
                "rationale": "Voice priority — clean pause/delivery" if not shot_cues else shot_cues[0]["purpose"],
            }
        )

    amb_l, amb_r = build_ambience_stem(shots, total_samples)
    duck_env = compute_ducking_envelope(narration, total_samples)

    # Apply narration-aware ducking to ambience & SFX stems when producing premix/pilots
    nar_l = [narration[i] if i < len(narration) else 0.0 for i in range(total_samples)]
    nar_r = list(nar_l)

    ducked_bed_l = [amb_l[i] * duck_env[i] + sfx_l[i] * (0.45 + 0.55 * duck_env[i]) for i in range(total_samples)]
    ducked_bed_r = [amb_r[i] * duck_env[i] + sfx_r[i] * (0.45 + 0.55 * duck_env[i]) for i in range(total_samples)]

    full_mix_l = [max(-0.98, min(0.98, nar_l[i] + ducked_bed_l[i])) for i in range(total_samples)]
    full_mix_r = [max(-0.98, min(0.98, nar_r[i] + ducked_bed_r[i])) for i in range(total_samples)]

    # Save stems & pilot audio slices to both code repo and Android media root
    for base in (repo_root, media_root):
        audio_dir = base / ep_rel / "input/audio/stems"
        timeline_dir = base / ep_rel / "timeline"
        qa_dir = base / ep_rel / "qa"
        audio_dir.mkdir(parents=True, exist_ok=True)
        timeline_dir.mkdir(parents=True, exist_ok=True)
        qa_dir.mkdir(parents=True, exist_ok=True)

        write_stereo_wav(audio_dir / "SAN_EP001_AMBIENCE_STEM_48K.wav", amb_l, amb_r)
        write_stereo_wav(audio_dir / "SAN_EP001_SFX_STEM_48K.wav", sfx_l, sfx_r)
        write_stereo_wav(audio_dir / "SAN_EP001_FULL_MIX_PREVIEW_48K.wav", full_mix_l, full_mix_r)

        # Pilot audio slices for all 13 CGI shots + SH11/SH19 legacy names
        cgi_slices = [
            ("SH01", 0, 66),
            ("SH02", 66, 162),
            ("SH09", 759, 852),
            ("SH10", 852, 969),
            ("SH11", 969, 1053),
            ("SH12", 1053, 1182),
            ("SH14", 1269, 1407),
            ("SH15", 1407, 1545),
            ("SH17", 1692, 1800),
            ("SH18", 1800, 1902),
            ("SH19", 1902, 2007),
            ("SH21", 2088, 2160),
            ("SH22", 2160, 2292),
        ]
        for sid, sf, ef in cgi_slices:
            i0 = int(round((sf / 30.0) * SR))
            i1 = int(round((ef / 30.0) * SR))
            write_stereo_wav(
                audio_dir / f"SAN_EP001_{sid}_PILOT_AUDIO_48K.wav",
                full_mix_l[i0:i1],
                full_mix_r[i0:i1],
            )
            if sid in ("SH11", "SH19"):
                write_stereo_wav(
                    audio_dir / f"SAN_EP001_{sid}_SFX_AMB_ONLY_48K.wav",
                    ducked_bed_l[i0:i1],
                    ducked_bed_r[i0:i1],
                )

        cue_doc = {
            "episode": "SANIA_EP001_THE_IMPOSSIBLE_MOLECULE",
            "sample_rate_hz": SR,
            "channels": 2,
            "fps": 30,
            "total_frames": total_frames,
            "duration_sec": round(total_samples / SR, 6),
            "original_narration_sha256": hashlib.sha256(orig_wav.read_bytes()).hexdigest(),
            "original_narration_modified": False,
            "ducking_policy": "Dynamic narration envelope ducking (0.30x ambience / ~0.62x SFX during active speech; 0.95x in pauses)",
            "total_cues": sum(len(r["cues"]) for r in cue_sheet_rows),
            "shots": cue_sheet_rows,
        }
        (timeline_dir / "SAN_EP001_SFX_CUE_SHEET_V1.json").write_text(
            json.dumps(cue_doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )

    print("Generated 48kHz ambience, SFX, full mix, and SH11/SH19 pilot audio stems.")
    print("Total cues:", sum(len(r["cues"]) for r in cue_sheet_rows))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
