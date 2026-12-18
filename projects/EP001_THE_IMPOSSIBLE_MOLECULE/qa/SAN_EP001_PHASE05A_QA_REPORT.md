# SAN_EP001_PHASE05A_QA_REPORT — Scientific, Visual & Technical QA

**Episode**: `SANIA_EP001_THE_IMPOSSIBLE_MOLECULE`  
**Phase**: `PHASE 05A` (Zero-Credit 3D Molecular Preflight & Pilot Previews)  
**Rendered On**: GitHub Codespaces (`standardLinux32gb`, 4 vCPUs, 16 GB RAM, `--gl=swangle`)  
**Codespace Status After Completion**: `Shutdown`

---

## 1. Timeline & Asset Integrity
- **Timeline Validator**: `projects/EP001_THE_IMPOSSIBLE_MOLECULE/timeline/validate_timeline.py` → `PASS: 25 shots, 2798 frames, contiguous; 13 Flow/hybrid candidates; reference cap verified.`
- **Original Narration**: `SAN_EP001_NARRATION_V1.wav` SHA-256 verified (`886086c74c67c5579704b2ee5c6ab8ffd5c3427d647fc95cdd13fdb3e509248a`), completely untouched.
- **TypeScript Check**: `pnpm run typecheck` (`tsc --noEmit`) passed with `0` errors.

## 2. CCDC & Primary Literature Verification
- **Primary Source**: Lubczyk et al., *Nature Chemistry* 18, 2078–2084 (2026), DOI `10.1038/s41557-026-02272-w`, PMC mirror `PMC13819911` (`HTTP 200`).
- **CCDC Deposition IDs Checked**: `2540135` (`1a`), `2540129` (`1b`), `2540054` (`1c`).
- **CIF Retrieval Outcome**: Blocked behind CCDC's interactive anti-bot/browser verification gate (`barracuda.js` / FingerprintJS); automated CIF retrieval was **not** bypassed.
- **Scalar Cross-Verification Against `PMC13819911`**: All published X-ray scalar bond lengths/angles (`1a` B≡O `1.208(4) Å`, B–B `1.669(5) Å`, B–B–O `176.2(2)°`; `1b` `1.212(2) Å`, `1.660(2) Å`, `174.0(2)°`; `1c` `1.217(4) Å`, `1.659(5) Å`, `179.5(1)°`) and NBO/LUMO metrics (`1a` `+0.97`, `PhBO` `+1.09`) matched `SAN_EP001_MOLECULAR_VISUALIZATION_SPEC.json`.
- **Fallback Compliance**: Both SH11 and SH19 use only verified scalar cores + explicit `R` placeholder + `SCHEMATIC` disclosures, without fabricated ligand geometry.

## 3. Pilot Renders (`540×960`, `30 FPS`, `H.264`, `yuv420p`, `swangle`)

| Shot | Composition ID | Frames | Duration | Size (bytes) | Render Time | Speed | Peak System RAM | CPU Util |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `SH11` | `EP001-SH11-TripleBond` | `84/84` | `2.80 s` | `95,632` | `9,933 ms` | `8.46 FPS` | `1,993 MB` | `89.2%` |
| `SH19` | `EP001-SH19-PolarityCompare` | `105/105` | `3.50 s` | `184,916` | `18,780 ms` | `5.59 FPS` | `1,991 MB` | `94.5%` |

## 4. Visual & Scientific QA
- **Iteration 1 Issue Caught**: Initial `SH11` and `SH19` frames showed right/left atom edge clipping in `9:16` portrait and minor HUD proximity to the top polarity shell.
- **Iteration 2 Fix Verified**: Adjusted `SH11` camera distance (`z = 6.8 → 6.2 → 6.45`) and `SH19` locked camera (`z = 8.2`, `sharedScale = 0.56`, tier vertical offset `±1.0`). Re-inspected start/mid/end frames:
  - `SH11`: `B` (`#78B967`), `O` (`#D9484E`), `R` placeholder (`#8B7BA8` + ring), and all 3 parallel neutral-metallic bond cylinders resolve smoothly and remain cleanly framed.
  - `SH19`: All 4 atoms of `1a` (`R–B–B≡O`) and 3 atoms of `Transient R–B≡O` sit cleanly inside portrait safe margins at locked magnification/orientation, with zero HUD overlap and explicit `Symbolic surface only` + `CIF blocked` caveats.
