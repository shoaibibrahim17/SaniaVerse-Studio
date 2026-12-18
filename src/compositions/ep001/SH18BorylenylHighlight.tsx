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
  OXOBORANE_1A_SCALAR_CORE,
  SPEC_ATOM_COLORS,
} from '../../chemistry/oxoborane';
import { MacroWorld } from '../../three/MacroWorld';
import { OxoboraneCore } from '../../three/OxoboraneCore';
import { BorylenylHighlight } from '../../three/PolarityField';
import { CinematicEffects } from '../../three/CinematicEffects';
import {
  AtomKeyFooter,
  ScientificTitleBadge,
} from '../../components/ScientificOverlay';
import { smoothSpring } from '../../animation/deterministic';

const SH18CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    const eased = Easing.inOut(Easing.cubic)(t);
    // Pan gently from CAAC/R-B_sub side toward B-B single bond
    camera.position.set(
      interpolate(eased, [0, 1], [-0.95, 0.15]),
      interpolate(eased, [0, 1], [0.35, -0.05]),
      interpolate(eased, [0, 1], [8.3, 7.6]),
    );
    camera.lookAt(interpolate(eased, [0, 1], [-0.4, 0.0]), 0, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH18 — Electron-Rich Borylenyl Group Highlight ([1800..1902), 102 frames = 3.40s)
 */
export const SH18BorylenylHighlight: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);
  const t = frame / Math.max(1, durationInFrames - 1);

  const haloIntensity = interpolate(frame, [6, 36], [0.25, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Centered coordinates for 1a B_sub and B_terminal
  // Average x of [-2.85, -1.669, 0, 1.2053] = -0.8284
  const bSubCentered: [number, number, number] = [-1.669 + 0.8284, 0.045, 0];
  const bTermCentered: [number, number, number] = [0 + 0.8284, 0.045, 0];

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [-0.95, 0.35, 8.3], fov: 42 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH18CameraRig />
        <MacroWorld seed={18027} particleCount={110} driftSpeed={0.012} />
        <group scale={0.62} rotation={[0.14, interpolate(t, [0, 1], [-0.15, 0.12]), 0.02]}>
          <OxoboraneCore model={OXOBORANE_1A_SCALAR_CORE} bondHighlight={0.55} />
          <BorylenylHighlight
            position={bSubCentered}
            donorTargetPosition={bTermCentered}
            radius={0.98}
            intensity={haloIntensity}
            phase={(t * 1.4) % 1}
          />
        </group>
        <CinematicEffects bloomIntensity={0.28} bloomThreshold={0.9} vignetteDarkness={0.4} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH18 • SIGMA-DONATING BORYLENYL UNIT"
        title="Electron-rich borylenyl group"
        subtitle="B–B single bond (1.669 Å) stabilizes terminal B≡O"
        scaleFactor={scaleFactor}
        opacity={hudIn}
      />

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: '#7CEFC8', label: 'Borylenyl donor' },
          { color: SPEC_ATOM_COLORS.B, label: 'B' },
          { color: SPEC_ATOM_COLORS.O, label: 'O' },
          { color: SPEC_ATOM_COLORS.R, label: 'R (CAAC)' },
        ]}
      />
    </AbsoluteFill>
  );
};
