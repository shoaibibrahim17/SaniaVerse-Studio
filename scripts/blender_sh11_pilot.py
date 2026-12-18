#!/usr/bin/env python3
"""
Reusable Blender Python (bpy) Cinematic CGI Molecular Renderer for SaniaVerse Studio.
Renders SH11 (84 frames @ 30 FPS, 540x960) with Cycles CPU + OpenImageDenoise,
accurate SPEC atom colors, 3-point area lighting, macro DOF, and deterministic camera dolly.
"""

from __future__ import annotations

import json
import math
import os
import random
import resource
import subprocess
import sys
import time
from pathlib import Path

import bpy
from mathutils import Vector

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    Image = None


def srgb_hex_to_linear(hex_str: str) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))

    def to_lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (to_lin(r), to_lin(g), to_lin(b), 1.0)


def cubic_ease_in_out(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 4 * t * t * t if t < 0.5 else 1 - ((-2 * t + 2) ** 3) / 2


def cubic_ease_out(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1 - ((1 - t) ** 3)


def make_atom_material(name: str, hex_color: str, is_placeholder: bool = False) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb_hex_to_linear(hex_color)
    if is_placeholder:
        bsdf.inputs["Roughness"].default_value = 0.28
        bsdf.inputs["Metallic"].default_value = 0.2
        if "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = 0.65
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.35
    else:
        bsdf.inputs["Roughness"].default_value = 0.18
        bsdf.inputs["Metallic"].default_value = 0.05
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.8
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = 0.12
        if "Subsurface Weight" in bsdf.inputs:
            bsdf.inputs["Subsurface Weight"].default_value = 0.08
    return mat


def make_metal_bond_material(name: str) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb_hex_to_linear("#BCC8DA")
    bsdf.inputs["Metallic"].default_value = 0.82
    bsdf.inputs["Roughness"].default_value = 0.22
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.35
    return mat


def create_bond_cylinder(
    name: str,
    p1: Vector,
    p2: Vector,
    radius: float,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    vec = p2 - p1
    length = vec.length
    mid = (p1 + p2) * 0.5
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=radius, depth=length, location=mid)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(vec.normalized())
    obj.data.materials.append(mat)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def stamp_scientific_hud(frame_path: Path, frame_idx: int, total_frames: int) -> None:
    if Image is None:
        return
    im = Image.open(frame_path).convert("RGBA")
    overlay = Image.new("RGBA", im.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    w, h = im.size

    # Subtle top badge & bottom legend respecting 9:16 Shorts safe margins
    draw.rounded_rectangle([24, 52, w - 64, 146], radius=12, fill=(11, 8, 24, 180), outline=(135, 184, 255, 80), width=1)
    draw.text((38, 64), "SH11 • BLENDER CYCLES • SCHEMATIC R–B≡O", fill=(72, 209, 255, 255))
    draw.text((38, 86), "B≡O • Triple bond", fill=(250, 244, 236, 255))
    draw.text((38, 114), "Three cylinders represent bond order 3 (not physical rods)", fill=(167, 158, 194, 255))

    draw.rounded_rectangle([24, h - 178, w - 68, h - 144], radius=10, fill=(11, 8, 24, 175), outline=(255, 255, 255, 45), width=1)
    items = [("#78B967", "B (Boron)"), ("#D9484E", "O (Oxygen)"), ("#8B7BA8", "R (Placeholder)")]
    x_cur = 38
    for hex_c, label in items:
        r, g, b = int(hex_c[1:3], 16), int(hex_c[3:5], 16), int(hex_c[5:7], 16)
        draw.ellipse([x_cur, h - 166, x_cur + 10, h - 156], fill=(r, g, b, 255))
        draw.text((x_cur + 16, h - 167), label, fill=(250, 244, 236, 255))
        x_cur += 130
    draw.text((26, h - 134), f"Scalar B≡O ≈ 1.21 Å • Frame {frame_idx + 1}/{total_frames}", fill=(167, 158, 194, 230))

    out = Image.alpha_composite(im, overlay).convert("RGB")
    out.save(frame_path)


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    out_mp4 = repo_root / "projects/EP001_THE_IMPOSSIBLE_MOLECULE/previews/SAN_EP001_SH11_BLENDER_540x960.mp4"
    qa_json = repo_root / "projects/EP001_THE_IMPOSSIBLE_MOLECULE/qa/SAN_EP001_SH11_BLENDER_BENCHMARK.json"
    frames_dir = Path("/tmp/sv_blender_sh11_frames")
    frames_dir.mkdir(parents=True, exist_ok=True)
    for f in frames_dir.glob("*.png"):
        f.unlink()

    t_start = time.perf_counter()

    # Reset Blender scene cleanly
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 16
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2

    scene.render.resolution_x = 540
    scene.render.resolution_y = 960
    scene.render.resolution_percentage = 100
    scene.render.fps = 30
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"

    # Deep cosmic background world
    world = bpy.data.worlds.new("CosmicWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = srgb_hex_to_linear("#070612")
    bg.inputs["Strength"].default_value = 0.65

    # Molecule pivot centered around R-B≡O midpoint
    pivot = bpy.data.objects.new("MoleculePivot", None)
    bpy.context.collection.objects.link(pivot)

    pos_r = Vector((-1.52, 0.0, 0.0))
    pos_b = Vector((0.0, 0.0, 0.0))
    pos_o = Vector((1.21, 0.0, 0.0))
    center = (pos_r + pos_b + pos_o) / 3.0
    p_r, p_b, p_o = (pos_r - center) * 0.85, (pos_b - center) * 0.85, (pos_o - center) * 0.85

    mat_r = make_atom_material("Mat_R", "#8B7BA8", is_placeholder=True)
    mat_b = make_atom_material("Mat_B", "#78B967")
    mat_o = make_atom_material("Mat_O", "#D9484E")
    mat_bond = make_metal_bond_material("Mat_Bond")
    mat_tri = make_metal_bond_material("Mat_Bond_Triple")

    def add_sphere(name: str, loc: Vector, radius: float, mat: bpy.types.Material) -> bpy.types.Object:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=radius, location=loc)
        ob = bpy.context.active_object
        ob.name = name
        ob.parent = pivot
        ob.data.materials.append(mat)
        for poly in ob.data.polygons:
            poly.use_smooth = True
        return ob

    add_sphere("Atom_R", p_r, 0.42 * 0.85, mat_r)
    atom_b = add_sphere("Atom_B", p_b, 0.50 * 0.85, mat_b)
    add_sphere("Atom_O", p_o, 0.46 * 0.85, mat_o)

    # Placeholder ring on R
    bpy.ops.mesh.primitive_torus_add(major_radius=0.42 * 0.85 * 1.18, minor_radius=0.018, location=p_r, rotation=(math.pi / 2, 0, 0))
    ring_r = bpy.context.active_object
    ring_r.parent = pivot
    ring_r.data.materials.append(mat_bond)

    # R-B single bond
    rb_bond = create_bond_cylinder("Bond_R_B", p_r, p_b, 0.088 * 0.85, mat_bond)
    rb_bond.parent = pivot

    # B≡O triple bond cylinders (central + 2 flanking pi-order cylinders)
    bo_mid = (p_b + p_o) * 0.5
    bo_center = create_bond_cylinder("Bond_BO_Sigma", p_b, p_o, 0.048 * 0.85, mat_tri)
    bo_center.parent = pivot

    flank_a = create_bond_cylinder("Bond_BO_PiA", p_b, p_o, 0.042 * 0.85, mat_tri)
    flank_a.parent = pivot
    flank_b = create_bond_cylinder("Bond_BO_PiB", p_b, p_o, 0.042 * 0.85, mat_tri)
    flank_b.parent = pivot

    # Seeded microscopic depth motes
    rng = random.Random(11027)
    mote_mat = bpy.data.materials.new("MoteMat")
    mote_mat.use_nodes = True
    mote_bsdf = mote_mat.node_tree.nodes.get("Principled BSDF")
    mote_bsdf.inputs["Base Color"].default_value = srgb_hex_to_linear("#87B8FF")
    if "Emission Color" in mote_bsdf.inputs:
        mote_bsdf.inputs["Emission Color"].default_value = srgb_hex_to_linear("#5F8EE6")
        mote_bsdf.inputs["Emission Strength"].default_value = 0.65

    motes = []
    for idx in range(42):
        mx = (rng.random() - 0.5) * 6.5
        my = (rng.random() - 0.5) * 9.5
        mz = -1.2 - rng.random() * 4.0 if idx < 30 else 1.1 + rng.random() * 1.4
        mr = 0.02 + rng.random() * 0.038
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=mr, location=(mx, my, mz))
        m_obj = bpy.context.active_object
        m_obj.data.materials.append(mote_mat)
        motes.append((m_obj, mx, my, mz, rng.random() * math.pi * 2))

    # 3-Point Cinematic Area Lighting
    def add_area(name: str, loc: tuple[float, float, float], energy: float, size: float, color_hex: str, target: Vector) -> None:
        bpy.ops.object.light_add(type="AREA", location=loc)
        lt = bpy.context.active_object
        lt.name = name
        lt.data.energy = energy
        lt.data.size = size
        lt.data.color = srgb_hex_to_linear(color_hex)[:3]
        direction = (target - Vector(loc)).normalized()
        lt.rotation_mode = "QUATERNION"
        lt.rotation_quaternion = Vector((0, 0, -1)).rotation_difference(direction)

    add_area("KeyLight", (3.8, 4.5, 5.2), 260.0, 2.8, "#FFF8F0", Vector((0, 0, 0)))
    add_area("CyanRimLight", (-4.4, 2.0, -3.2), 180.0, 2.2, "#6CD8FF", Vector((0, 0, 0)))
    add_area("MauveFillLight", (2.5, -4.0, 2.4), 95.0, 3.0, "#B88CE6", Vector((0, 0, 0)))

    # Camera with DOF locked to Boron atom
    bpy.ops.object.camera_add(location=(-0.72, 0.42, 7.6))
    cam = bpy.context.active_object
    cam.name = "SH11Camera"
    cam.data.lens = 52.0
    cam.data.sensor_width = 36.0
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = atom_b
    cam.data.dof.aperture_fstop = 4.2
    scene.camera = cam

    total_frames = 84
    offset_dir = Vector((0.0, 0.94, 0.34)).normalized()

    for f in range(total_frames):
        t = f / max(1, total_frames - 1)
        eased = cubic_ease_in_out(t)
        cam_x = -0.68 + 1.36 * eased
        cam_y = 0.38 - 0.56 * eased
        cam_z = 7.45 - 0.55 * math.sin(math.pi * t)
        cam.location = (cam_x, cam_y, cam_z)
        direction = (Vector((-0.06, 0.0, 0.0)) - cam.location).normalized()
        cam.rotation_mode = "QUATERNION"
        cam.rotation_quaternion = Vector((0, 0, -1)).rotation_difference(direction)

        # Gentle molecule turn matching R3F
        pivot.rotation_euler = (0.14 - 0.2 * t, -0.18 + 0.4 * t, 0.05)

        # Triple bond cylinder reveal frames 8..50
        rev_t = cubic_ease_out((f - 8) / 42.0)
        spread = 0.125 * rev_t
        flank_a.location = bo_mid + offset_dir * spread
        flank_b.location = bo_mid - offset_dir * spread
        scale_xy = 0.25 + 0.75 * rev_t
        flank_a.scale = (scale_xy, scale_xy, 1.0)
        flank_b.scale = (scale_xy, scale_xy, 1.0)
        flank_a.hide_render = rev_t < 0.04
        flank_b.hide_render = rev_t < 0.04

        for m_obj, mx, my, mz, ph in motes:
            m_obj.location = (mx, my + math.sin(f * 0.04 + ph) * 0.12, mz)

        frame_file = frames_dir / f"frame_{f:04d}.png"
        scene.render.filepath = str(frame_file)
        bpy.ops.render.render(write_still=True)
        stamp_scientific_hud(frame_file, f, total_frames)

    # Encode MP4 using Remotion's bundled ffmpeg if system ffmpeg missing
    ffmpeg_bin = "ffmpeg"
    for candidate in Path(repo_root / "node_modules/.pnpm").glob("@remotion+compositor-*/node_modules/@remotion/*/ffmpeg"):
        ffmpeg_bin = str(candidate)
        break

    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            ffmpeg_bin,
            "-y",
            "-v",
            "error",
            "-framerate",
            "30",
            "-i",
            str(frames_dir / "frame_%04d.png"),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "18",
            str(out_mp4),
        ],
        check=True,
    )

    elapsed = time.perf_counter() - t_start
    peak_rss_kb = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    report = {
        "engine": f"Blender {bpy.app.version_string} (Cycles CPU)",
        "outputFile": str(out_mp4.relative_to(repo_root)),
        "bytes": out_mp4.stat().st_size,
        "frames": total_frames,
        "resolution": "540x960",
        "fps": 30,
        "samples": scene.cycles.samples,
        "renderTimeSec": round(elapsed, 2),
        "renderSpeedFps": round(total_frames / elapsed, 2),
        "peakRssMb": round(peak_rss_kb / 1024.0, 1),
    }
    qa_json.parent.mkdir(parents=True, exist_ok=True)
    qa_json.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
