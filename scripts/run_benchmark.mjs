import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import {
  ensureBrowser,
  getCompositions,
  renderMedia,
} from '@remotion/renderer';

const repoRoot = path.resolve(import.meta.dirname, '..');
const outDir = path.join(repoRoot, 'benchmarks-out');
const qaOutPath = path.join(
  repoRoot,
  'projects/EP001_THE_IMPOSSIBLE_MOLECULE/qa/phase00-benchmark.json',
);

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(path.dirname(qaOutPath), { recursive: true });

const glBackend = process.env.REMOTION_GL_BACKEND || 'angle';

function readProcPeakRssKb() {
  try {
    const status = fs.readFileSync('/proc/self/status', 'utf8');
    const match = status.match(/^VmHWM:\s+(\d+)\s+kB/m);
    return match ? Number(match[1]) : null;
  } catch {
    return null;
  }
}

function probeVideo(filePath) {
  const raw = execFileSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-count_frames',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=codec_name,width,height,nb_read_frames,r_frame_rate,duration',
      '-print_format',
      'json',
      filePath,
    ],
    { encoding: 'utf8' },
  );
  return JSON.parse(raw);
}

async function main() {
  const startWall = performance.now();
  console.log(`Ensuring browser (gl=${glBackend})...`);
  await ensureBrowser();

  console.log('Bundling Remotion entry...');
  const bundleStart = performance.now();
  const serveUrl = await bundle({
    entryPoint: path.join(repoRoot, 'src/index.ts'),
  });
  const bundleMs = Math.round(performance.now() - bundleStart);

  const compositions = await getCompositions(serveUrl, {
    chromiumOptions: {
      gl: glBackend,
    },
  });

  const targets = ['TestAMotion', 'TestBMolecule'];
  const results = [];

  for (const id of targets) {
    const comp = compositions.find((c) => c.id === id);
    if (!comp) {
      throw new Error(`Composition ${id} not found`);
    }

    const outputLocation = path.join(outDir, `${id}.mp4`);
    const cpuBefore = process.cpuUsage();
    const loadBefore = os.loadavg();
    const t0 = performance.now();
    let maxRssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));

    await renderMedia({
      composition: comp,
      serveUrl,
      codec: 'h264',
      outputLocation,
      chromiumOptions: {
        gl: glBackend,
      },
      onProgress: () => {
        const rssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
        if (rssMb > maxRssMb) maxRssMb = rssMb;
      },
    });

    const elapsedMs = Math.round(performance.now() - t0);
    const cpuDelta = process.cpuUsage(cpuBefore);
    const loadAfter = os.loadavg();
    const stat = fs.statSync(outputLocation);
    const probe = probeVideo(outputLocation);
    const s0 = probe.streams?.[0] || {};

    results.push({
      id,
      outputFile: path.relative(repoRoot, outputLocation),
      bytes: stat.size,
      renderTimeMs: elapsedMs,
      renderSpeedFps: Number(((comp.durationInFrames / elapsedMs) * 1000).toFixed(2)),
      nodePeakRssMb: maxRssMb,
      procVmHwmKb: readProcPeakRssKb(),
      nodeCpuUserMs: Math.round(cpuDelta.user / 1000),
      nodeCpuSystemMs: Math.round(cpuDelta.system / 1000),
      loadAvgBefore: loadBefore,
      loadAvgAfter: loadAfter,
      glBackend,
      ffprobeStream: s0,
      frameCountMatches: Number(s0.nb_read_frames) === comp.durationInFrames,
    });
  }

  const report = {
    generatedAtUtc: new Date().toISOString(),
    host: {
      platform: os.platform(),
      arch: os.arch(),
      cpus: os.cpus().length,
      cpuModel: os.cpus()[0]?.model || 'unknown',
      totalMemMb: Math.round(os.totalmem() / (1024 * 1024)),
      freeMemMb: Math.round(os.freemem() / (1024 * 1024)),
      nodeVersion: process.version,
    },
    glBackend,
    bundleTimeMs: bundleMs,
    totalWallMs: Math.round(performance.now() - startWall),
    benchmarks: results,
  };

  fs.writeFileSync(qaOutPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
