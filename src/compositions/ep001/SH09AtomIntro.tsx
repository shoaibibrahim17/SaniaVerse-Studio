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
import { AtomIntro } from '../../three/AtomIntro';
import { CinematicEffects } from '../../three/CinematicEffects';
import {
  AtomKeyFooter,
  ScientificTitleBadge,
} from '../../components/ScientificOverlay';
import { SPEC_ATOM_COLORS } from '../../chemistry/oxoborane';
import { smoothSpring } from '../../animation/deterministic';

const SH09CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    const eased = Easing.inOut(Easing.sin)(t);
    const camX = interpolate(eased, [0, 1], [-1.25, 1.25]);
    const camY = interpolate(eased, [0, 1], [0.35, -0.25]);
    camera.position.set(camX, camY, 6.2);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH09 — Boron & Oxygen Intro ([759..852), 93 frames = 3.10s)
 */
export const SH09AtomIntro: React.FC = () => {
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
        camera={{ position: [-1.25, 0.35, 6.2], fov: 40 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH09CameraRig />
        <MacroWorld seed={9027} particleCount={115} driftSpeed={0.014} />
        <AtomIntro progress={t} rotationY={interpolate(t, [0, 1], [-0.25, 0.25])} />
        <CinematicEffects bloomIntensity={0.28} bloomThreshold={0.9} vignetteDarkness={0.4} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH09 • ELEMENTS"
        title="Boron (B) • Oxygen (O)"
        subtitle="Stylized representations (not to physical atomic scale)"
        scaleFactor={scaleFactor}
        opacity={hudIn}
      />

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: SPEC_ATOM_COLORS.B, label: 'Boron (Z=5)' },
          { color: SPEC_ATOM_COLORS.O, label: 'Oxygen (Z=8)' },
        ]}
      />
    </AbsoluteFill>
  );
};
