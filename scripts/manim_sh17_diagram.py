#!/usr/bin/env python3
"""
Render SH17 Manim Chemistry schematic reaction overview diagram (540x960 @ 30 FPS)
into public/manim/SAN_EP001_SH17_MANIM_540x960.mp4 for Remotion SH17 hybrid crossfade.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

SCENE_SOURCE = '''
from manim import *
from manim_chemistry import *

class SH17SynthesisDiagram(Scene):
    def construct(self):
        self.camera.background_color = "#070612"

        # Top schematic family cards (Diboracumulene + Carbonyl reagent)
        box1 = RoundedRectangle(corner_radius=0.18, width=3.8, height=2.2, color="#7CEFC8", fill_color="#101828", fill_opacity=0.85, stroke_width=2.5)
        lbl1_top = Text("Diboracumulene", font_size=24, color="#7CEFC8", weight=BOLD)
        lbl1_sub = Text("R–B=B–R family", font_size=22, color="#FAF4EC")
        g1 = VGroup(lbl1_top, lbl1_sub).arrange(DOWN, buff=0.18).move_to(box1)
        card1 = VGroup(box1, g1).shift(UP * 1.95)

        plus_txt = Text("+", font_size=36, color="#48D1FF", weight=BOLD).shift(UP * 0.52)

        box2 = RoundedRectangle(corner_radius=0.18, width=3.8, height=2.0, color="#F4B860", fill_color="#1A1526", fill_opacity=0.85, stroke_width=2.5)
        lbl2_top = Text("Carbonyl Reagent", font_size=24, color="#F4B860", weight=BOLD)
        lbl2_sub = Text("Ketone / amide O-source", font_size=20, color="#FAF4EC")
        g2 = VGroup(lbl2_top, lbl2_sub).arrange(DOWN, buff=0.18).move_to(box2)
        card2 = VGroup(box2, g2).shift(DOWN * 0.85)

        arrow = Arrow(start=DOWN * 2.0, end=DOWN * 2.95, color="#48D1FF", stroke_width=5, max_tip_length_to_length_ratio=0.3)

        box3 = RoundedRectangle(corner_radius=0.18, width=4.2, height=1.75, color="#9E6FA3", fill_color="#1B1230", fill_opacity=0.9, stroke_width=3)
        lbl3_top = Text("Borylenyl Oxoborane", font_size=23, color="#FAF4EC", weight=BOLD)
        lbl3_sub = Text("R–B–B≡O (1a–1c)", font_size=22, color="#78B967", weight=BOLD)
        g3 = VGroup(lbl3_top, lbl3_sub).arrange(DOWN, buff=0.15).move_to(box3)
        card3 = VGroup(box3, g3).shift(DOWN * 4.0)

        self.play(FadeIn(card1, shift=DOWN * 0.2), run_time=0.55)
        self.play(FadeIn(plus_txt), FadeIn(card2, shift=UP * 0.2), run_time=0.55)
        self.play(GrowArrow(arrow), FadeIn(card3, scale=0.94), run_time=0.75)
        self.wait(0.75)
'''


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    out_mp4 = repo_root / "public/manim/SAN_EP001_SH17_MANIM_540x960.mp4"
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    env = os.environ.copy()
    for candidate in Path(repo_root / "node_modules/.pnpm").glob("@remotion+compositor-*/node_modules/@remotion/*/ffmpeg"):
        env["PATH"] = f"{candidate.parent}:{env.get('PATH', '')}"
        break

    with tempfile.TemporaryDirectory() as td:
        sf = Path(td) / "sh17_diagram.py"
        sf.write_text(SCENE_SOURCE, encoding="utf-8")
        subprocess.run(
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
                str(sf),
                "SH17SynthesisDiagram",
            ],
            env=env,
            check=True,
        )
        mp4s = list((Path(td) / "media").rglob("*.mp4"))
        if not mp4s:
            raise RuntimeError("Manim did not produce an MP4")
        shutil.copy2(mp4s[0], out_mp4)
    print(f"Wrote Manim diagram: {out_mp4} ({out_mp4.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
