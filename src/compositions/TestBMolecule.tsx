import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { METHANE_SCIENTIFIC_BENCHMARK } from '../chemistry/molecules';
import { MoleculeScene } from '../three/MoleculeScene';
import { SANIAVERSE_THEME } from '../theme/tokens';
import { smoothSpring } from '../animation/deterministic';

export const TestBMolecule: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = smoothSpring(frame, fps, 6, 16);
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 15, durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: SANIAVERSE_THEME.colors.cosmicBg,
        fontFamily: SANIAVERSE_THEME.typography.display,
        opacity: fadeOut,
      }}
    >
      <MoleculeScene
        width={width}
        height={height}
        molecule={METHANE_SCIENTIFIC_BENCHMARK}
      />

      {/* Scientific accuracy HUD overlay */}
      <div
        style={{
          position: 'absolute',
          top: 44 * scaleFactor,
          left: 28 * scaleFactor,
          right: 28 * scaleFactor,
          display: 'flex',
          flexDirection: 'column',
          gap: 6 * scaleFactor,
          opacity: hudIn,
          transform: `translateY(${(1 - hudIn) * -16 * scaleFactor}px)`,
        }}
      >
        <div
          style={{
            fontSize: 12 * scaleFactor,
            fontFamily: SANIAVERSE_THEME.typography.mono,
            color: SANIAVERSE_THEME.colors.cyanHolo,
            letterSpacing: 2 * scaleFactor,
          }}
        >
          BENCHMARK TEST B · THREE.JS MOLECULE
        </div>
        <div
          style={{
            fontSize: 28 * scaleFactor,
            fontWeight: 700,
            color: SANIAVERSE_THEME.colors.labIvory,
          }}
        >
          {METHANE_SCIENTIFIC_BENCHMARK.name} ({METHANE_SCIENTIFIC_BENCHMARK.formula})
        </div>
        <div
          style={{
            fontSize: 13 * scaleFactor,
            color: SANIAVERSE_THEME.colors.slateMuted,
          }}
        >
          Mode: {METHANE_SCIENTIFIC_BENCHMARK.accuracy.toUpperCase()} ·{' '}
          {METHANE_SCIENTIFIC_BENCHMARK.geometryNote}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 44 * scaleFactor,
          left: 28 * scaleFactor,
          right: 28 * scaleFactor,
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: SANIAVERSE_THEME.typography.mono,
          fontSize: 12 * scaleFactor,
          color: SANIAVERSE_THEME.colors.amberGold,
        }}
      >
        <span>FRAME {frame + 1}/{durationInFrames}</span>
        <span>{width}×{height} · {fps} FPS</span>
      </div>
    </AbsoluteFill>
  );
};
