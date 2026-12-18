#!/usr/bin/env python3
"""Verify SaniaVerse Studio Phase 00 production assets and generate asset-manifest.json."""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

EXPECTED_ASSETS = [
    {
        "id": "SAN_R00",
        "category": "character",
        "relative_path": "assets/characters/sania/SAN_R00_MASTER_CHARACTER.png",
        "role": "Master character portrait reference",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R01",
        "category": "character",
        "relative_path": "assets/characters/sania/SAN_R01_NEUTRAL_PRESENTER.png",
        "role": "Neutral presenter pose",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R02",
        "category": "character",
        "relative_path": "assets/characters/sania/SAN_R02_FULL_BODY.png",
        "role": "Full-body character reference",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R03",
        "category": "character",
        "relative_path": "assets/characters/sania/SAN_R03_CHARACTER_TURNAROUND.png",
        "role": "Multi-angle character turnaround sheet",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R04",
        "category": "character",
        "relative_path": "assets/characters/sania/SAN_R04_FACIAL_EXPRESSIONS.png",
        "role": "Facial expressions reference sheet",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R05",
        "category": "character",
        "relative_path": "assets/characters/sania/SAN_R05_PRESENTER_GESTURES.png",
        "role": "Presenter hand and body gestures sheet",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R06",
        "category": "character",
        "relative_path": "assets/characters/sania/SAN_R06_ADVENTURE_POSES.png",
        "role": "Adventure poses reference sheet",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R07",
        "category": "character",
        "relative_path": "assets/characters/sania/SAN_R07_SCIENTIST_FULL_BODY.png",
        "role": "Scientist full-body reference (lab coat + goggles)",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R08",
        "category": "character",
        "relative_path": "assets/characters/sania/SAN_R08_SCIENTIST_PRESENTER.png",
        "role": "Scientist presenter pose",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R09",
        "category": "character",
        "relative_path": "assets/characters/sania/SAN_R09_SCIENTIST_GESTURES.png",
        "role": "Scientist gestures reference sheet",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R10",
        "category": "environment",
        "relative_path": "assets/environments/SAN_R10_SIGNATURE_CHEMISTRY_LAB.png",
        "role": "Signature chemistry laboratory environment",
        "expected_kind": "image",
    },
    {
        "id": "SAN_R11",
        "category": "environment",
        "relative_path": "assets/environments/SAN_R11_MICROSCOPIC_UNIVERSE.png",
        "role": "Microscopic molecular universe environment",
        "expected_kind": "image",
    },
    {
        "id": "SAN_EP001_NARRATION_V1",
        "category": "audio",
        "relative_path": "projects/EP001_THE_IMPOSSIBLE_MOLECULE/input/audio/SAN_EP001_NARRATION_V1.wav",
        "role": "EP001 master narration audio (immutable original)",
        "expected_kind": "audio",
    },
]


def detect_magic_format(header: bytes) -> str:
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "PNG"
    if header.startswith(b"\xff\xd8\xff"):
        return "JPEG"
    if header[:4] == b"RIFF" and header[8:12] == b"WEBP":
        return "WEBP"
    if header[:4] == b"RIFF" and header[8:12] == b"WAVE":
        return "WAV"
    return "UNKNOWN"


def ffprobe_inspect(path: Path) -> dict:
    proc = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-print_format",
            "json",
            "-show_format",
            "-show_streams",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0 or not proc.stdout.strip():
        return {"error": proc.stderr.strip() or f"ffprobe exit {proc.returncode}"}
    return json.loads(proc.stdout)


def sha256_file(path: Path) -> tuple[str, int, bytes]:
    hasher = hashlib.sha256()
    size = 0
    header = b""
    with path.open("rb") as fh:
        while True:
            chunk = fh.read(65536)
            if not chunk:
                break
            if not header:
                header = chunk[:16]
            size += len(chunk)
            hasher.update(chunk)
    return hasher.hexdigest(), size, header


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    media_root = Path(
        os.environ.get("SANIAVERSE_MEDIA_ROOT", "/storage/emulated/0/SaniaVerseStudio")
    )
    if not media_root.exists():
        media_root = repo_root

    manifest_entries = []
    missing_assets = []

    for spec in EXPECTED_ASSETS:
        full_path = media_root / spec["relative_path"]
        if not full_path.exists():
            missing_assets.append(spec["relative_path"])
            manifest_entries.append(
                {
                    **spec,
                    "status": "missing",
                    "resolved_path": str(full_path),
                }
            )
            continue

        digest, byte_size, header = sha256_file(full_path)
        actual_format = detect_magic_format(header)
        probe = ffprobe_inspect(full_path)
        streams = probe.get("streams") or []
        s0 = streams[0] if streams else {}
        fmt = probe.get("format") or {}
        integrity_ok = "error" not in probe and len(streams) > 0 and byte_size > 0

        entry = {
            **spec,
            "status": "verified" if integrity_ok else "corrupted",
            "actual_format": actual_format,
            "extension": full_path.suffix.lstrip(".").upper(),
            "extension_matches_format": (
                (actual_format == "PNG" and full_path.suffix.lower() == ".png")
                or (actual_format == "JPEG" and full_path.suffix.lower() in {".jpg", ".jpeg"})
                or (actual_format == "WAV" and full_path.suffix.lower() == ".wav")
            ),
            "bytes": byte_size,
            "sha256": digest,
            "integrity_ok": integrity_ok,
        }

        if spec["expected_kind"] == "image":
            entry["width"] = s0.get("width")
            entry["height"] = s0.get("height")
            entry["codec"] = s0.get("codec_name")
            entry["pix_fmt"] = s0.get("pix_fmt")
        else:
            entry["codec"] = s0.get("codec_name")
            entry["sample_rate"] = int(s0["sample_rate"]) if s0.get("sample_rate") else None
            entry["channels"] = s0.get("channels")
            entry["duration_sec"] = (
                float(fmt["duration"]) if fmt.get("duration") else None
            )

        manifest_entries.append(entry)

    manifest = {
        "schema_version": "1.0.0",
        "studio": "SaniaVerse Studio",
        "episode": "EP001_THE_IMPOSSIBLE_MOLECULE",
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "media_root": str(media_root),
        "summary": {
            "expected_count": len(EXPECTED_ASSETS),
            "verified_count": sum(1 for e in manifest_entries if e["status"] == "verified"),
            "missing_count": len(missing_assets),
            "missing_assets": missing_assets,
        },
        "assets": manifest_entries,
    }

    out_paths = [repo_root / "assets" / "asset-manifest.json"]
    if media_root.exists() and media_root != repo_root:
        out_paths.append(media_root / "assets" / "asset-manifest.json")

    for out_path in out_paths:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        print(f"Wrote manifest: {out_path}")

    print(
        f"Verified {manifest['summary']['verified_count']}/{manifest['summary']['expected_count']} assets; "
        f"missing={manifest['summary']['missing_count']}"
    )
    return 0 if not missing_assets else 1


if __name__ == "__main__":
    sys.exit(main())
