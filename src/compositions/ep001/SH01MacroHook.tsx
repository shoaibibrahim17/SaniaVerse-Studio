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
import { TRANSIENT_RBO_SCHEMATIC } from '../../chemistry/oxoborane';
import { MacroWorld } from '../../three/MacroWorld';
import { OxoboraneCore } from '../../three/OxoboraneCore';
import { CinematicEffects } from '../../three/CinematicEffects';

const SH01CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    // Active motion already underway on frame 0 (no dead intro)
    const t = frame / Math.max(1, durationInFrames - 1);
    const eased = Easing.out(Easing.cubic)(t);
    const camZ = interpolate(eased, [0, 1], [9.2, 7.0]);
    const camX = interpolate(eased, [0, 1], [-0.45, 0.25]);
    const camY = interpolate(eased, [0, 1], [0.28, -0.05]);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(0.05, 0, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH01 — Opening Macro Hook ([0..66), 66 frames = 2.20s)
 * Extreme macro view of transient R-B≡O core, already moving toward camera at frame 0.
 */
export const SH01MacroHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const t = frame / Math.max(1, durationInFrames - 1);
  const rotY = interpolate(t, [0, 1], [-0.32, 0.14]);
  const rotX = interpolate(t, [0, 1], [0.22, 0.08]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [-0.45, 0.28, 9.2], fov: 36 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH01CameraRig />
        <MacroWorld seed={1027} particleCount={135} driftSpeed={0.022} />
        <OxoboraneCore
          model={TRANSIENT_RBO_SCHEMATIC}
          rotation={[rotX, rotY, 0.06]}
          scale={0.78}
          bondHighlight={0.6 + 0.4 * t}
        />
        <CinematicEffects bloomIntensity={0.32} bloomThreshold={0.88} vignetteDarkness={0.44} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
