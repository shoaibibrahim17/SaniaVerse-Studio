# Engine Benchmark & Open-Source Tool Evaluation — SaniaVerse Studio

**Date**: 2026-12-18  
**Test Environment**: GitHub Codespace `standardLinux32gb` (4 vCPUs `AMD EPYC 7763`, `15,994 MB` RAM, Ubuntu 24.04.5 LTS `linux-x64`, CPU-only with `swangle` software WebGL for Remotion).

---

## 1. SH11 Engine Benchmark: Blender Cycles (`bpy`) vs. Remotion + R3F (+ Postprocessing)

All benchmarks rendered `SH11` (`84` frames, `540×960`, `30 FPS`, `2.80 s`, `H.264 yuv420p`) with identical verified `R–B≡O` coordinates and `SPEC` atom colors (`B=#78B967`, `O=#D9484E`, `R=#8B7BA8`).

| Metric | R3F Phase 05A Baseline | R3F + `@react-three/postprocessing` (Phase 05B) | Blender `5.3.1` Cycles CPU (`16` samples + OIDN) |
| :--- | ---: | ---: | ---: |
| **Render Time (`84` frames)** | `9,933 ms` (`9.93 s`) | `16,730 ms` (`16.73 s`) | `696,520 ms` (`696.52 s` / `11m 36s`) |
| **Effective Render Speed** | `8.46 FPS` | `5.02 FPS` | `0.12 FPS` |
| **Peak Process Memory** | `891 MB` (`VmHWM`) | `1,354 MB` (`VmHWM`) | `904.9 MB` (`ru_maxrss`) |
| **CPU Utilization** | `89.2%` | `89.7%` | Multi-threaded Cycles CPU |
| **Encoded Video Size** | `95,632 B` | `133,908 B` | `134,370 B` |
| **Visual Quality** | Crisp, clean speculars, instant HUD | Soft Bloom + Vignette depth, zero color drift | Photoreal Area-light reflections, AgX tone map, true DOF |
| **Cost for Full `2,798`-Frame Episode (if 100% 3D)** | ~`5.5 min` | ~`9.3 min` | ~`6.5 hours` (`~388 min`) |

### Key Benchmark Takeaways
- **Remotion + R3F + Postprocessing** (`5.02 FPS` on `SH11`, `4.39 FPS` on `SH19`) is **~42× faster** than Blender Cycles CPU (`0.12 FPS`) while retaining crisp React typography, deterministic frame sync, and zero video/HUD glyph mismatch.
- **Blender Cycles CPU** produces noticeably richer soft Area-light reflections, physically based AgX specular roll-off, and true optical Depth of Field, but at `~8.29 s/frame` (`540×960`), it is practical on CPU-only Codespaces **only for selective hero close-ups or pre-rendered plates**, never as the sole engine for full episodes. (Note: Blender's raw PIL HUD test also confirmed HUD overlays should always be composited inside Remotion rather than Python PIL bitmap fonts.)

---

## 2. Open-Source Repository Evaluation (Tested Practically on Codespace)

| Repository | License (Commercial YouTube) | Codespace Compatibility & Install Footprint | Practical Benchmark / Test Result | Role in SaniaVerse Pipeline |
| :--- | :--- | :--- | :--- | :--- |
| **1. Molecular Nodes** (`BradyAJohnston/MolecularNodes` `520.3.0`) | `GPL-3.0-or-later` (Rendered MP4s safe for commercial YouTube; source changes require GPL) | Requires Python `~3.13` + `bpy>=5.2` + `biotite`/`mdanalysis`/`scipy`/`pyarrow` (~`1.2 GB` combined with `bpy`) | Installed & imported cleanly inside `/workspaces/.venv-cgi` (`bpy 5.3.1`). `Molecule.fetch()` queries RCSB online IDs; local PDB/CIF requires `Molecule.load()`. | **Optional Hero CGI Add-on** for verified PDB/CIF macromolecular or crystal-packing plates in Blender. |
| **2. Manim Community** (`ManimCommunity/manim` `0.22.1`) | `MIT` (Commercial-safe) | Pure wheel, **but** `manimpango` requires `libpango1.0-dev` + `libcairo2-dev` + `pkg-config` (`217 MB` apt deps) to compile on Ubuntu Codespace; `MathTex` requires TeX if used. | Installed & compiled on Codespace; rendered `540×960` `30 FPS` `2.0s` pilot MP4 (`20,949 B`) in `2,414 ms` at `533.7 MB` peak RSS (using Remotion's bundled `ffmpeg`). | **Secondary 2D Vector Diagram Engine** for complex mathematical/reaction-scheme animations exported as transparent overlays into Remotion. |
| **3. Manim Chemistry** (`UnMolDeQuimica/manim-Chemistry` `0.5.1`) | `MIT` (Commercial-safe) | Lightweight `70 KB` wheel on top of Manim (`>=3.10`). | Imported cleanly with `manim 0.22.1`; best suited for 2D skeletal structures, periodic table callouts, and Bohr diagrams. | **2D Chemistry Callout Helper** inside Manim when animated skeletal/orbital diagrams are needed. |
| **4. 3Dmol.js** (`3dmol/3Dmol.js` `3.0.0`) | `BSD-3-Clause` (Commercial-safe) | Lightweight npm package (`pako`, `upng-js`, `iobuffer`, `netcdfjs`). Not installed into production bundle. | Evaluated API/architecture: imperative DOM/jQuery-style WebGL viewer with its own render loop, lacking declarative React Three Fiber scene graph, `@react-three/postprocessing`, or Remotion `useCurrentFrame()` integration. | **Not Recommended for Video Rendering**; keep R3F + Three.js (`0.187.0`) for all Remotion WebGL scenes. |
| **5. RDKit** (`rdkit/rdkit` `2026.9.3`) | `BSD-3-Clause` (Commercial-safe) | Clean `manylinux` wheel (`29.7 MB` + `Pillow`/`numpy`), zero OS apt dependencies. | Executed in `307.5 ms`: parsed SMILES (`[O-]B([O-])[O-]`, `CB#O`), validated valence/bond counts, ran `ETKDGv3` 3D embedding + `MMFF` optimization cleanly. | **Core Cheminformatics & QA Validator** (SMILES/MOL/SDF/CIF connectivity, valence & geometry checks before 3D rendering). |
| **6. React Three Postprocessing** (`pmndrs/react-postprocessing` `3.2.2`) | `MIT` (Commercial-safe) | Tiny npm install (`postprocessing@6.39.6`), exact peer match for React `19.3.1` + R3F `9.8.2` + Three `0.187.0`. | Verified on `swangle` with `multisampling={0}`: `SH11` rendered at `5.02 FPS` (`16.73s`), `SH19` at `4.39 FPS` (`23.93s`) with crisp Bloom + Vignette. | **Core Visual Polish Layer** for all Remotion 3D molecular scenes. |
| **7. Three.js** (`mrdoob/three.js` `0.187.0`) | `MIT` (Commercial-safe) | Already installed and locked in `package.json`. | Proven across Phase 00, 05A, and 05B on `swangle` CPU Codespace (`4.39`–`14.23 FPS`). | **Primary Real-Time / Deterministic 3D Composition Engine** inside Remotion. |

---

## 3. Recommended Permanent Hybrid Animation Pipeline for SaniaVerse Studio

1. **Master Timeline, Typography & Final Mastering**: **Remotion (`4.0.550`) + FFmpeg (`48 kHz` AAC / `H.264`)**
   - Owns all shot sequencing, `SAN_EP001_NARRATION_V1.wav`-locked beat sync, HUD badges, legends, schematic disclosures, and audio mixing.
2. **Primary Procedural 3D Molecular Engine (85–90% of 3D shots)**: **Three.js + React Three Fiber + `@react-three/postprocessing` (`multisampling={0}`)**
   - Delivers `4.4–8.5 FPS` on CPU-only Codespaces with deterministic `useCurrentFrame()` control and zero separate compositing round-trip.
3. **Hero Photorealistic / Crystal-Packing CGI Plates (Selective Hero Shots Only)**: **Blender `5.3.1` (`bpy`) + Molecular Nodes**
   - Reserved for signature hero close-ups or full CCDC crystal-packing plates (rendered headless to transparent/plate sequences and composited inside Remotion so typography stays crisp).
4. **Scientific Data Validation & 2D Reaction Diagrams**: **RDKit** (geometry/connectivity preflight gate) + **Manim Chemistry** (optional 2D vector chemistry inserts exported into Remotion).
5. **Character Acting & Cinematic Environments**: **Google Flow** (only for approved character/narrative shots, never for scientific molecular models).
