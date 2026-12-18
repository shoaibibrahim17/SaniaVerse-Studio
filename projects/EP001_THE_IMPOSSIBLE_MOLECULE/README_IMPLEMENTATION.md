# SANIA EP001 | Phase 04 previsualization package V1 (provisional)

Import these files into the **independent** SaniaVerse-Studio repository under projects/EP001_THE_IMPOSSIBLE_MOLECULE. Not an executable finished Remotion project; design/implementation specs only. Preserve all existing project sources, R00–R11 originals and audio. JSON is canonical; CSV is the review copy.

## Key decisions
- 25 shots; 12 procedural Three.js, 8 Flow-only, 5 hybrid; 13 candidate Flow clips (one each), no credits spent. 6/8s requests are preferred source durations, not assertions about current provider capabilities; select available duration >= trim span. At most 3 references per generation.
- Frame range [0,2798), 30fps; final 93.2666667s, original audio 93.25s; 0.016667s trailing silence or mux padding, never stretch audio. Shots are editorial cuts snapped to frames, not exact word onsets. Whisper overlaps are retained; words assigned by midpoint.
- Original narration starts immediately. First frame must be active. No opening logo or animated intro before hook.
- 1080x1920 final, 540x960 pilot; 30 fps, H.264/AAC 48 kHz. Original WAV remains 24 kHz mono. Proposed -14 LUFS integrated with <= -1 dBTP limiter; listen for dynamics, never blindly normalize. No generated soundtrack or music unless separately approved. This is a proposed audio target, not yet tested.
- Original Sania character identity: R08 scientist presenter + R10 laboratory; R02/R11 adventure. Reference images are generation inputs only, never still images in the export. Crop individual panels if needed for strict motion identity, maintaining original assets.
- Production Flow audio muted in editorial unless a separately approved source sound effect is useful; no synthesized replacement voice. Visible-mouth shots require a verified original-audio lip-sync workflow; no assumption external-audio lip-sync exists inside Flow. If not available, frame reaction portraits with neutral mouths and use narration as VO, cut to CGI before talking mismatch. Do not generate competing dialogue.
- Use scientific overlays only where useful, no caption policy assumed for Shorts. Keep text away from platform UI; original names/branding not finalized. No fabricated “science footage” or fake primary data.
- Consult claim file and molecular spec. Full models blocked pending deposition retrieval. Do not issue Flow prompts for scientific models; procedural controlled geometry only.

## Phase 05A — zero-credit preflight (first action)
1. Import ZIP without touching Dastaan repos; confirm paths and original media hash, typecheck; run validator.
2. Retrieve/verify CCDC CIFs and document source hashes, extracted graph, geometry and packing, or report unavailable. Never fabricate. Keep Codespace stopped until cloud render actually needed.
3. Build components for SH11 (triple bond) and SH19 (polarity comparison), using only validated/schematic geometries plus explicit labels. Render these at 540x960 on existing swangle CPU Codespace, after user approval to start it. First 1080p smoke sample only after preview QA. Measure actual timings and memory, stop instance afterwards.
4. No paid generation. Return preview files and status with identity/accuracy caveats.

## Phase 05B — candidate Flow pilot AFTER explicit approval
- SH07: use R08 + R10 + R09 for a sweet character introduction; verify hi-jab, costume, eyes, lips, fingers, facial consistency, natural movement; test narration-driven lip-sync separately.
- SH24: use R02 + R06 + R11 for immersive 8-second adventure. Check full coverage and character consistency against master.
- Do not batch all 13. Approve two pilot clips first. For 7.5s SH24, ensure at least 7.5 usable seconds; if no single supported source meets this, plan split into separate shots rather than looping or freezing.
- Generation outputs named SAN_EP001_SHxx.mp4 in footage/raw, integrity + resolution/fps + duration + visual QA, short preview then rest of queue only when authorized.

## Final QA gates
Shot boundaries contiguous, no lost/duplicate frames; 25-shot plan provisional until date/voice approved. All labels accurate, compound variants validated or fallback clearly labeled; no native AI text; no still-image pan/zoom substituting footage; no lip drift; no background dialogue; sound clarity; preview review by user. No final render or publish until approval. Record project state and Git checkpoint (metadata only).
