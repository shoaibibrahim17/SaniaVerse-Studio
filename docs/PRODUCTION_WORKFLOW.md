# Production Workflow — SaniaVerse Studio

## End-to-End Episode Pipeline
1. **Asset & Narration Verification (`Phase 00` / Gate 1)**:
   - Place immutable master narration (`*.wav`) in `projects/<EPISODE>/input/audio/`.
   - Run `pnpm run verify:assets` to verify formats, dimensions, and SHA-256 hashes in `assets/asset-manifest.json`.
2. **Audio Transcription & Alignment (`Groq Whisper large-v3`)**:
   - Generate word-level timestamps in `projects/<EPISODE>/asr/` without modifying original audio.
3. **Scientific Research & Storyboarding**:
   - Document verified chemistry/physics facts in `projects/<EPISODE>/research/`.
   - Separate shots into:
     - **Google Flow** shots: Expressive Sania character acting and cinematic narrative beats.
     - **Remotion + Three.js** shots: Procedural molecular structures, reaction mechanics, kinetic callouts, and transitions.
4. **Timeline & Composition Assembly**:
   - Author `1080×1920` @ `30 FPS` Remotion compositions driven deterministically by alignment JSON.
5. **Preview Review (`540×960` @ `30 FPS`)**:
   - Render lightweight preview in `projects/<EPISODE>/previews/` on GitHub Codespaces.
   - Verify pacing, scientific labels, character consistency, and audio sync before final mastering.
6. **Final Master (`1080×1920` @ `30 FPS`, H.264 + AAC 48 kHz)**:
   - Export to `projects/<EPISODE>/exports/` and log QA checks in `projects/<EPISODE>/qa/`.
