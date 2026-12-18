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
  SPEC_ATOM_COLORS,
  TRANSIENT_RBO_SCHEMATIC,
} from '../../chemistry/oxoborane';
import { MacroWorld } from '../../three/MacroWorld';
import { OxoboraneCore } from '../../three/OxoboraneCore';
import { CinematicEffects } from '../../three/CinematicEffects';
import {
  AtomKeyFooter,
  ScientificTitleBadge,
} from '../../components/ScientificOverlay';
import { smoothSpring } from '../../animation/deterministic';

const SH12OrbitCamera: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    const angle = interpolate(t, [0, 1], [-0.26, 0.3], {
      easing: Easing.inOut(Easing.sin),
    }); // ~32 deg clean orbit
    const radius = 7.4;
    camera.position.set(Math.sin(angle) * radius, 0.28 - 0.35 * t, Math.cos(angle) * radius);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH12 — Oxoborane Core Orbit ([1053..1182), 129 frames = 4.30s)
 * Clean 32° orbit around R-B≡O core with no geometry morphing.
 */
export const SH12OxoboraneOrbit: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [-1.9, 0.28, 7.15], fov: 40 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH12OrbitCamera />
        <MacroWorld seed={12027} particleCount={120} driftSpeed={0.01} />
        <OxoboraneCore
          model={TRANSIENT_RBO_SCHEMATIC}
          rotation={[0.14, 0, 0.04]}
          scale={0.76}
          bondHighlight={0.7}
        />
        <CinematicEffects bloomIntensity={0.3} bloomThreshold={0.9} vignetteDarkness={0.44} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH12 • REACTIVE OXOBORANE CORE"
        title="Oxoborane"
        subtitle="R substituent placeholder shown; not every B–O species"
        scaleFactor={scaleFactor}
        opacity={hudIn}
      />

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: SPEC_ATOM_COLORS.B, label: 'B (Boron)' },
          { color: SPEC_ATOM_COLORS.O, label: 'O (Oxygen)' },
          { color: SPEC_ATOM_COLORS.R, label: 'R (Placeholder)' },
        ]}
      />
    </AbsoluteFill>
  );
};
