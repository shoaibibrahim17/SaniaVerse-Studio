#!/usr/bin/env python3
"""
Phase 06 Google Flow Preparation (ZERO CREDITS SPENT).
1. Creates clean single-pose 512x512 reference crops from R09 (SH07) and R06 (SH24)
   without modifying original R00-R11 files.
2. Exports the Phase 06 Pilot Queue (SH07 & SH24) and full 13-clip Flow generation queue
   with exact verified SHA-256 reference inventories.
"""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
from pathlib import Path


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def crop_panel(src: Path, dst: Path, x: int, y: int, w: int, h: int) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(src),
            "-vf",
            f"crop={w}:{h}:{x}:{y}",
            str(dst),
        ],
        check=True,
    )


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    media_root = Path(os.environ.get("SANIAVERSE_MEDIA_ROOT", "/storage/emulated/0/SaniaVerseStudio"))
    ep_rel = Path("projects/EP001_THE_IMPOSSIBLE_MOLECULE")

    r09 = media_root / "assets/characters/sania/SAN_R09_SCIENTIST_GESTURES.png"
    r06 = media_root / "assets/characters/sania/SAN_R06_ADVENTURE_POSES.png"

    crop_sh07_rel = ep_rel / "references/SAN_R09_CROP_SH07_INTRO_GESTURE.png"
    crop_sh24_rel = ep_rel / "references/SAN_R06_CROP_SH24_WALK_WONDER.png"

    # R09 and R06 are both 1536x1024 (3x2 grids of 512x512)
    # SH07: R09 top-left (x=0, y=0, 512x512) -> scientist Sania smiling warmly with index finger intro gesture
    # SH24: R06 top-center (x=512, y=0, 512x512) -> full-body modest Sania walking forward naturally
    for base in (repo_root, media_root):
        crop_panel(r09, base / crop_sh07_rel, 0, 0, 512, 512)
        crop_panel(r06, base / crop_sh24_rel, 512, 0, 512, 512)

    full_queue = json.loads((repo_root / ep_rel / "timeline/SAN_EP001_FLOW_QUEUE_V1.json").read_text(encoding="utf-8"))

    # Build Phase 06 Pilot Export (SH07 & SH24 only, max 3 references each, zero credits spent)
    pilot_entries = []
    for item in full_queue:
        sid = item["shot_id"]
        if sid == "SH07":
            refs = [
                "assets/characters/sania/SAN_R08_SCIENTIST_PRESENTER.png",
                "assets/environments/SAN_R10_SIGNATURE_CHEMISTRY_LAB.png",
                str(crop_sh07_rel),
            ]
            pilot_entries.append(
                {
                    **item,
                    "phase06_status": "READY_FOR_MANUAL_GENERATION_ZERO_CREDITS_SPENT",
                    "approved_3_references": refs,
                    "grid_fallback_reference": "assets/characters/sania/SAN_R09_SCIENTIST_GESTURES.png",
                    "narration_window_s": [17.2, 21.0],
                    "lip_sync_check_required": True,
                }
            )
        elif sid == "SH24":
            refs = [
                "assets/characters/sania/SAN_R02_FULL_BODY.png",
                str(crop_sh24_rel),
                "assets/environments/SAN_R11_MICROSCOPIC_UNIVERSE.png",
            ]
            pilot_entries.append(
                {
                    **item,
                    "phase06_status": "READY_FOR_MANUAL_GENERATION_ZERO_CREDITS_SPENT",
                    "approved_3_references": refs,
                    "grid_fallback_reference": "assets/characters/sania/SAN_R06_ADVENTURE_POSES.png",
                    "narration_window_s": [81.7, 89.2],
                    "lip_sync_check_required": False,
                }
            )

    pilot_export = {
        "episode": "SANIA_EP001_THE_IMPOSSIBLE_MOLECULE",
        "phase": "PHASE_06_FLOW_PILOT_EXPORT",
        "credits_spent": 0,
        "manual_generation_required": True,
        "reference_hashes": {
            "SAN_R02_FULL_BODY.png": sha256_file(media_root / "assets/characters/sania/SAN_R02_FULL_BODY.png"),
            "SAN_R08_SCIENTIST_PRESENTER.png": sha256_file(media_root / "assets/characters/sania/SAN_R08_SCIENTIST_PRESENTER.png"),
            "SAN_R10_SIGNATURE_CHEMISTRY_LAB.png": sha256_file(media_root / "assets/environments/SAN_R10_SIGNATURE_CHEMISTRY_LAB.png"),
            "SAN_R11_MICROSCOPIC_UNIVERSE.png": sha256_file(media_root / "assets/environments/SAN_R11_MICROSCOPIC_UNIVERSE.png"),
            "SAN_R09_CROP_SH07_INTRO_GESTURE.png": sha256_file(media_root / crop_sh07_rel),
            "SAN_R06_CROP_SH24_WALK_WONDER.png": sha256_file(media_root / crop_sh24_rel),
        },
        "pilot_shots": pilot_entries,
        "full_queue_count": len(full_queue),
        "full_queue_shot_ids": [x["shot_id"] for x in full_queue],
    }

    md_lines = [
        "# SAN_EP001 — Phase 06 Google Flow Pilot Generation Queue",
        "",
        "**Credits Spent**: `0` (Manual generation only after user confirmation)",
        "**Max References per Generation**: `3`",
        "",
    ]
    for p in pilot_entries:
        md_lines.extend(
            [
                f"## {p['shot_id']} — `{p['file_name']}` ({p['minimum_trim_seconds']}s min / {p['preferred_source_duration_s']}s preferred)",
                f"- **Narration Window**: `{p['narration_window_s'][0]}s – {p['narration_window_s'][1]}s`",
                "- **Approved 3 References**:",
                *[f"  1. `{r}`" if i == 0 else f"  {i+1}. `{r}`" for i, r in enumerate(p["approved_3_references"])],
                f"- **Grid Fallback (if preferred over single-pose crop)**: `{p['grid_fallback_reference']}`",
                "- **Prompt**:",
                f"  > {p['prompt']}",
                f"- **Notes**: {p['note']}",
                "",
            ]
        )

    for base in (repo_root, media_root):
        (base / ep_rel / "timeline/SAN_EP001_FLOW_PILOT_QUEUE_PHASE06.json").write_text(
            json.dumps(pilot_export, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )
        (base / ep_rel / "screenplay/SAN_EP001_FLOW_PILOT_PROMPTS_PHASE06.md").write_text(
            "\n".join(md_lines), encoding="utf-8"
        )

    print("Prepared Flow pilot crops, queue JSON, and prompt sheet (0 credits spent).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
