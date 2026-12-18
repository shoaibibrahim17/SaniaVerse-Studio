#!/usr/bin/env python3
"""
Build the dedicated SaniaVerse Studio CC0 SFX & Ambience Library.
Downloads verified CC0 1.0 assets (via Openverse / Freesound), converts to
48 kHz stereo PCM WAVs with clean fades, verifies integrity, and writes
SFX_LIBRARY_MANIFEST.json + README.md.
"""

from __future__ import annotations

import hashlib
import json
import subprocess
import urllib.request
from pathlib import Path

ASSETS = [
    {
        "asset_id": "SV_AMB_PLASMA_LAB",
        "category": "ambience_lab",
        "title": "Laboratory plasmaphysics",
        "creator": "werneristes",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/werneristes/sounds/548213/",
        "download_url": "https://cdn.freesound.org/previews/548/548213_8059756-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 2.0,
        "trim_dur_s": 30.0,
        "fade_in_s": 0.5,
        "fade_out_s": 0.5,
        "editorial_notes": "Authentic plasma physics laboratory room tone for modern lab shots.",
    },
    {
        "asset_id": "SV_AMB_QUANTUM_SPACE",
        "category": "ambience_microscopic",
        "title": "spacedrone3",
        "creator": "Elektrocell",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/Elektrocell/sounds/20705/",
        "download_url": "https://cdn.freesound.org/previews/20/20705_53896-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 1.0,
        "trim_dur_s": 30.0,
        "fade_in_s": 0.6,
        "fade_out_s": 0.6,
        "editorial_notes": "Deep atmospheric molecular/microscopic space drone bed.",
    },
    {
        "asset_id": "SV_AMB_SPACECRAFT_HUM",
        "category": "ambience_scifi",
        "title": "ambient spacecraft hum",
        "creator": "AlaskaRobotics",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/AlaskaRobotics/sounds/221570/",
        "download_url": "https://cdn.freesound.org/previews/221/221570_1282865-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 0.5,
        "trim_dur_s": 16.0,
        "fade_in_s": 0.4,
        "fade_out_s": 0.4,
        "editorial_notes": "Clean futuristic laboratory / instrumentation ambient hum.",
    },
    {
        "asset_id": "SV_SFX_CINEMATIC_IMPACT",
        "category": "sfx_impact",
        "title": "Cinematic impact",
        "creator": "Wax_vibe",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/Wax_vibe/sounds/546622/",
        "download_url": "https://cdn.freesound.org/previews/546/546622_12197619-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 0.0,
        "trim_dur_s": 2.4,
        "fade_in_s": 0.02,
        "fade_out_s": 0.6,
        "editorial_notes": "Deep sub-bass impact for oxoborane core lock and crystal lattice push.",
    },
    {
        "asset_id": "SV_SFX_RISER_HIT",
        "category": "sfx_bond_resolve",
        "title": "Riser Hit sfx 044",
        "creator": "AudioPapkin",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/AudioPapkin/sounds/649826/",
        "download_url": "https://cdn.freesound.org/previews/649/649826_8698658-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 0.0,
        "trim_dur_s": 2.6,
        "fade_in_s": 0.05,
        "fade_out_s": 0.4,
        "editorial_notes": "Controlled cinematic riser-to-lock for triple-bond formation.",
    },
    {
        "asset_id": "SV_SFX_HOVER_ENGINE",
        "category": "sfx_hologram_field",
        "title": "Hover engine",
        "creator": "peridactyloptrix",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/peridactyloptrix/sounds/213384/",
        "download_url": "https://cdn.freesound.org/previews/213/213384_2737063-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 2.0,
        "trim_dur_s": 2.5,
        "fade_in_s": 0.25,
        "fade_out_s": 0.4,
        "editorial_notes": "Futuristic electromagnetic/holographic field activation hum.",
    },
    {
        "asset_id": "SV_SFX_MACHINE_POWER",
        "category": "sfx_lab_tech",
        "title": "Machine Start Up:Power Down",
        "creator": "Taylor_Pro_Sounds",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/Taylor_Pro_Sounds/sounds/210333/",
        "download_url": "https://cdn.freesound.org/previews/210/210333_3940055-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 0.2,
        "trim_dur_s": 2.2,
        "fade_in_s": 0.1,
        "fade_out_s": 0.35,
        "editorial_notes": "Clean scientific instrumentation startup/power shift.",
    },
    {
        "asset_id": "SV_SFX_ALIEN_HUM",
        "category": "sfx_polarity_resonance",
        "title": "AlienHum6",
        "creator": "pjborg",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/pjborg/sounds/416320/",
        "download_url": "https://cdn.freesound.org/previews/416/416320_8157642-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 0.5,
        "trim_dur_s": 2.6,
        "fade_in_s": 0.2,
        "fade_out_s": 0.45,
        "editorial_notes": "Subtle sci-fi harmonic shift for polarity and atomic orbital comparisons.",
    },
    {
        "asset_id": "SV_SFX_ELECTRO_LAB",
        "category": "sfx_lab_experiment",
        "title": "SCIRetro-CU_Electronic Laboratory Experiment",
        "creator": "designerschoice",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/designerschoice/sounds/810783/",
        "download_url": "https://cdn.freesound.org/previews/810/810783_6951162-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 1.0,
        "trim_dur_s": 2.2,
        "fade_in_s": 0.15,
        "fade_out_s": 0.4,
        "editorial_notes": "Electronic laboratory experiment texture for era match-cuts and synthesis.",
    },
    {
        "asset_id": "SV_SFX_VINTAGE_SHUTTER",
        "category": "sfx_vintage_mechanical",
        "title": "Kodak Brownie Shutter Sound",
        "creator": "caculo",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/caculo/sounds/368177/",
        "download_url": "https://cdn.freesound.org/previews/368/368177_1358383-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 0.0,
        "trim_dur_s": 0.75,
        "fade_in_s": 0.01,
        "fade_out_s": 0.15,
        "editorial_notes": "Tactile 1960s mechanical instrument/shutter click.",
    },
    {
        "asset_id": "SV_SFX_AMP_SWITCH",
        "category": "sfx_tactile_switch",
        "title": "Amplifier Snap Button 1_4",
        "creator": "Joao_Janz",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/Joao_Janz/sounds/477510/",
        "download_url": "https://cdn.freesound.org/previews/477/477510_9961300-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 0.0,
        "trim_dur_s": 0.35,
        "fade_in_s": 0.005,
        "fade_out_s": 0.08,
        "editorial_notes": "Crisp hardware/console tactile snap without synthetic beep.",
    },
    {
        "asset_id": "SV_SFX_GLASS_CLINK_DEEP",
        "category": "sfx_lab_glassware",
        "title": "Wine glass clink deeper",
        "creator": "lmr9",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/lmr9/sounds/178178/",
        "download_url": "https://cdn.freesound.org/previews/178/178178_971447-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 0.0,
        "trim_dur_s": 1.6,
        "fade_in_s": 0.01,
        "fade_out_s": 0.35,
        "editorial_notes": "Natural glass vial resonance for sealed crystalline sample shots.",
    },
    {
        "asset_id": "SV_SFX_CRYSTAL_RESONANCE",
        "category": "sfx_crystal_harmonic",
        "title": "WineGlass 05",
        "creator": "Department64",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/Department64/sounds/544402/",
        "download_url": "https://cdn.freesound.org/previews/544/544402_861714-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 0.1,
        "trim_dur_s": 2.4,
        "fade_in_s": 0.2,
        "fade_out_s": 0.5,
        "editorial_notes": "Pure crystalline harmonic resonance for borate networks and 1a/1b/1c trio.",
    },
    {
        "asset_id": "SV_SFX_BOWED_TENSION",
        "category": "sfx_cinematic_swell",
        "title": "Bowed interceptions",
        "creator": "LocalBadass",
        "provider": "freesound (via Openverse CC0)",
        "landing_url": "https://freesound.org/people/LocalBadass/sounds/702759/",
        "download_url": "https://cdn.freesound.org/previews/702/702759_14594748-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "trim_start_s": 2.0,
        "trim_dur_s": 3.0,
        "fade_in_s": 0.4,
        "fade_out_s": 0.6,
        "editorial_notes": "Atmospheric bowed texture for macro hook and luminous molecular wonder.",
    },
]


def main() -> int:
    repo_root = Path(__file__).resolve().parents[1]
    media_root = Path("/storage/emulated/0/SaniaVerseStudio")

    raw_dir = repo_root / "assets/audio/raw"
    wav_dir = repo_root / "assets/audio/wav"
    raw_dir.mkdir(parents=True, exist_ok=True)
    wav_dir.mkdir(parents=True, exist_ok=True)

    manifest_entries = []
    for item in ASSETS:
        aid = item["asset_id"]
        raw_path = raw_dir / f"{aid}.mp3"
        wav_path = wav_dir / f"{aid}.wav"

        if not raw_path.exists() or raw_path.stat().st_size == 0:
            req = urllib.request.Request(
                item["download_url"],
                headers={"User-Agent": "SaniaVerseStudio/1.0"},
            )
            with urllib.request.urlopen(req, timeout=30) as resp:
                raw_path.write_bytes(resp.read())

        fade_out_start = max(0.05, item["trim_dur_s"] - item["fade_out_s"])
        af = (
            f"afade=t=in:st=0:d={item['fade_in_s']},"
            f"afade=t=out:st={fade_out_start}:d={item['fade_out_s']},"
            "loudnorm=I=-18:TP=-3:LRA=9"
        )
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-ss",
                str(item["trim_start_s"]),
                "-t",
                str(item["trim_dur_s"]),
                "-i",
                str(raw_path),
                "-af",
                af,
                "-ar",
                "48000",
                "-ac",
                "2",
                "-c:a",
                "pcm_s16le",
                str(wav_path),
            ],
            check=True,
        )

        probe_raw = subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration,size:stream=codec_name,sample_rate,channels",
                "-of",
                "json",
                str(wav_path),
            ],
            text=True,
        )
        probe = json.loads(probe_raw)
        sha = hashlib.sha256(wav_path.read_bytes()).hexdigest()

        manifest_entries.append(
            {
                "asset_id": aid,
                "category": item["category"],
                "title": item["title"],
                "creator": item["creator"],
                "provider": item["provider"],
                "landing_url": item["landing_url"],
                "download_url": item["download_url"],
                "license": item["license"],
                "license_url": item["license_url"],
                "commercial_use_allowed": True,
                "wav_relpath": f"assets/audio/wav/{aid}.wav",
                "duration_s": round(float(probe["format"]["duration"]), 4),
                "bytes": int(probe["format"]["size"]),
                "sample_rate_hz": int(probe["streams"][0]["sample_rate"]),
                "channels": int(probe["streams"][0]["channels"]),
                "sha256": sha,
                "editorial_notes": item["editorial_notes"],
            }
        )
        print(f"Built {aid}.wav ({probe['format']['duration']}s, CC0 1.0)")

    manifest = {
        "studio": "SaniaVerse Studio",
        "library_version": "1.0.0",
        "isolation_note": "100% independent of Dastaan Studio; zero Dastaan assets reused.",
        "license_summary": "All 14 assets are CC0 1.0 Universal (Public Domain Dedication) sourced via Openverse/Freesound.",
        "sample_rate_hz": 48000,
        "channels": 2,
        "total_assets": len(manifest_entries),
        "assets": manifest_entries,
    }

    manifest_json = json.dumps(manifest, indent=2) + "\n"
    (repo_root / "assets/audio/SFX_LIBRARY_MANIFEST.json").write_text(
        manifest_json, encoding="utf-8"
    )

    readme = [
        "# SaniaVerse Studio — Independent SFX & Ambience Library",
        "",
        "All assets in `assets/audio/wav/` are **48 kHz, stereo, 16-bit PCM WAV** files curated from **CC0 1.0 (Public Domain)** sources via Openverse / Freesound, with zero reuse of Dastaan Studio sound assets.",
        "",
        "| Asset ID | Category | Duration | Creator | License | Notes |",
        "|---|---|---:|---|---|---|",
    ]
    for e in manifest_entries:
        readme.append(
            f"| `{e['asset_id']}` | `{e['category']}` | {e['duration_s']}s | {e['creator']} | [{e['license']}]({e['license_url']}) | {e['editorial_notes']} |"
        )
    readme_txt = "\n".join(readme) + "\n"
    (repo_root / "assets/audio/README.md").write_text(readme_txt, encoding="utf-8")

    # Mirror to /storage/emulated/0/SaniaVerseStudio/assets/audio/
    if media_root.exists():
        dst_wav = media_root / "assets/audio/wav"
        dst_wav.mkdir(parents=True, exist_ok=True)
        for e in manifest_entries:
            src_w = repo_root / e["wav_relpath"]
            (dst_wav / src_w.name).write_bytes(src_w.read_bytes())
        (media_root / "assets/audio/SFX_LIBRARY_MANIFEST.json").write_text(
            manifest_json, encoding="utf-8"
        )
        (media_root / "assets/audio/README.md").write_text(readme_txt, encoding="utf-8")

    print(f"SaniaVerse SFX Library ready: {len(manifest_entries)} CC0 assets.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
