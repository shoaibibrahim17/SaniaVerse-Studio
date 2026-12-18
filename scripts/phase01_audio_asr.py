#!/usr/bin/env python3
"""Phase 01: Non-destructive audio verification, technical QA, and Groq Whisper large-v3 ASR."""

from __future__ import annotations

import array
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
import uuid
import wave
from datetime import datetime, timezone
from pathlib import Path


def load_groq_api_key() -> str:
    key = os.environ.get("GROQ_API_KEY", "").strip()
    if key:
        return key
    candidates = [
        Path.home() / ".env",
        Path.home() / "projects" / "dastaan-motion" / ".env",
    ]
    for env_file in candidates:
        if not env_file.exists():
            continue
        for line in env_file.read_text(encoding="utf-8", errors="ignore").splitlines():
            s = line.strip()
            if s.startswith("GROQ_API_KEY="):
                val = s.split("=", 1)[1].strip().strip("\"'")
                if val:
                    return val
    raise RuntimeError("GROQ_API_KEY is not available in environment or .env")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def run_ffmpeg_filter(wav_path: Path, filter_expr: str) -> str:
    proc = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-nostats",
            "-i",
            str(wav_path),
            "-af",
            filter_expr,
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg filter {filter_expr} failed: {proc.stderr}")
    return proc.stderr


def analyze_pcm_samples(wav_path: Path) -> dict:
    with wave.open(str(wav_path), "rb") as wf:
        n_channels = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        framerate = wf.getframerate()
        n_frames = wf.getnframes()
        raw = wf.readframes(n_frames)

    if sampwidth != 2 or n_channels != 1:
        raise ValueError(f"Unexpected WAV format: ch={n_channels}, sampwidth={sampwidth}")

    samples = array.array("h")
    samples.frombytes(raw)
    if sys.byteorder != "little":
        samples.byteswap()

    sum_sq = 0.0
    sum_val = 0
    max_abs = 0
    clipped_pos = 0
    clipped_neg = 0
    max_step = 0
    max_step_idx = 0
    prev = samples[0] if samples else 0

    # Check 10ms frames for leading/trailing silence and discontinuities
    frame_len = int(framerate * 0.01)  # 240 samples = 10 ms
    frame_rms_db = []
    for start in range(0, len(samples), frame_len):
        chunk = samples[start : start + frame_len]
        if not chunk:
            continue
        csq = sum(x * x for x in chunk) / len(chunk)
        rms_norm = math.sqrt(csq) / 32768.0
        db = 20.0 * math.log10(rms_norm) if rms_norm > 0 else -120.0
        frame_rms_db.append((start / framerate, (start + len(chunk)) / framerate, db))

    for i, s in enumerate(samples):
        a = abs(s)
        if a > max_abs:
            max_abs = a
        if s >= 32767:
            clipped_pos += 1
        elif s <= -32768:
            clipped_neg += 1
        sum_val += s
        sum_sq += s * s
        if i > 0:
            step = abs(s - prev)
            if step > max_step:
                max_step = step
                max_step_idx = i
        prev = s

    n = len(samples)
    rms_norm = math.sqrt(sum_sq / n) / 32768.0
    peak_norm = max_abs / 32768.0
    rms_dbfs = 20.0 * math.log10(rms_norm) if rms_norm > 0 else -120.0
    peak_dbfs = 20.0 * math.log10(peak_norm) if peak_norm > 0 else -120.0
    crest_factor_db = peak_dbfs - rms_dbfs
    dc_offset = (sum_val / n) / 32768.0

    # Leading & trailing silence at -50 dBFS threshold (10ms resolution)
    silence_thresh_db = -50.0
    leading_silence_s = 0.0
    for st, en, db in frame_rms_db:
        if db > silence_thresh_db:
            leading_silence_s = st
            break
    trailing_silence_s = 0.0
    for st, en, db in reversed(frame_rms_db):
        if db > silence_thresh_db:
            trailing_silence_s = (n / framerate) - en
            break

    # Detect potential click/discontinuity spikes in quiet windows (<-45 dBFS local RMS)
    quiet_spikes = []
    for idx in range(len(frame_rms_db)):
        st, en, db = frame_rms_db[idx]
        if db < -45.0:
            s_i = int(st * framerate)
            e_i = min(n, int(en * framerate))
            local_max = max(abs(x) for x in samples[s_i:e_i]) if e_i > s_i else 0
            if local_max > 1500:  # > -26.8 dBFS spike inside quiet frame
                quiet_spikes.append({"time_s": round(st, 3), "max_amp": local_max})

    return {
        "channels": n_channels,
        "sample_rate_hz": framerate,
        "bits_per_sample": sampwidth * 8,
        "sample_count": n,
        "duration_sec": n / framerate,
        "rms_dbfs": round(rms_dbfs, 3),
        "sample_peak_dbfs": round(peak_dbfs, 3),
        "crest_factor_db": round(crest_factor_db, 3),
        "dc_offset_norm": round(dc_offset, 7),
        "clipped_samples_pos_32767": clipped_pos,
        "clipped_samples_neg_32768": clipped_neg,
        "total_clipped_samples": clipped_pos + clipped_neg,
        "max_sample_step": max_step,
        "max_sample_step_time_s": round(max_step_idx / framerate, 4),
        "leading_silence_under_m50dbfs_sec": round(leading_silence_s, 3),
        "trailing_silence_under_m50dbfs_sec": round(trailing_silence_s, 3),
        "quiet_window_spikes": quiet_spikes,
    }


def parse_ebur128(stderr_text: str) -> dict:
    # Summary block appears at end of ffmpeg ebur128 output
    summary_idx = stderr_text.rfind("Summary:")
    block = stderr_text[summary_idx:] if summary_idx != -1 else stderr_text
    integrated = re.search(r"I:\s+([-\d.]+)\s+LUFS", block)
    threshold = re.search(r"Threshold:\s+([-\d.]+)\s+LUFS", block)
    lra = re.search(r"LRA:\s+([-\d.]+)\s+LU", block)
    lra_low = re.search(r"LRA low:\s+([-\d.]+)\s+LUFS", block)
    lra_high = re.search(r"LRA high:\s+([-\d.]+)\s+LUFS", block)
    true_peak = re.search(r"Peak:\s+([-\d.]+)\s+dBFS", block)
    return {
        "integrated_loudness_lufs": float(integrated.group(1)) if integrated else None,
        "loudness_threshold_lufs": float(threshold.group(1)) if threshold else None,
        "loudness_range_lu": float(lra.group(1)) if lra else None,
        "lra_low_lufs": float(lra_low.group(1)) if lra_low else None,
        "lra_high_lufs": float(lra_high.group(1)) if lra_high else None,
        "true_peak_dbtp": float(true_peak.group(1)) if true_peak else None,
    }


def parse_silencedetect(stderr_text: str) -> list[dict]:
    pauses = []
    cur_start = None
    for line in stderr_text.splitlines():
        m_start = re.search(r"silence_start:\s+([-\d.]+)", line)
        if m_start:
            cur_start = float(m_start.group(1))
            continue
        m_end = re.search(r"silence_end:\s+([-\d.]+)\s*\|\s*silence_duration:\s+([-\d.]+)", line)
        if m_end:
            end = float(m_end.group(1))
            dur = float(m_end.group(2))
            pauses.append(
                {
                    "start_s": round(cur_start if cur_start is not None else max(0.0, end - dur), 4),
                    "end_s": round(end, 4),
                    "duration_s": round(dur, 4),
                }
            )
            cur_start = None
    if cur_start is not None:
        pauses.append({"start_s": round(cur_start, 4), "end_s": None, "duration_s": None})
    return pauses


def call_groq_whisper(wav_path: Path, api_key: str) -> dict:
    boundary = f"----SaniaVerseBoundary{uuid.uuid4().hex}"
    fields = [
        ("model", "whisper-large-v3"),
        ("language", "hi"),
        ("response_format", "verbose_json"),
        ("timestamp_granularities[]", "segment"),
        ("timestamp_granularities[]", "word"),
        ("temperature", "0"),
    ]

    parts: list[bytes] = []
    for name, val in fields:
        parts.append(
            (
                f"--{boundary}\r\n"
                f'Content-Disposition: form-data; name="{name}"\r\n\r\n'
                f"{val}\r\n"
            ).encode("utf-8")
        )

    file_bytes = wav_path.read_bytes()
    parts.append(
        (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="file"; filename="{wav_path.name}"\r\n'
            f"Content-Type: audio/wav\r\n\r\n"
        ).encode("utf-8")
        + file_bytes
        + b"\r\n"
    )
    parts.append(f"--{boundary}--\r\n".encode("utf-8"))
    body = b"".join(parts)

    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        data=body,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "User-Agent": "SaniaVerseStudio-Phase01/1.0",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            raw_json = resp.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Groq API HTTP {exc.code}: {err_body}") from exc

    return json.loads(raw_json)


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    media_root = Path(
        os.environ.get("SANIAVERSE_MEDIA_ROOT", "/storage/emulated/0/SaniaVerseStudio")
    )
    ep_rel = Path("projects/EP001_THE_IMPOSSIBLE_MOLECULE")
    wav_path = media_root / ep_rel / "input/audio/SAN_EP001_NARRATION_V1.wav"
    if not wav_path.exists():
        raise FileNotFoundError(f"Missing narration WAV: {wav_path}")

    manifest_path = repo_root / "assets/asset-manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    expected_sha = next(
        a["sha256"] for a in manifest["assets"] if a["id"] == "SAN_EP001_NARRATION_V1"
    )
    actual_sha = sha256_file(wav_path)
    if actual_sha != expected_sha:
        raise RuntimeError(
            f"SHA-256 mismatch! expected={expected_sha} actual={actual_sha}"
        )

    pcm_metrics = analyze_pcm_samples(wav_path)
    ebur_stderr = run_ffmpeg_filter(wav_path, "ebur128=peak=true")
    ebur_metrics = parse_ebur128(ebur_stderr)

    sil_m45_stderr = run_ffmpeg_filter(wav_path, "silencedetect=noise=-45dB:d=0.12")
    sil_m40_stderr = run_ffmpeg_filter(wav_path, "silencedetect=noise=-40dB:d=0.15")
    pauses_m45 = parse_silencedetect(sil_m45_stderr)
    pauses_m40 = parse_silencedetect(sil_m40_stderr)

    # Fix trailing silence end_s if open-ended
    dur_s = pcm_metrics["duration_sec"]
    for plist in (pauses_m45, pauses_m40):
        for p in plist:
            if p["end_s"] is None:
                p["end_s"] = round(dur_s, 4)
                p["duration_s"] = round(dur_s - p["start_s"], 4)

    metadata = {
        "episode": "SANIA_EP001_THE_IMPOSSIBLE_MOLECULE",
        "source_file": "SAN_EP001_NARRATION_V1.wav",
        "source_path_media": str(wav_path),
        "verified_at_utc": datetime.now(timezone.utc).isoformat(),
        "sha256": actual_sha,
        "sha256_matches_phase00_manifest": True,
        "original_file_modified": False,
        "expected_specs": {
            "duration_sec": 93.25,
            "sample_rate_hz": 24000,
            "channels": 1,
            "format": "pcm_s16le",
        },
        "measured_pcm": pcm_metrics,
        "measured_ebur128": ebur_metrics,
        "silences_minus45dB_min120ms": pauses_m45,
        "silences_minus40dB_min150ms": pauses_m40,
    }

    api_key = load_groq_api_key()
    asr_raw = call_groq_whisper(wav_path, api_key)

    for base in (repo_root, media_root):
        asr_dir = base / ep_rel / "asr"
        qa_dir = base / ep_rel / "qa"
        asr_dir.mkdir(parents=True, exist_ok=True)
        qa_dir.mkdir(parents=True, exist_ok=True)

        (asr_dir / "SAN_EP001_ASR_RAW.json").write_text(
            json.dumps(asr_raw, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )
        (qa_dir / "SAN_EP001_AUDIO_METADATA.json").write_text(
            json.dumps(metadata, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )

    print("SHA-256 verified:", actual_sha)
    print("Duration:", pcm_metrics["duration_sec"], "Samples:", pcm_metrics["sample_count"])
    print("LUFS:", ebur_metrics["integrated_loudness_lufs"], "True peak:", ebur_metrics["true_peak_dbtp"])
    print("ASR segments:", len(asr_raw.get("segments", [])), "ASR words:", len(asr_raw.get("words", [])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
