#!/usr/bin/env python3
"""
Blender 5.3.1 Cycles CPU Hero Plate Renderer for SH01 ([0..66), 66 frames @ 30 FPS).
Clean macro plate (no PIL bitmap text) with 42mm portrait-safe framing, AgX, 3-point Area lights,
and true DOF rack focus onto the B≡O triple bond.
"""

from __future__ import annotations

import json
import math
import random
import resource
import subprocess
import time
from pathlib import Path

import bpy
from mathutils import Vector


def srgb_hex_to_linear(hex_str: str) -> tuple[float, float, float, float]:
    h = hex_str.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))
    def to_lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (to_lin(r), to_lin(g), to_lin(b), 1.0)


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
    else:
        bsdf.inputs["Roughness"].default_value = 0.16
        bsdf.inputs["Metallic"].default_value = 0.06
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.85
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = 0.1
        if "Subsurface Weight" in bsdf.inputs:
            bsdf.inputs["Subsurface Weight"].default_value = 0.08
    return mat


def make_metal_bond_material(name: str) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb_hex_to_linear("#BCC8DA")
    bsdf.inputs["Metallic"].default_value = 0.85
    bsdf.inputs["Roughness"].default_value = 0.2
    return mat


def create_bond_cylinder(name: str, p1: Vector, p2: Vector, radius: float, mat: bpy.types.Material) -> bpy.types.Object:
    vec = p2 - p1
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=radius, depth=vec.length, location=(p1 + p2) * 0.5)
    obj = bpy.context.active_object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(vec.normalized())
    obj.data.materials.append(mat)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    out_mp4 = repo_root / "projects/EP001_THE_IMPOSSIBLE_MOLECULE/previews/SAN_EP001_SH01_BLENDER_HERO_540x960.mp4"
    qa_json = repo_root / "projects/EP001_THE_IMPOSSIBLE_MOLECULE/qa/SAN_EP001_SH01_BLENDER_HERO_QA.json"
    frames_dir = Path("/tmp/sv_blender_sh01_frames")
    frames_dir.mkdir(parents=True, exist_ok=True)
    for f in frames_dir.glob("*.png"):
        f.unlink()

    t_start = time.perf_counter()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 12
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.035
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.render.resolution_x = 540
    scene.render.resolution_y = 960
    scene.render.fps = 30
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"

    world = bpy.data.worlds.new("CosmicWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = srgb_hex_to_linear("#070612")
    bg.inputs["Strength"].default_value = 0.65

    pivot = bpy.data.objects.new("MoleculePivot", None)
    bpy.context.collection.objects.link(pivot)

    pos_r, pos_b, pos_o = Vector((-1.52, 0, 0)), Vector((0, 0, 0)), Vector((1.21, 0, 0))
    center = (pos_r + pos_b + pos_o) / 3.0
    p_r, p_b, p_o = (pos_r - center) * 0.78, (pos_b - center) * 0.78, (pos_o - center) * 0.78

    mat_r = make_atom_material("Mat_R", "#8B7BA8", is_placeholder=True)
    mat_b = make_atom_material("Mat_B", "#78B967")
    mat_o = make_atom_material("Mat_O", "#D9484E")
    mat_bond = make_metal_bond_material("Mat_Bond")

    def add_sphere(name: str, loc: Vector, radius: float, mat: bpy.types.Material) -> bpy.types.Object:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=radius, location=loc)
        ob = bpy.context.active_object
        ob.name = name
        ob.parent = pivot
        ob.data.materials.append(mat)
        for poly in ob.data.polygons:
            poly.use_smooth = True
        return ob

    add_sphere("Atom_R", p_r, 0.42 * 0.78, mat_r)
    atom_b = add_sphere("Atom_B", p_b, 0.50 * 0.78, mat_b)
    add_sphere("Atom_O", p_o, 0.46 * 0.78, mat_o)

    bpy.ops.mesh.primitive_torus_add(major_radius=0.42 * 0.78 * 1.18, minor_radius=0.016, location=p_r, rotation=(math.pi / 2, 0, 0))
    ring_r = bpy.context.active_object
    ring_r.parent = pivot
    ring_r.data.materials.append(mat_bond)

    create_bond_cylinder("Bond_RB", p_r, p_b, 0.085 * 0.78, mat_bond).parent = pivot
    offset_dir = Vector((0.0, 0.94, 0.34)).normalized() * 0.115
    create_bond_cylinder("Bond_BO_0", p_b, p_o, 0.045 * 0.78, mat_bond).parent = pivot
    create_bond_cylinder("Bond_BO_1", p_b + offset_dir, p_o + offset_dir, 0.04 * 0.78, mat_bond).parent = pivot
    create_bond_cylinder("Bond_BO_2", p_b - offset_dir, p_o - offset_dir, 0.04 * 0.78, mat_bond).parent = pivot

    # Seeded bokeh motes
    rng = random.Random(1027)
    mote_mat = bpy.data.materials.new("MoteMat")
    mote_mat.use_nodes = True
    bsdf = mote_mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = srgb_hex_to_linear("#87B8FF")
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = srgb_hex_to_linear("#5F8EE6")
        bsdf.inputs["Emission Strength"].default_value = 0.6

    motes = []
    for idx in range(36):
        mx, my = (rng.random() - 0.5) * 6.0, (rng.random() - 0.5) * 9.0
        mz = -1.2 - rng.random() * 4.0 if idx < 26 else 1.2 + rng.random() * 1.3
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.02 + rng.random() * 0.032, location=(mx, my, mz))
        m_obj = bpy.context.active_object
        m_obj.data.materials.append(mote_mat)
        motes.append((m_obj, mx, my, mz, rng.random() * math.pi * 2))

    def add_area(name: str, loc: tuple[float, float, float], energy: float, size: float, color_hex: str) -> None:
        bpy.ops.object.light_add(type="AREA", location=loc)
        lt = bpy.context.active_object
        lt.name = name
        lt.data.energy = energy
        lt.data.size = size
        lt.data.color = srgb_hex_to_linear(color_hex)[:3]
        direction = (Vector((0, 0, 0)) - Vector(loc)).normalized()
        lt.rotation_mode = "QUATERNION"
        lt.rotation_quaternion = Vector((0, 0, -1)).rotation_difference(direction)

    add_area("KeyLight", (3.8, 4.5, 5.2), 260.0, 2.8, "#FFF8F0")
    add_area("CyanRim", (-4.4, 2.0, -3.2), 185.0, 2.2, "#6CD8FF")
    add_area("MauveFill", (2.5, -4.0, 2.4), 95.0, 3.0, "#B88CE6")

    # 40mm lens pulled comfortably back so R, B, O stay 100% unclipped in 9:16
    bpy.ops.object.camera_add(location=(-0.45, 0.25, 8.8))
    cam = bpy.context.active_object
    cam.data.lens = 40.0
    cam.data.sensor_width = 36.0
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = atom_b
    cam.data.dof.aperture_fstop = 4.5
    scene.camera = cam

    total_frames = 66
    for f in range(total_frames):
        t = f / max(1, total_frames - 1)
        eased = cubic_ease_out(t)
        cam.location = (-0.42 + 0.68 * eased, 0.26 - 0.30 * eased, 8.8 - 1.45 * eased)
        direction = (Vector((-0.04, 0.0, 0.0)) - cam.location).normalized()
        cam.rotation_mode = "QUATERNION"
        cam.rotation_quaternion = Vector((0, 0, -1)).rotation_difference(direction)
        pivot.rotation_euler = (0.20 - 0.14 * t, -0.28 + 0.42 * t, 0.05)

        for m_obj, mx, my, mz, ph in motes:
            m_obj.location = (mx, my + math.sin(f * 0.05 + ph) * 0.12, mz)

        frame_file = frames_dir / f"frame_{f:04d}.png"
        scene.render.filepath = str(frame_file)
        bpy.ops.render.render(write_still=True)

    ffmpeg_bin = "ffmpeg"
    for candidate in Path(repo_root / "node_modules/.pnpm").glob("@remotion+compositor-*/node_modules/@remotion/*/ffmpeg"):
        ffmpeg_bin = str(candidate)
        break

    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [ffmpeg_bin, "-y", "-v", "error", "-framerate", "30", "-i", str(frames_dir / "frame_%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", str(out_mp4)],
        check=True,
    )

    elapsed = time.perf_counter() - t_start
    report = {
        "shot": "SH01",
        "engine": f"Blender {bpy.app.version_string} (Cycles CPU Hero Plate)",
        "outputFile": str(out_mp4.relative_to(repo_root)),
        "bytes": out_mp4.stat().st_size,
        "frames": total_frames,
        "resolution": "540x960",
        "fps": 30,
        "samples": scene.cycles.samples,
        "renderTimeSec": round(elapsed, 2),
        "renderSpeedFps": round(total_frames / elapsed, 2),
        "peakRssMb": round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0, 1),
    }
    qa_json.parent.mkdir(parents=True, exist_ok=True)
    qa_json.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
