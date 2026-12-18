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
const exportsDir = path.join(
  repoRoot,
  'projects/EP001_THE_IMPOSSIBLE_MOLECULE/exports',
);
const qaOutPath = path.join(
  repoRoot,
  'projects/EP001_THE_IMPOSSIBLE_MOLECULE/qa/SAN_EP001_FINAL_1080P_RENDER_METRICS.json',
);

fs.mkdirSync(exportsDir, { recursive: true });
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

async function main() {
  const startWall = performance.now();
  await ensureBrowser();

  const serveUrl = await bundle({
    entryPoint: path.join(repoRoot, 'src/index.ts'),
  });

  const compositions = await getCompositions(serveUrl, {
    chromiumOptions: { gl: glBackend },
  });

  const comp = compositions.find((c) => c.id === 'EP001-FinalMaster-1080p');
  if (!comp) throw new Error('Missing composition: EP001-FinalMaster-1080p');

  const outPath = path.join(exportsDir, 'SAN_EP001_MASTER_1X_1080x1920.mp4');
  const t0 = performance.now();
  let peakRssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));

  await renderMedia({
    composition: comp,
    serveUrl,
    codec: 'h264',
    crf: 16,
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
  const report = {
    generatedAtUtc: new Date().toISOString(),
    glBackend,
    cpus: os.cpus().length,
    compositionId: 'EP001-FinalMaster-1080p',
    file: path.relative(repoRoot, outPath),
    bytes: fs.statSync(outPath).size,
    expectedFrames: 2798,
    actualFrames: Number(s0.nb_read_frames),
    frameCountMatches: Number(s0.nb_read_frames) === 2798,
    renderTimeMs: elapsedMs,
    renderSpeedFps: Number(((comp.durationInFrames / elapsedMs) * 1000).toFixed(2)),
    nodePeakRssMb: peakRssMb,
    ffprobeStream: s0,
    totalWallMs: Math.round(performance.now() - startWall),
  };
  fs.writeFileSync(qaOutPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(`Rendered EP001-FinalMaster-1080p: ${s0.nb_read_frames}/2798 frames in ${(elapsedMs / 1000).toFixed(2)}s`);
  return 0;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
