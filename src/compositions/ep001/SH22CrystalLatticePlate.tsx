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
import { MacroWorld } from '../../three/MacroWorld';
import { CrystalLattice } from '../../three/CrystalLattice';
import { CinematicEffects } from '../../three/CinematicEffects';
import { ScientificTitleBadge } from '../../components/ScientificOverlay';
import { SANIAVERSE_THEME } from '../../theme/tokens';
import { smoothSpring } from '../../animation/deterministic';

const SH22CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    const eased = Easing.inOut(Easing.cubic)(t);
    camera.position.set(
      interpolate(eased, [0, 1], [-0.45, 0.35]),
      interpolate(eased, [0, 1], [0.25, -0.15]),
      interpolate(eased, [0, 1], [6.8, 5.2]),
    );
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH22 — Schematic Amber/Yellow Crystal Lattice Layer ([2160..2292), 132 frames = 4.40s)
 * Designed to composite cleanly after the Flow amber-vial plate in Phase 07.
 */
export const SH22CrystalLatticePlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);
  const t = frame / Math.max(1, durationInFrames - 1);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [-0.45, 0.25, 6.8], fov: 40 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH22CameraRig />
        <MacroWorld seed={22027} particleCount={90} driftSpeed={0.01} />
        <CrystalLattice
          revealProgress={interpolate(frame, [0, 45], [0.25, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })}
          rotation={[0.42 + 0.14 * t, 0.5 + 0.35 * t, 0.1]}
        />
        <CinematicEffects bloomIntensity={0.32} bloomThreshold={0.86} vignetteDarkness={0.42} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH22 • SCHEMATIC CRYSTALLINE LATTICE"
        title="Stable crystalline solids"
        subtitle="Dry/inert conditions (argon/vacuum; reactive toward amines)"
        scaleFactor={scaleFactor}
        opacity={hudIn}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 122 * scaleFactor,
          left: 26 * scaleFactor,
          right: 64 * scaleFactor,
          fontSize: 11 * scaleFactor,
          color: SANIAVERSE_THEME.colors.amberGold,
          fontFamily: SANIAVERSE_THEME.typography.mono,
          opacity: hudIn,
        }}
      >
        Conceptual amber lattice schematic (CCDC CIF packing pending)
      </div>
    </AbsoluteFill>
  );
};
