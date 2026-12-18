# SaniaVerse Studio

Independent animated science and mystery storytelling studio powered by **React**, **TypeScript**, **Remotion**, **Three.js**, **FFmpeg**, and **GitHub Codespaces**.

## Repository & Storage Layout
- `src/`: Remotion compositions, deterministic animation helpers, Three.js molecular components, transitions, audio utilities, and theme tokens.
- `assets/`: Character (`assets/characters/sania/`), environment (`assets/environments/`), branding, fonts, and machine-readable `assets/asset-manifest.json`.
- `scripts/`: Asset verification (`verify_assets.py`) and rendering benchmark (`run_benchmark.mjs`).
- `docs/`: Production workflow, character consistency bible, scientific accuracy standards, and rendering architecture.
- `projects/EP001_THE_IMPOSSIBLE_MOLECULE/`: Episode workspace (research, screenplay, input audio, ASR, references, raw footage, timeline, previews, exports, QA).

> Note on Android Termux: Executable code and `node_modules` live in `$HOME/projects/SaniaVerse-Studio` (`f2fs`), while large binary media assets live in `/storage/emulated/0/SaniaVerseStudio`.

## Quick Commands
```bash
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run verify:assets
pnpm run benchmark:render
```
