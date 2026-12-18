import React, { useLayoutEffect } from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { MacroWorld } from '../../three/MacroWorld';
import { BorateMotif } from '../../three/BorateMotif';
import { OxoboraneCore } from '../../three/OxoboraneCore';
import { CinematicEffects } from '../../three/CinematicEffects';
import {
  AtomKeyFooter,
  ScientificTitleBadge,
} from '../../components/ScientificOverlay';
import {
  SPEC_ATOM_COLORS,
  TRANSIENT_RBO_SCHEMATIC,
} from '../../chemistry/oxoborane';
import { smoothSpring } from '../../animation/deterministic';

const SH10CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    camera.position.set(
      interpolate(t, [0, 1], [-0.9, 0.25]),
      interpolate(t, [0, 1], [0.5, 0.05]),
      interpolate(t, [0, 1], [7.2, 7.8]),
    );
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH10 — Borate Motif ([852..969), 117 frames = 3.90s)
 * Common planar BO3 borate structural motif dissolving toward isolated R-B≡O unit.
 */
export const SH10BorateMotif: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);

  const networkOpacity = interpolate(frame, [78, durationInFrames - 6], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const coreFade = interpolate(frame, [84, durationInFrames - 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const t = frame / Math.max(1, durationInFrames - 1);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [-0.9, 0.5, 7.2], fov: 40 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH10CameraRig />
        <MacroWorld seed={10027} particleCount={110} driftSpeed={0.012} />
        <BorateMotif
          networkOpacity={networkOpacity}
          rotation={[0.24, interpolate(t, [0, 1], [-0.2, 0.25]), 0.06]}
        />
        {coreFade > 0.05 && (
          <OxoboraneCore
            model={TRANSIENT_RBO_SCHEMATIC}
            scale={0.72 * coreFade}
            rotation={[0.15, -0.18, 0.04]}
            tripleRevealProgress={0}
          />
        )}
        <CinematicEffects bloomIntensity={0.25} bloomThreshold={0.92} vignetteDarkness={0.4} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH10 • BORATE STRUCTURAL MOTIF"
        title="B–O bonds"
        subtitle="Schematic planar BO₃ borate network (not free neutral BO₃)"
        scaleFactor={scaleFactor}
        opacity={hudIn}
      />

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: SPEC_ATOM_COLORS.B, label: 'B (Boron)' },
          { color: SPEC_ATOM_COLORS.O, label: 'O (Oxygen)' },
        ]}
      />
    </AbsoluteFill>
  );
};
