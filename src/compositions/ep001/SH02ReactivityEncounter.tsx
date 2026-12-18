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
import { ReactivityEncounter } from '../../three/ReactivityEncounter';
import { CinematicEffects } from '../../three/CinematicEffects';
import {
  AtomKeyFooter,
  ScientificTitleBadge,
} from '../../components/ScientificOverlay';
import { SPEC_ATOM_COLORS } from '../../chemistry/oxoborane';
import { smoothSpring } from '../../animation/deterministic';

const SH02CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    const camX = interpolate(t, [0, 1], [-0.45, 0.55]);
    const camY = interpolate(t, [0, 1], [0.15, 0.3]);
    const camZ = interpolate(t, [0, 1], [7.8, 7.1]);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(0.15, 0.1, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH02 — Reactivity Encounter ([66..162), 96 frames = 3.20s)
 * Approaching abstract reactant meets polarized core; contour deforms and cuts at encounter.
 */
export const SH02ReactivityEncounter: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);

  const approach = interpolate(frame, [0, durationInFrames - 1], [0.1, 0.94], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.quad),
  });
  const deform = interpolate(frame, [58, durationInFrames - 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [-0.45, 0.15, 7.8], fov: 40 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH02CameraRig />
        <MacroWorld seed={2027} particleCount={110} driftSpeed={0.018} />
        <ReactivityEncounter
          approachProgress={approach}
          deformAmount={deform}
          coreRotation={[0.16, -0.15 + approach * 0.2, 0.04]}
        />
        <CinematicEffects bloomIntensity={0.28} bloomThreshold={0.9} vignetteDarkness={0.4} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH02 • REACTIVITY ENCOUNTER"
        title="Conceptual visualization"
        subtitle="Abstract reactant nears polarized R–B≡O core"
        scaleFactor={scaleFactor}
        opacity={hudIn}
      />

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: SPEC_ATOM_COLORS.B, label: 'B' },
          { color: SPEC_ATOM_COLORS.O, label: 'O' },
          { color: '#F4B860', label: 'Abstract reactant' },
        ]}
      />
    </AbsoluteFill>
  );
};
