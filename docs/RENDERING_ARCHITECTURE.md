# Rendering Architecture — SaniaVerse Studio

## Engine Stack
- **Remotion (`4.0.550`)** orchestrates timeline sequencing, React UI layers, typography, transitions, and headless Chromium frame capture.
- **Three.js (`0.187.0`) + `@react-three/fiber` (`9.8.2`) + `@remotion/three` (`4.0.550`)** render 3D molecular geometry inside Remotion `<ThreeCanvas>`.
- **FFmpeg (`9.1`)** encodes H.264 (`yuv420p`) MP4 video and AAC `48 kHz` audio.

## Deterministic Frame Rule
- All motion—including Three.js camera paths, molecular rotation, and spring UI—must derive exclusively from `useCurrentFrame()` and `useVideoConfig().fps`.
- Avoid `useFrame` delta-time accumulation or non-seeded `Math.random()`, which break multi-worker frame-accurate rendering in Remotion.

## Android Termux vs. GitHub Codespaces Execution
- **Android Termux**: `/storage/emulated/0` is mounted over FUSE with `noexec` (blocking `pnpm` symlinks and binary execution), and Termux uses Bionic libc rather than GNU `glibc`. Therefore, Android acts as the authoring, asset-verification, and control terminal (`$HOME/projects/SaniaVerse-Studio` for code + `/storage/emulated/0/SaniaVerseStudio` for media).
- **GitHub Codespaces (`linux-x64`)**: Runs Remotion's bundled `chrome-headless-shell` and `@remotion/compositor-linux-x64-gnu` on CPU-only VMs using software WebGL (`--gl=swangle`, ANGLE over SwiftShader; note `--gl=angle` fails in headless Codespaces without GPU).

## Target Profiles
- **Preview**: `540×960`, `30 FPS`, H.264
- **Final Master**: `1080×1920`, `30 FPS`, H.264, AAC `48 kHz`
