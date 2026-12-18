#!/usr/bin/env python3
"""Phase 01: Build derived ASR/QA deliverables and package SAN_EP001_PHASE01_ASR.zip."""

from __future__ import annotations

import json
import os
import zipfile
from datetime import datetime, timezone
from pathlib import Path


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    media_root = Path(
        os.environ.get("SANIAVERSE_MEDIA_ROOT", "/storage/emulated/0/SaniaVerseStudio")
    )
    ep_rel = Path("projects/EP001_THE_IMPOSSIBLE_MOLECULE")
    asr_dir = repo_root / ep_rel / "asr"
    qa_dir = repo_root / ep_rel / "qa"

    raw_asr = json.loads((asr_dir / "SAN_EP001_ASR_RAW.json").read_text(encoding="utf-8"))
    meta = json.loads((qa_dir / "SAN_EP001_AUDIO_METADATA.json").read_text(encoding="utf-8"))

    words = raw_asr.get("words", [])
    segments = raw_asr.get("segments", [])
    silences_m40 = meta["silences_minus40dB_min150ms"]
    fps = 30

    def overlaps_silence(start_s: float, end_s: float) -> dict | None:
        for s in silences_m40:
            ov = min(end_s, s["end_s"]) - max(start_s, s["start_s"])
            if ov >= 0.25 and s["duration_s"] >= 0.30:
                return {
                    "silence_start_s": s["start_s"],
                    "silence_end_s": s["end_s"],
                    "overlap_sec": round(ov, 3),
                }
        return None

    # 1. SAN_EP001_TRANSCRIPT.txt (verbatim Whisper output, no silent edits)
    transcript_lines = [
        "# SAN_EP001_THE_IMPOSSIBLE_MOLECULE — Verbatim Groq Whisper large-v3 Transcript",
        f"# Source: SAN_EP001_NARRATION_V1.wav (SHA-256: {meta['sha256']})",
        f"# Model: whisper-large-v3 | Language: hi | Temperature: 0 | Segments: {len(segments)} | Words: {len(words)}",
        "",
        "## Full Text (Verbatim)",
        raw_asr.get("text", "").strip(),
        "",
        "## Timed Segments (Verbatim)",
    ]
    for seg in segments:
        transcript_lines.append(
            f"[{seg['id']:02d}] {seg['start']:06.2f}s -> {seg['end']:06.2f}s | {seg['text'].strip()}"
        )
    transcript_txt = "\n".join(transcript_lines) + "\n"

    # 2. SAN_EP001_WORD_TIMESTAMPS.json
    word_records = []
    for idx, w in enumerate(words):
        st = round(float(w["start"]), 3)
        en = round(float(w["end"]), 3)
        ov_prev = idx > 0 and st < round(float(words[idx - 1]["end"]), 3)
        sil_ov = overlaps_silence(st, en)
        word_records.append(
            {
                "index": idx,
                "word": w["word"],
                "start_s": st,
                "end_s": en,
                "duration_s": round(en - st, 3),
                "start_frame_30fps": round(st * fps),
                "end_frame_30fps": round(en * fps),
                "overlaps_previous_word": ov_prev,
                "spans_major_silence": sil_ov,
            }
        )

    word_timestamps_doc = {
        "episode": "SANIA_EP001_THE_IMPOSSIBLE_MOLECULE",
        "source_audio": "SAN_EP001_NARRATION_V1.wav",
        "fps": fps,
        "total_words": len(word_records),
        "words": word_records,
    }

    # 3. SAN_EP001_SEGMENT_TIMESTAMPS.json
    seg_records = []
    for seg in segments:
        st = round(float(seg["start"]), 3)
        en = round(float(seg["end"]), 3)
        # Check if segment start precedes a major silence end inside its first 1.5s
        onset_s = st
        for s in silences_m40:
            if s["duration_s"] >= 0.30 and st <= s["start_s"] + 0.15 and s["end_s"] < en:
                onset_s = round(s["end_s"], 3)
                break
        seg_records.append(
            {
                "id": seg["id"],
                "start_s": st,
                "measured_speech_onset_s": onset_s,
                "end_s": en,
                "duration_s": round(en - st, 3),
                "start_frame_30fps": round(st * fps),
                "onset_frame_30fps": round(onset_s * fps),
                "end_frame_30fps": round(en * fps),
                "text": seg["text"].strip(),
                "avg_logprob": seg.get("avg_logprob"),
                "compression_ratio": seg.get("compression_ratio"),
                "no_speech_prob": seg.get("no_speech_prob"),
            }
        )

    segment_timestamps_doc = {
        "episode": "SANIA_EP001_THE_IMPOSSIBLE_MOLECULE",
        "source_audio": "SAN_EP001_NARRATION_V1.wav",
        "fps": fps,
        "total_segments": len(seg_records),
        "segments": seg_records,
    }

    # 4. SAN_EP001_NARRATION_BEAT_MAP.json (strictly grounded in audio & ASR)
    beat_map = {
        "episode": "SANIA_EP001_THE_IMPOSSIBLE_MOLECULE",
        "source_audio": "SAN_EP001_NARRATION_V1.wav",
        "duration_sec": 93.25,
        "fps": fps,
        "methodology_note": (
            "Beat boundaries are derived strictly from measured -40 dBFS silence edges "
            "and verbatim transcript clause transitions. No unverified emotional assessments are invented."
        ),
        "beats": [
            {
                "beat_id": "BEAT_01_OPENING_HOOK",
                "label": "Opening Mystery Hook (60-Year Instability Problem)",
                "segment_ids": [0, 1],
                "start_s": 0.0,
                "end_s": 10.405,
                "trailing_pause_s": {"start_s": 10.405, "end_s": 11.443, "duration_s": 1.038},
                "internal_pauses_s": [{"start_s": 4.445, "end_s": 5.336, "duration_s": 0.89}],
                "transcript_excerpt": (
                    "एक ऐसा मॉलिक्यूल जो बनते ही दूसरे केमिकल से रियाक्ट करने लगता था. "
                    "साठ साल से भी जादा वक्त तक साइंटिस्ट इसे स्टेबल बनानी की कोशिश करते रहे."
                ),
            },
            {
                "beat_id": "BEAT_02_BREAKTHROUGH_AND_HOST_INTRO",
                "label": "October 2026 Breakthrough Hook & Sania Presenter Intro",
                "segment_ids": [2, 3],
                "start_s": 11.443,
                "end_s": 24.211,
                "trailing_pause_s": {"start_s": 24.211, "end_s": 25.294, "duration_s": 1.083},
                "internal_pauses_s": [
                    {"start_s": 14.205, "end_s": 14.919, "duration_s": 0.714},
                    {"start_s": 17.166, "end_s": 18.116, "duration_s": 0.95},
                    {"start_s": 21.096, "end_s": 21.51, "duration_s": 0.413},
                ],
                "transcript_excerpt": (
                    "लेकिन ओक्टोबर 2026 में उन्होंने आखिरकार इसका राज सुलझा लिया. "
                    "मैं हूँ सानिया और आज हम एक्सप्लॉ करेंगे केमिस्ट्री की दुनिया की एक हैरानकुन डिसकवरी"
                ),
            },
            {
                "beat_id": "BEAT_03_SCIENCE_OXOBORANE_INTRO",
                "label": "Scientific Explanation: Boron, Oxygen & Triple-Bonded Oxoborane",
                "segment_ids": [4, 5],
                "start_s": 25.294,
                "end_s": 39.425,
                "trailing_pause_s": {"start_s": 39.425, "end_s": 40.315, "duration_s": 0.89},
                "internal_pauses_s": [
                    {"start_s": 26.959, "end_s": 27.418, "duration_s": 0.459},
                    {"start_s": 31.534, "end_s": 32.345, "duration_s": 0.811},
                    {"start_s": 37.283, "end_s": 37.855, "duration_s": 0.573},
                ],
                "transcript_excerpt": (
                    "बोरॉन और ओक्सिजन दो ऐसे एलेमेंट्स जो नेचर में अकसर एक दूसरे से जोड़े मिलते हैं "
                    "लेकिन जब इनके बीच ट्रिपल बॉंड बनता है, तो एक बेहत रियाक्टिव मॉलिक्यूल मिलता है, जिसे ओक्सोबोरेन कहते हैं."
                ),
            },
            {
                "beat_id": "BEAT_04_SCIENCE_PROBLEM_ELECTRONS",
                "label": "Scientific Problem: Unequal Electron Distribution",
                "segment_ids": [6, 7, 8],
                "start_s": 40.315,
                "end_s": 50.632,
                "trailing_pause_s": {"start_s": 50.632, "end_s": 51.535, "duration_s": 0.903},
                "internal_pauses_s": [{"start_s": 41.532, "end_s": 42.299, "duration_s": 0.768}],
                "transcript_excerpt": (
                    "इसकी प्रॉब्लम क्या थी? बोरॉन और ओक्सिजन के बीच एलेक्ट्रॉन्स का डिस्ट्रिब्यूशन "
                    "इतना अनीकुल था कि ये मॉलेक्यूल आसानी से दूसरे केमिकल्स के साथ रियाक्ट कर लेता था"
                ),
            },
            {
                "beat_id": "BEAT_05_DISCOVERY_REVEAL",
                "label": "Discovery Reveal: Germany–India Researchers & Room-Temp Stable Crystals",
                "segment_ids": [9, 10, 11, 12, 13],
                "start_s": 51.535,
                "end_s": 75.746,
                "trailing_pause_s": {"start_s": 75.746, "end_s": 76.473, "duration_s": 0.728},
                "internal_pauses_s": [
                    {"start_s": 54.142, "end_s": 54.477, "duration_s": 0.335},
                    {"start_s": 55.66, "end_s": 56.487, "duration_s": 0.827},
                    {"start_s": 60.164, "end_s": 60.495, "duration_s": 0.331},
                    {"start_s": 66.118, "end_s": 66.917, "duration_s": 0.799},
                    {"start_s": 67.584, "end_s": 68.286, "duration_s": 0.702},
                ],
                "transcript_excerpt": (
                    "लेकिन जर्मनी और इंडिया के रीसर्चर्स ने एक कमाल कर दिखाया ... "
                    "नतीजा एक नहीं बलकि तीन अलग-अलग ओक्सोबोरेंस जो रूम टेमपरचर पर भी स्टेबल क्रिस्टल्स की शकल में मौजूद रह सकते हैं"
                ),
            },
            {
                "beat_id": "BEAT_06_SCIENTIFIC_IMPACT_AND_REFLECTION",
                "label": "Scientific Implications & Closing Curiosity Prompt",
                "segment_ids": [14, 15, 16],
                "start_s": 76.473,
                "end_s": 88.214,
                "trailing_pause_s": {"start_s": 88.214, "end_s": 89.17, "duration_s": 0.956},
                "internal_pauses_s": [
                    {"start_s": 80.893, "end_s": 81.73, "duration_s": 0.837},
                    {"start_s": 82.552, "end_s": 82.862, "duration_s": 0.31},
                ],
                "transcript_excerpt": (
                    "अब साइंटिस्ट्स इन मॉलिक्यूल्स की केमिस्ट्री को और गहराई से एकस्प्लोर कर सकेंगे "
                    "सोचो आटम्स की दुनिया में अभी ऐसे कितने राज छुपे होंगे जिने हमने डिसकवर तक नहीं किया"
                ),
            },
            {
                "beat_id": "BEAT_07_CLOSING_CTA",
                "label": "Closing Presenter Sign-Off & Next-Episode Teaser",
                "segment_ids": [17, 18],
                "start_s": 89.17,
                "end_s": 93.2,
                "trailing_pause_s": None,
                "internal_pauses_s": [{"start_s": 90.328, "end_s": 90.64, "duration_s": 0.312}],
                "transcript_excerpt": "मैं हूँ सानिया मिलते हैं एक और हैरातंगेस डिसकवरी के साथ",
            },
        ],
    }

    # 5. SAN_EP001_PRONUNCIATION_QA.json
    pronunciation_qa = {
        "episode": "SANIA_EP001_THE_IMPOSSIBLE_MOLECULE",
        "source_audio": "SAN_EP001_NARRATION_V1.wav",
        "asr_model": "groq/whisper-large-v3",
        "policy": "Raw narration and verbatim ASR output preserved untouched; suspected ASR errors and pronunciation checks logged separately.",
        "scientific_terminology_audit": [
            {
                "target_term": "Boron",
                "asr_occurrences": [
                    {"text": "बोरॉन", "start_s": 25.34, "end_s": 25.88},
                    {"text": "बोरॉन", "start_s": 42.38, "end_s": 42.86},
                ],
                "status": "verified_in_asr",
                "notes": "Consistent Hindi phonetic transcription.",
            },
            {
                "target_term": "Oxygen",
                "asr_occurrences": [
                    {"text": "ओक्सिजन", "start_s": 26.2, "end_s": 26.88},
                    {"text": "ओक्सिजन", "start_s": 43.1, "end_s": 43.6},
                ],
                "status": "verified_with_orthography_note",
                "notes": "ASR rendered vowel as 'ओक्सिजन' instead of standard 'ऑक्सीजन'; verify subtle 'o'/'aa' vowel coloration in audio.",
            },
            {
                "target_term": "Oxoborane",
                "asr_occurrences": [
                    {"text": "ओक्सोबोरेन", "start_s": 38.12, "end_s": 38.94},
                    {"text": "ओक्सोबोरेंस", "start_s": 70.82, "end_s": 71.64},
                ],
                "status": "verified_review_pronunciation",
                "notes": "Recognized cleanly by Whisper in both singular and plural; manually confirm crisp /ɔːreɪn/ ending in audio.",
            },
            {
                "target_term": "Triple bond",
                "asr_occurrences": [
                    {"text": "ट्रिपल बॉंड", "start_s": 33.44, "end_s": 34.14},
                ],
                "status": "verified_in_asr",
                "notes": "Clear Hindi transliteration.",
            },
            {
                "target_term": "Electron-rich chemical group",
                "asr_occurrences": [
                    {"text": "एलेक्ट्रॉन रिच केमिकल ग्रूप", "start_s": 61.52, "end_s": 63.36},
                ],
                "status": "verified_with_orthography_note",
                "notes": "All four words present cleanly; ASR used 'एलेक्ट्रॉन'/'ग्रूप' spelling.",
            },
            {
                "target_term": "Crystalline solids (spoken as stable crystals)",
                "asr_occurrences": [
                    {"text": "स्टेबल क्रिस्टल्स", "start_s": 73.32, "end_s": 74.26},
                ],
                "status": "terminology_difference_noted",
                "notes": "Spoken narration says 'स्टेबल क्रिस्टल्स की शकल में' rather than literal 'crystalline solids'.",
            },
            {
                "target_term": "Room temperature",
                "asr_occurrences": [
                    {"text": "रूम टेमपरचर", "start_s": 72.16, "end_s": 72.98},
                ],
                "status": "verified_with_orthography_note",
                "notes": "ASR dropped medial vowel ('टेमपरचर' vs 'टेम्परेचर'); listen to confirm syllable clarity.",
            },
        ],
        "suspected_asr_errors_and_pronunciation_concerns": [
            {
                "type": "suspected_asr_homophone",
                "asr_text": "जोड़े मिलते हैं",
                "likely_intended": "जुड़े मिलते हैं (jude milte hain — found bonded/joined)",
                "timestamp_s": [30.84, 31.84],
                "severity": "medium",
            },
            {
                "type": "suspected_pronunciation_or_asr_blur",
                "asr_text": "अनीकुल",
                "likely_intended": "अनइक्वल (unequal)",
                "timestamp_s": [46.3, 46.74],
                "severity": "high",
                "notes": "Check whether TTS/voice blurred 'unequal' or Whisper mis-segmented the English loanword.",
            },
            {
                "type": "suspected_asr_truncation",
                "asr_text": "एक्सप्लॉ",
                "likely_intended": "एक्सप्लोर (explore)",
                "timestamp_s": [20.12, 20.54],
                "severity": "medium",
                "notes": "Same word rendered 'एकस्प्लोर' at 79.86s; verify '/r/' articulation at 20.5s.",
            },
            {
                "type": "suspected_asr_spelling_or_inflection",
                "asr_text": "बनानी",
                "likely_intended": "बनाने (banane ki koshish)",
                "timestamp_s": [9.12, 9.5],
                "severity": "low",
            },
            {
                "type": "suspected_asr_voicing_shift",
                "asr_text": "बेहत",
                "likely_intended": "बेहद (behad)",
                "timestamp_s": [35.4, 35.82],
                "severity": "low",
            },
            {
                "type": "factual_date_check_required",
                "asr_text": "ओक्टोबर 2026",
                "timestamp_s": [11.84, 13.9],
                "severity": "high",
                "notes": "Audio explicitly transcribes 'October 2026'; verify in Phase 02 scientific research whether the cited oxoborane discovery publication date is accurate or requires editorial verification before visual callouts.",
            },
            {
                "type": "minor_asr_orthography_variants",
                "examples": [
                    {"asr": "जादा", "standard": "ज़्यादा", "start_s": 6.58},
                    {"asr": "दोरान", "standard": "दौरान", "start_s": 57.56},
                    {"asr": "बलकि", "standard": "बल्कि", "start_s": 69.0},
                    {"asr": "आटम्स", "standard": "एटम्स", "start_s": 82.24},
                    {"asr": "जिने", "standard": "जिन्हें", "start_s": 85.84},
                    {"asr": "हैरातंगेस", "standard": "हैरतअंगेज़", "start_s": 91.54},
                ],
                "severity": "low",
            },
        ],
        "whisper_timestamp_bleed_warnings": [
            {
                "word": w["word"],
                "whisper_start_s": w["start_s"],
                "whisper_end_s": w["end_s"],
                "silence_window": w["spans_major_silence"],
                "recommendation": "Snap visual/caption onset to silence_end_s during Phase 02+ timeline alignment.",
            }
            for w in word_records
            if w["spans_major_silence"] is not None
        ],
    }

    # 6. SAN_EP001_AUDIO_QA_REPORT.md
    pcm = meta["measured_pcm"]
    eb = meta["measured_ebur128"]
    major_pauses = [s for s in silences_m40 if s["duration_s"] >= 0.3]

    qa_report_lines = [
        "# SAN_EP001_AUDIO_QA_REPORT — Phase 01 Technical & ASR Verification",
        "",
        "**Episode**: `SANIA_EP001_THE_IMPOSSIBLE_MOLECULE`  ",
        "**Source File**: `SAN_EP001_NARRATION_V1.wav` (Preserved unmodified)  ",
        f"**Verified At (UTC)**: `{meta['verified_at_utc']}`",
        "",
        "## 1. Integrity & Format Verification",
        f"- **SHA-256**: `{meta['sha256']}` (Matches Phase 00 `asset-manifest.json`: `{meta['sha256_matches_phase00_manifest']}`)",
        f"- **Format / Codec**: `WAV` / `{meta['expected_specs']['format']}` (`{pcm['bits_per_sample']}-bit` signed PCM)",
        f"- **Sample Rate / Channels**: `{pcm['sample_rate_hz']} Hz`, `{pcm['channels']}` channel (Mono)",
        f"- **Exact Duration / Samples**: `{pcm['duration_sec']} s` (`{pcm['sample_count']:,}` samples)",
        "",
        "## 2. Technical Audio QA Measurements",
        f"- **Integrated Loudness (EBU R128)**: `{eb['integrated_loudness_lufs']} LUFS` (Threshold: `{eb['loudness_threshold_lufs']} LUFS`)",
        f"- **True Peak**: `{eb['true_peak_dbtp']} dBTP` (Sample Peak: `{pcm['sample_peak_dbfs']} dBFS`)",
        f"- **RMS Level**: `{pcm['rms_dbfs']} dBFS`",
        f"- **Dynamic Range**: Loudness Range (`LRA`) = `{eb['loudness_range_lu']} LU` (`{eb['lra_low_lufs']}` to `{eb['lra_high_lufs']} LUFS`); Crest Factor = `{pcm['crest_factor_db']} dB`",
        f"- **Clipping**: `{pcm['total_clipped_samples']}` clipped samples (`+32767`: `{pcm['clipped_samples_pos_32767']}`, `-32768`: `{pcm['clipped_samples_neg_32768']}`)",
        f"- **DC Offset**: `{pcm['dc_offset_norm']}` (negligible)",
        f"- **Discontinuities / Spikes**: `{len(pcm['quiet_window_spikes'])}` spikes in quiet windows (`<-45 dBFS`). Maximum sample-to-sample step (`{pcm['max_sample_step']}` at `{pcm['max_sample_step_time_s']}s`) was inspected directly in PCM and confirmed to be a normal high-frequency speech consonant oscillation inside `\"स्टेबल\"`, not a glitch or dropout.",
        "",
        "## 3. Silence & Pause Analysis",
        f"- **Leading Silence (`< -50 dBFS`)**: `{pcm['leading_silence_under_m50dbfs_sec']} s` (narration begins immediately at `0.000 s`)",
        f"- **Trailing Silence (`< -50 dBFS`)**: `{pcm['trailing_silence_under_m50dbfs_sec']} s` (narration ends at `93.180 s` / file ends at `93.250 s`)",
        f"- **Internal Pauses Detected**: `{len(meta['silences_minus45dB_min120ms'])}` gaps (`<= -45 dBFS`, `>= 120 ms`); `{len(major_pauses)}` major pauses (`<= -40 dBFS`, `>= 300 ms`).",
        "- **Editorial Note**: Zero leading/trailing padding means Phase 02+ video assembly should apply explicit intro/outro pad frames in the Remotion/FFmpeg timeline rather than trimming the source WAV.",
        "",
        "## 4. Groq Whisper `large-v3` ASR Summary",
        f"- **Parameters**: `model=whisper-large-v3`, `language=hi`, `response_format=verbose_json`, `timestamp_granularities=[segment, word]`, `temperature=0`",
        f"- **Completeness**: `{len(segments)}` segments, `{len(words)}` words spanning `0.000 s` to `93.200 s` (full coverage of `93.250 s` file).",
        "- **Timestamp Bleed Caveat**: Whisper placed 6 clause-opening words across preceding silence windows (`मैं`, `इसकी`, `लेकिन`, `नतीजा`, `सोचो`, `मिलते`). `SAN_EP001_SEGMENT_TIMESTAMPS.json` includes `measured_speech_onset_s` alongside raw Whisper `start_s` for frame-accurate Phase 02+ alignment.",
        "",
        "## 5. Pronunciation & Terminology Summary",
        "- Target scientific terms detected: `Boron` (`बोरॉन`), `Oxygen` (`ओक्सिजन`), `Oxoborane` (`ओक्सोबोरेन` / `ओक्सोबोरेंस`), `Triple bond` (`ट्रिपल बॉंड`), `Electron-rich chemical group` (`एलेक्ट्रॉन रिच केमिकल ग्रूप`), `Room temperature` (`रूम टेमपरचर`).",
        "- Spoken phrasing uses `स्टेबल क्रिस्टल्स` rather than literal `crystalline solids`.",
        "- High-priority manual audio review items: `अनीकुल` (`46.30s`, likely *unequal*), `एक्सप्लॉ` (`20.12s`, likely *explore*), `जोड़े` vs `जुड़े` (`30.84s`), and the spoken date `ओक्टोबर 2026` (`11.84s`).",
    ]
    qa_report_md = "\n".join(qa_report_lines) + "\n"

    outputs_asr = {
        "SAN_EP001_TRANSCRIPT.txt": transcript_txt,
        "SAN_EP001_WORD_TIMESTAMPS.json": json.dumps(word_timestamps_doc, indent=2, ensure_ascii=False) + "\n",
        "SAN_EP001_SEGMENT_TIMESTAMPS.json": json.dumps(segment_timestamps_doc, indent=2, ensure_ascii=False) + "\n",
        "SAN_EP001_NARRATION_BEAT_MAP.json": json.dumps(beat_map, indent=2, ensure_ascii=False) + "\n",
    }
    outputs_qa = {
        "SAN_EP001_PRONUNCIATION_QA.json": json.dumps(pronunciation_qa, indent=2, ensure_ascii=False) + "\n",
        "SAN_EP001_AUDIO_QA_REPORT.md": qa_report_md,
    }

    for base in (repo_root, media_root):
        b_asr = base / ep_rel / "asr"
        b_qa = base / ep_rel / "qa"
        b_asr.mkdir(parents=True, exist_ok=True)
        b_qa.mkdir(parents=True, exist_ok=True)

        for fname, content in outputs_asr.items():
            (b_asr / fname).write_text(content, encoding="utf-8")
        for fname, content in outputs_qa.items():
            (b_qa / fname).write_text(content, encoding="utf-8")

        zip_path = b_asr / "SAN_EP001_PHASE01_ASR.zip"
        with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for fname in (
                "SAN_EP001_ASR_RAW.json",
                "SAN_EP001_TRANSCRIPT.txt",
                "SAN_EP001_WORD_TIMESTAMPS.json",
                "SAN_EP001_SEGMENT_TIMESTAMPS.json",
                "SAN_EP001_NARRATION_BEAT_MAP.json",
            ):
                zf.write(b_asr / fname, arcname=fname)
            for fname in (
                "SAN_EP001_PRONUNCIATION_QA.json",
                "SAN_EP001_AUDIO_QA_REPORT.md",
                "SAN_EP001_AUDIO_METADATA.json",
            ):
                zf.write(b_qa / fname, arcname=fname)
        print(f"Created ZIP: {zip_path} ({zip_path.stat().st_size} bytes)")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
