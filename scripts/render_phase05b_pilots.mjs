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
const previewDir = path.join(
  repoRoot,
  'projects/EP001_THE_IMPOSSIBLE_MOLECULE/previews',
);
const qaOutPath = path.join(
  repoRoot,
  'projects/EP001_THE_IMPOSSIBLE_MOLECULE/qa/SAN_EP001_PHASE05B_R3F_BENCHMARK.json',
);

fs.mkdirSync(previewDir, { recursive: true });
fs.mkdirSync(path.dirname(qaOutPath), { recursive: true });

const glBackend = process.env.REMOTION_GL_BACKEND || 'swangle';

function resolveCompositorBin(name) {
  const probe = spawnSync('which', [name], { encoding: 'utf8' });
  if (probe.status === 0 && probe.stdout.trim()) {
    return probe.stdout.trim();
  }
  const pnpmDir = path.join(repoRoot, 'node_modules/.pnpm');
  if (fs.existsSync(pnpmDir)) {
    for (const entry of fs.readdirSync(pnpmDir)) {
      if (entry.startsWith('@remotion+compositor-')) {
        const pkgName = entry.split('@remotion+')[1].split('@')[0];
        const candidate = path.join(
          pnpmDir,
          entry,
          'node_modules/@remotion',
          pkgName,
          name,
        );
        if (fs.existsSync(candidate)) {
          return candidate;
        }
      }
    }
  }
  throw new Error(`Unable to locate ${name} binary`);
}

const ffprobeBin = resolveCompositorBin('ffprobe');

function readProcPeakRssKb() {
  try {
    const status = fs.readFileSync('/proc/self/status', 'utf8');
    const match = status.match(/^VmHWM:\s+(\d+)\s+kB/m);
    return match ? Number(match[1]) : null;
  } catch {
    return null;
  }
}

function readSystemMemUsedMb() {
  try {
    const meminfo = fs.readFileSync('/proc/meminfo', 'utf8');
    const total = Number(meminfo.match(/^MemTotal:\s+(\d+)/m)?.[1] || 0);
    const avail = Number(meminfo.match(/^MemAvailable:\s+(\d+)/m)?.[1] || 0);
    return Math.round((total - avail) / 1024);
  } catch {
    return Math.round((os.totalmem() - os.freemem()) / (1024 * 1024));
  }
}

function readCpuTotals() {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    idle += cpu.times.idle;
    total +=
      cpu.times.user +
      cpu.times.nice +
      cpu.times.sys +
      cpu.times.idle +
      cpu.times.irq;
  }
  return { idle, total };
}

function probeVideo(filePath) {
  const raw = execFileSync(
    ffprobeBin,
    [
      '-v',
      'error',
      '-count_frames',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=codec_name,width,height,nb_read_frames,r_frame_rate,duration,pix_fmt',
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
  const browserRes = await ensureBrowser();

  const bundleStart = performance.now();
  const serveUrl = await bundle({
    entryPoint: path.join(repoRoot, 'src/index.ts'),
  });
  const bundleMs = Math.round(performance.now() - bundleStart);

  const compositions = await getCompositions(serveUrl, {
    chromiumOptions: { gl: glBackend },
  });

  const pilots = [
    {
      id: 'EP001-SH11-TripleBond',
      filename: 'SAN_EP001_SH11_R3F_ENHANCED_540x960.mp4',
      expectedFrames: 84,
    },
    {
      id: 'EP001-SH19-PolarityCompare',
      filename: 'SAN_EP001_SH19_ENHANCED_540x960.mp4',
      expectedFrames: 105,
    },
  ];

  const results = [];

  for (const target of pilots) {
    const comp = compositions.find((c) => c.id === target.id);
    if (!comp) {
      throw new Error(`Composition ${target.id} not found`);
    }

    const outputLocation = path.join(previewDir, target.filename);
    const cpuBefore = process.cpuUsage();
    const sysCpuBefore = readCpuTotals();
    const baselineMemMb = readSystemMemUsedMb();
    let peakSysMemUsedMb = baselineMemMb;
    let peakNodeRssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
    const t0 = performance.now();

    const sampler = setInterval(() => {
      const sysUsed = readSystemMemUsedMb();
      if (sysUsed > peakSysMemUsedMb) peakSysMemUsedMb = sysUsed;
      const rssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
      if (rssMb > peakNodeRssMb) peakNodeRssMb = rssMb;
    }, 200);

    try {
      await renderMedia({
        composition: comp,
        serveUrl,
        codec: 'h264',
        outputLocation,
        chromiumOptions: { gl: glBackend },
        onProgress: () => {
          const sysUsed = readSystemMemUsedMb();
          if (sysUsed > peakSysMemUsedMb) peakSysMemUsedMb = sysUsed;
          const rssMb = Math.round(process.memoryUsage().rss / (1024 * 1024));
          if (rssMb > peakNodeRssMb) peakNodeRssMb = rssMb;
        },
      });
    } finally {
      clearInterval(sampler);
    }

    const elapsedMs = Math.round(performance.now() - t0);
    const cpuDelta = process.cpuUsage(cpuBefore);
    const sysCpuAfter = readCpuTotals();
    const totalDelta = Math.max(1, sysCpuAfter.total - sysCpuBefore.total);
    const idleDelta = Math.max(0, sysCpuAfter.idle - sysCpuBefore.idle);
    const systemCpuUtilizationPct = Number(
      (((totalDelta - idleDelta) / totalDelta) * 100).toFixed(1),
    );
    const stat = fs.statSync(outputLocation);
    const probe = probeVideo(outputLocation);
    const s0 = probe.streams?.[0] || {};

    results.push({
      compositionId: target.id,
      outputFile: path.relative(repoRoot, outputLocation),
      bytes: stat.size,
      expectedFrames: target.expectedFrames,
      actualFrames: Number(s0.nb_read_frames),
      frameCountMatches: Number(s0.nb_read_frames) === target.expectedFrames,
      renderTimeMs: elapsedMs,
      renderSpeedFps: Number(((comp.durationInFrames / elapsedMs) * 1000).toFixed(2)),
      nodePeakRssMb: peakNodeRssMb,
      procVmHwmKb: readProcPeakRssKb(),
      systemMemBaselineMb: baselineMemMb,
      systemMemPeakUsedMb: peakSysMemUsedMb,
      systemCpuUtilizationPct,
      nodeCpuUserMs: Math.round(cpuDelta.user / 1000),
      nodeCpuSystemMs: Math.round(cpuDelta.system / 1000),
      ffprobeStream: s0,
    });
  }

  const report = {
    generatedAtUtc: new Date().toISOString(),
    engine: 'Remotion 4.0.550 + React Three Fiber 9.8.2 + @react-three/postprocessing 3.2.2',
    host: {
      platform: os.platform(),
      arch: os.arch(),
      cpus: os.cpus().length,
      cpuModel: os.cpus()[0]?.model || 'unknown',
      totalMemMb: Math.round(os.totalmem() / (1024 * 1024)),
      nodeVersion: process.version,
    },
    browserPath: browserRes.path,
    glBackend,
    bundleTimeMs: bundleMs,
    totalWallMs: Math.round(performance.now() - startWall),
    pilots: results,
  };

  fs.writeFileSync(qaOutPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
