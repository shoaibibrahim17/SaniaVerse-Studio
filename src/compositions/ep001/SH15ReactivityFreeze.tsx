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

const SH15CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    const eased = Easing.out(Easing.cubic)(t);
    camera.position.set(
      interpolate(eased, [0, 1], [-0.55, 0.35]),
      interpolate(eased, [0, 1], [-0.65, -0.2]),
      interpolate(eased, [0, 1], [7.9, 6.9]),
    );
    camera.lookAt(0.2, 0.15, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH15 — High Reactivity Freeze ([1407..1545), 138 frames = 4.60s)
 * Abstract electron-rich reactant approaches electron-poor boron and freezes prior to reaction.
 */
export const SH15ReactivityFreeze: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);

  // Freeze motion cleanly at frame 98 (approx 3.27s) before reaction outcome
  const approach = interpolate(frame, [0, 98], [0.05, 0.88], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const deform = interpolate(frame, [70, 98], [0, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [-0.55, -0.65, 7.9], fov: 40 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH15CameraRig />
        <MacroWorld seed={15027} particleCount={115} driftSpeed={0.014} />
        <ReactivityEncounter
          approachProgress={approach}
          deformAmount={deform}
          coreRotation={[0.2, -0.1, 0.05]}
          freezeHighlight={frame >= 95}
        />
        <CinematicEffects bloomIntensity={0.3} bloomThreshold={0.9} vignetteDarkness={0.4} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH15 • NUCLEOPHILIC SUSCEPTIBILITY"
        title="High reactivity • Conceptual"
        subtitle="Electron-rich species approaches δ+ Boron (frozen pre-reaction)"
        scaleFactor={scaleFactor}
        opacity={hudIn}
      />

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: SPEC_ATOM_COLORS.B, label: 'B (δ+ site)' },
          { color: SPEC_ATOM_COLORS.O, label: 'O' },
          { color: '#F4B860', label: 'Abstract reactant' },
        ]}
      />
    </AbsoluteFill>
  );
};
