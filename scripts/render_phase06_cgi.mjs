import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import {
  ensureBrowser,
  getCompositions,
  renderMedia,
} from '@remotion/renderer';

const repoRoot = path.resolve(import.meta.dirname, '..');
const shotsDir = path.join(
  repoRoot,
  'projects/EP001_THE_IMPOSSIBLE_MOLECULE/previews/shots',
);
const previewDir = path.join(
  repoRoot,
  'projects/EP001_THE_IMPOSSIBLE_MOLECULE/previews',
);
const qaOutPath = path.join(
  repoRoot,
  'projects/EP001_THE_IMPOSSIBLE_MOLECULE/qa/SAN_EP001_PHASE06_CGI_BENCHMARK.json',
);

fs.mkdirSync(shotsDir, { recursive: true });
fs.mkdirSync(previewDir, { recursive: true });
fs.mkdirSync(path.dirname(qaOutPath), { recursive: true });

const glBackend = process.env.REMOTION_GL_BACKEND || 'swangle';

function resolveFfprobe() {
  const probe = spawnSync('which', ['ffprobe'], { encoding: 'utf8' });
  if (probe.status === 0 && probe.stdout.trim()) return probe.stdout.trim();
  const pnpmDir = path.join(repoRoot, 'node_modules/.pnpm');
  if (fs.existsSync(pnpmDir)) {
    for (const entry of fs.readdirSync(pnpmDir)) {
      if (entry.startsWith('@remotion+compositor-')) {
        const pkgName = entry.split('@remotion+')[1].split('@')[0];
        const candidate = path.join(pnpmDir, entry, 'node_modules/@remotion', pkgName, 'ffprobe');
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  throw new Error('Unable to locate ffprobe');
}

const ffprobeBin = resolveFfprobe();

function probeVideo(filePath) {
  const raw = execFileSync(
    ffprobeBin,
    [
      '-v', 'error', '-count_frames', '-select_streams', 'v:0',
      '-show_entries', 'stream=codec_name,width,height,nb_read_frames,r_frame_rate,duration,pix_fmt',
      '-print_format', 'json', filePath,
    ],
    { encoding: 'utf8' },
  );
  return JSON.parse(raw);
}

const TARGET_SHOTS = [
  { id: 'EP001-SH01-MacroHook', file: 'SAN_EP001_SH01_R3F_540x960.mp4', expectedFrames: 66 },
  { id: 'EP001-SH02-ReactivityEncounter', file: 'SAN_EP001_SH02_R3F_540x960.mp4', expectedFrames: 96 },
  { id: 'EP001-SH09-AtomIntro', file: 'SAN_EP001_SH09_R3F_540x960.mp4', expectedFrames: 93 },
  { id: 'EP001-SH10-BorateMotif', file: 'SAN_EP001_SH10_R3F_540x960.mp4', expectedFrames: 117 },
  { id: 'EP001-SH11-TripleBond', file: 'SAN_EP001_SH11_R3F_FIXED_540x960.mp4', expectedFrames: 84 },
  { id: 'EP001-SH12-OxoboraneOrbit', file: 'SAN_EP001_SH12_R3F_540x960.mp4', expectedFrames: 129 },
  { id: 'EP001-SH14-PolarityField', file: 'SAN_EP001_SH14_R3F_540x960.mp4', expectedFrames: 138 },
  { id: 'EP001-SH15-ReactivityFreeze', file: 'SAN_EP001_SH15_R3F_540x960.mp4', expectedFrames: 138 },
  { id: 'EP001-SH17-SynthesisOverview', file: 'SAN_EP001_SH17_HYBRID_MANIM_R3F_540x960.mp4', expectedFrames: 108 },
  { id: 'EP001-SH18-BorylenylHighlight', file: 'SAN_EP001_SH18_R3F_540x960.mp4', expectedFrames: 102 },
  { id: 'EP001-SH19-PolarityCompare', file: 'SAN_EP001_SH19_ENLARGED_540x960.mp4', expectedFrames: 105 },
  { id: 'EP001-SH21-CompoundTrio', file: 'SAN_EP001_SH21_R3F_540x960.mp4', expectedFrames: 72 },
  { id: 'EP001-SH22-CrystalLattice', file: 'SAN_EP001_SH22_LATTICE_540x960.mp4', expectedFrames: 132 },
  { id: 'EP001-CGI-MasterPreview', file: 'SAN_EP001_PHASE06_CGI_MASTER_540x960.mp4', expectedFrames: 2798, isMaster: true },
];

async function main() {
  const startWall = performance.now();
  await ensureBrowser();

  const serveUrl = await bundle({
    entryPoint: path.join(repoRoot, 'src/index.ts'),
  });

  const compositions = await getCompositions(serveUrl, {
    chromiumOptions: { gl: glBackend },
  });

  const results = [];
  for (const target of TARGET_SHOTS) {
    const comp = compositions.find((c) => c.id === target.id);
    if (!comp) throw new Error(`Missing composition: ${target.id}`);

    const outPath = path.join(target.isMaster ? previewDir : shotsDir, target.file);
    const t0 = performance.now();
    let peakRssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));

    await renderMedia({
      composition: comp,
      serveUrl,
      codec: 'h264',
      outputLocation: outPath,
      chromiumOptions: { gl: glBackend },
      onProgress: () => {
        const rss = Math.round(process.memoryUsage().rss / (1024 * 1024));
        if (rss > peakRssMb) peakRssMb = rss;
      },
    });

    const elapsedMs = Math.round(performance.now() - t0);
    const probe = probeVideo(outPath);
    const s0 = probe.streams?.[0] || {};
    results.push({
      id: target.id,
      file: path.relative(repoRoot, outPath),
      bytes: fs.statSync(outPath).size,
      expectedFrames: target.expectedFrames,
      actualFrames: Number(s0.nb_read_frames),
      frameCountMatches: Number(s0.nb_read_frames) === target.expectedFrames,
      renderTimeMs: elapsedMs,
      renderSpeedFps: Number(((comp.durationInFrames / elapsedMs) * 1000).toFixed(2)),
      nodePeakRssMb: peakRssMb,
      ffprobeStream: s0,
    });
    console.log(`Rendered ${target.id}: ${s0.nb_read_frames}/${target.expectedFrames} frames in ${(elapsedMs / 1000).toFixed(2)}s`);
  }

  const report = {
    generatedAtUtc: new Date().toISOString(),
    glBackend,
    cpus: os.cpus().length,
    totalWallMs: Math.round(performance.now() - startWall),
    renders: results,
  };
  fs.writeFileSync(qaOutPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  return 0;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
