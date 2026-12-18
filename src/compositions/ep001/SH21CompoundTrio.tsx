import React, { useLayoutEffect } from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import {
  OXOBORANE_VARIANTS,
  SPEC_ATOM_COLORS,
} from '../../chemistry/oxoborane';
import { MacroWorld } from '../../three/MacroWorld';
import { CompoundTrio } from '../../three/CompoundTrio';
import { CinematicEffects } from '../../three/CinematicEffects';
import {
  AtomKeyFooter,
  ScientificTitleBadge,
} from '../../components/ScientificOverlay';
import { SANIAVERSE_THEME } from '../../theme/tokens';
import { smoothSpring } from '../../animation/deterministic';

const SH21CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    camera.position.set(0, 0.45, interpolate(t, [0, 0.5, 1], [6.4, 6.1, 6.3]));
    camera.lookAt(0, -0.08, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH21 — Three Oxoborane Variants 1a • 1b • 1c ([2088..2160), 72 frames = 2.40s)
 * Labeled sample tokens + shared verified scalar core (CIFs blocked).
 */
export const SH21CompoundTrio: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);

  const glide = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const activeIndex = frame < 24 ? 0 : frame < 48 ? 1 : 2;
  const active = OXOBORANE_VARIANTS[activeIndex];

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0.45, 6.4], fov: 40 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH21CameraRig />
        <MacroWorld seed={21027} particleCount={105} driftSpeed={0.012} />
        <CompoundTrio glideProgress={glide} activeIndex={activeIndex} />
        <CinematicEffects bloomIntensity={0.28} bloomThreshold={0.9} vignetteDarkness={0.4} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH21 • ISOLATED VARIANTS (SCALAR CORES)"
        title="1a • 1b • 1c"
        subtitle={`Active: ${active.id} (CCDC ${active.ccdcId}) • B≡O ${active.boLengthA} Å • ∠${active.bboAngleDeg}°`}
        scaleFactor={scaleFactor}
        opacity={hudIn}
      />

      {/* Sequential 1a / 1b / 1c Pill Strip */}
      <div
        style={{
          position: 'absolute',
          top: '64%',
          left: 26 * scaleFactor,
          right: 64 * scaleFactor,
          display: 'flex',
          justifyContent: 'center',
          gap: 12 * scaleFactor,
          opacity: hudIn,
          pointerEvents: 'none',
        }}
      >
        {OXOBORANE_VARIANTS.map((v, idx) => (
          <div
            key={v.id}
            style={{
              padding: `${6 * scaleFactor}px ${14 * scaleFactor}px`,
              borderRadius: 10 * scaleFactor,
              fontFamily: SANIAVERSE_THEME.typography.mono,
              fontSize: 15 * scaleFactor,
              fontWeight: 800,
              color: idx === activeIndex ? '#070612' : SANIAVERSE_THEME.colors.labIvory,
              backgroundColor:
                idx === activeIndex
                  ? SANIAVERSE_THEME.colors.amberGold
                  : 'rgba(11, 8, 24, 0.72)',
              border: '1px solid rgba(244, 184, 96, 0.5)',
            }}
          >
            {v.id}
          </div>
        ))}
      </div>

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: SPEC_ATOM_COLORS.B, label: 'B' },
          { color: SPEC_ATOM_COLORS.O, label: 'O' },
          { color: SPEC_ATOM_COLORS.R, label: 'R (Schematic placeholder)' },
        ]}
        footnote="Shared scalar cores shown (full CIF coordinates pending)"
      />
    </AbsoluteFill>
  );
};
