# AGENTS.md — SaniaVerse Studio

Independent production studio for animated science and mystery storytelling.

## Isolation & Workspace Boundaries
- **Completely independent** from Dastaan Studio and Shoaib Ibrahim Studios. Never modify or install dependencies inside those repositories.
- **Git / Executable Code Root (Android)**: `$HOME/projects/SaniaVerse-Studio` (`f2fs`, supports `pnpm` symlinks & binaries).
- **Android Media & Studio Storage Root**: `/storage/emulated/0/SaniaVerseStudio` (mounted via Android FUSE `noexec`; holds large character/environment PNGs, episode audio WAVs, previews, exports, and mirrored documentation/manifest).
- **Cloud Compute**: GitHub Codespaces (`linux-x64`) is the primary Remotion + Three.js rendering environment.

## Technology Stack (Locked)
- **Composition Engine**: Remotion (`4.0.550` — all `@remotion/*` packages must stay on identical versions)
- **UI & Types**: React `19.3.1`, TypeScript `5.9.3` (pure JS compiler for ARM64 + x64 compatibility)
- **3D Molecular Engine**: Three.js `0.187.0`, `@react-three/fiber` `9.8.2`, `@remotion/three` `4.0.550`
- **Media & ASR**: FFmpeg `9.1`, FFprobe, Python `3.14+`, Groq Whisper `large-v3`
- **External AI Inputs**: Google Flow (character acting & cinematic footage), Google AI Studio (narration)
- **Explicitly Excluded**: HyperFrames is **not** installed or used.

## Permanent Production Policies
1. **Aesthetic**: Premium cinematic 3D animated feature-film look.
2. **Sania Character Identity**: Preserve Sania's signature mauve/lavender-purple draped hijab, cream/ivory modest embroidered attire, expressive dark brown eyes, warm peach-fair complexion, and scientist lab-coat/goggles variant (`SAN_R00`–`SAN_R09`).
3. **Performance**: Sweet, expressive, natural character acting (via Google Flow when complex acting is required).
4. **Scientific Integrity**: Clearly distinguish artistic molecular visualizations from scientifically accurate molecular models (`accuracy: 'scientific' | 'artistic'`).
5. **No Static Slideshows**: Reference images are production inputs/style anchors, never final video footage.
6. **Audio Preservation**: Never modify original narration files (`SAN_EP001_NARRATION_V1.wav`); resample/mix non-destructively at render/mastering time.
7. **Frame-Accurate Sync**: All procedural and 3D animations must be purely deterministic functions of `useCurrentFrame()` and `fps` — never `Math.random()` or wall-clock `useFrame` deltas.
8. **Cost Guardrail**: No paid AI generation without explicit user approval.

## Delivery Specifications
- **Final**: `1080×1920` (9:16), `30 FPS`, H.264 video, AAC `48 kHz` audio.
- **Preview**: `540×960` (9:16), `30 FPS`, lightweight review render before final mastering.

## Verification Commands
- Typecheck: `pnpm run typecheck`
- Asset Integrity & Manifest: `pnpm run verify:assets`
- Phase 00 Render Benchmark (Codespaces / Linux x64): `pnpm run benchmark:render`
