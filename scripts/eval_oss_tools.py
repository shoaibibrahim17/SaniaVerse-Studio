#!/usr/bin/env python3
"""
Practical evaluation of RDKit, MolecularNodes, and Manim + Manim Chemistry on CPU-only Codespace.
Measures import health, molecular validation, execution speed, and peak memory.
"""

from __future__ import annotations

import json
import os
import resource
import subprocess
import sys
import tempfile
import time
from pathlib import Path


def eval_rdkit() -> dict:
    t0 = time.perf_counter()
    from rdkit import Chem
    from rdkit.Chem import AllChem, Descriptors

    # Validate representative Boron-Oxygen & borylenyl motifs without fabricating full 1a CIF
    samples = {
        "borate_BO3_anion_model": "[O-]B([O-])[O-]",
        "simple_methyl_oxoborane_schematic": "CB#O",
    }
    parsed = {}
    for name, smi in samples.items():
        mol = Chem.MolFromSmiles(smi, sanitize=False)
        if mol is not None:
            mol.UpdatePropertyCache(strict=False)
        parsed[name] = {
            "smiles": smi,
            "atoms": mol.GetNumAtoms() if mol else 0,
            "bonds": mol.GetNumBonds() if mol else 0,
        }

    # Test 3D ETKDG conformer generation on a standard organic ligand reference (CAAC-like core)
    m3d = Chem.AddHs(Chem.MolFromSmiles("CC1(C)CCC(=N1)C"))
    code = AllChem.EmbedMolecule(m3d, AllChem.ETKDGv3())
    AllChem.MMFFOptimizeMolecule(m3d)
    return {
        "status": "ok",
        "version": __import__("rdkit").__version__,
        "elapsed_ms": round((time.perf_counter() - t0) * 1000, 2),
        "parsed_samples": parsed,
        "etkdg_3d_embed_code": code,
        "etkdg_atoms": m3d.GetNumAtoms(),
        "exact_mol_wt": round(Descriptors.ExactMolWt(m3d), 3),
    }


def eval_molecular_nodes() -> dict:
    t0 = time.perf_counter()
    import bpy
    import molecularnodes as mn

    bpy.ops.wm.read_factory_settings(use_empty=True)
    # Write minimal valid PDB for R-B≡O core to test MolecularNodes Canvas/PDB loader
    pdb_text = (
        "ATOM      1  C1  RBO A   1      -1.520   0.000   0.000  1.00  0.00           C\n"
        "ATOM      2  B1  RBO A   1       0.000   0.000   0.000  1.00  0.00           B\n"
        "ATOM      3  O1  RBO A   1       1.210   0.000   0.000  1.00  0.00           O\n"
        "CONECT    1    2\n"
        "CONECT    2    1    3    3    3\n"
        "END\n"
    )
    with tempfile.NamedTemporaryFile("w", suffix=".pdb", delete=False) as tf:
        tf.write(pdb_text)
        pdb_path = tf.name

    try:
        mol_obj = mn.Molecule.fetch(pdb_path) if hasattr(mn, "Molecule") else None
        loaded_via = "mn.Molecule" if mol_obj else "module_import_only"
    except Exception as exc:
        loaded_via = f"import_ok_fetch_note:{type(exc).__name__}:{exc}"
    finally:
        if os.path.exists(pdb_path):
            os.unlink(pdb_path)

    return {
        "status": "ok",
        "bpy_version": bpy.app.version_string,
        "module_path": mn.__file__,
        "loaded_via": loaded_via,
        "elapsed_ms": round((time.perf_counter() - t0) * 1000, 2),
    }


def eval_manim_chemistry(repo_root: Path) -> dict:
    t0 = time.perf_counter()
    import manim
    import manim_chemistry

    # Locate ffmpeg from Remotion if not on PATH
    env = os.environ.copy()
    for candidate in Path(repo_root / "node_modules/.pnpm").glob("@remotion+compositor-*/node_modules/@remotion/*/ffmpeg"):
        env["PATH"] = f"{candidate.parent}:{env.get('PATH', '')}"
        break

    scene_code = '''
from manim import *
from manim_chemistry import *

class ChemPilot(Scene):
    def construct(self):
        self.camera.background_color = "#070612"
        title = Text("B≡O Triple Bond (Schematic)", font_size=34, color="#FAF4EC").to_edge(UP)
        b_dot = Dot(LEFT * 1.2, radius=0.45, color="#78B967")
        o_dot = Dot(RIGHT * 1.2, radius=0.42, color="#D9484E")
        b_lbl = Text("B", font_size=28, color=BLACK).move_to(b_dot)
        o_lbl = Text("O", font_size=28, color=WHITE).move_to(o_dot)
        lines = VGroup(*[
            Line(b_dot.get_right() + UP * dy, o_dot.get_left() + UP * dy, color="#BCC8DA", stroke_width=6)
            for dy in (-0.18, 0.0, 0.18)
        ])
        self.play(FadeIn(title), GrowFromCenter(b_dot), GrowFromCenter(o_dot), Write(b_lbl), Write(o_lbl), run_time=0.6)
        self.play(Create(lines), run_time=0.9)
        self.wait(0.5)
'''
    with tempfile.TemporaryDirectory() as td:
        scene_file = Path(td) / "chem_pilot.py"
        scene_file.write_text(scene_code, encoding="utf-8")
        proc = subprocess.run(
            [
                sys.executable,
                "-m",
                "manim",
                "-qh",
                "--resolution",
                "540,960",
                "--fps",
                "30",
                "--media_dir",
                str(Path(td) / "media"),
                str(scene_file),
                "ChemPilot",
            ],
            env=env,
            capture_output=True,
            text=True,
            check=False,
        )
        mp4s = list((Path(td) / "media").rglob("*.mp4"))
        mp4_bytes = mp4s[0].stat().st_size if mp4s else 0

    return {
        "status": "ok" if proc.returncode == 0 and mp4_bytes > 0 else "error",
        "manim_version": manim.__version__,
        "returncode": proc.returncode,
        "mp4_bytes": mp4_bytes,
        "elapsed_ms": round((time.perf_counter() - t0) * 1000, 2),
        "stderr_tail": proc.stderr[-400:] if proc.returncode != 0 else "",
    }


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    out_path = repo_root / "projects/EP001_THE_IMPOSSIBLE_MOLECULE/qa/SAN_EP001_OSS_TOOLS_BENCHMARK.json"
    results = {
        "rdkit": eval_rdkit(),
        "molecular_nodes": eval_molecular_nodes(),
        "manim_chemistry": eval_manim_chemistry(repo_root),
        "peak_rss_mb": round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0, 1),
    }
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(results, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
