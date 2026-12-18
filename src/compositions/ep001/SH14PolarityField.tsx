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
import { PolarityField } from '../../three/PolarityField';
import { CinematicEffects } from '../../three/CinematicEffects';
import {
  AtomKeyFooter,
  ScientificTitleBadge,
} from '../../components/ScientificOverlay';
import { smoothSpring } from '../../animation/deterministic';

const SH14CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    const angle = interpolate(t, [0, 1], [-0.28, 0.24]);
    const dist = interpolate(t, [0, 0.5, 1], [7.7, 7.2, 7.45]);
    camera.position.set(Math.sin(angle) * dist, 0.22 - 0.18 * t, Math.cos(angle) * dist);
    camera.lookAt(0.15, 0, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH14 — Uneven Electron Distribution ([1269..1407), 138 frames = 4.60s)
 */
export const SH14PolarityField: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);

  const reveal = interpolate(frame, [6, 48], [0.18, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const t = frame / Math.max(1, durationInFrames - 1);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [-2.1, 0.22, 7.4], fov: 40 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH14CameraRig />
        <MacroWorld seed={14027} particleCount={110} driftSpeed={0.012} />
        <group scale={0.76} rotation={[0.14, 0, 0.04]}>
          <OxoboraneCore model={TRANSIENT_RBO_SCHEMATIC} bondHighlight={0.85} />
          <PolarityField
            boronPosition={[0.103, 0, 0]}
            oxygenPosition={[1.313, 0, 0]}
            polarityIntensity={0.98 * reveal}
            pulseScale={1 + Math.sin(t * Math.PI * 3) * 0.028}
            showDipoleRings
            phase={(t * 1.8) % 1}
          />
        </group>
        <CinematicEffects bloomIntensity={0.28} bloomThreshold={0.9} vignetteDarkness={0.4} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH14 • SCHEMATIC POLARITY SURFACE"
        title="Uneven electron distribution"
        subtitle="Symbolic schematic only (not computed DFT map)"
        scaleFactor={scaleFactor}
        opacity={hudIn}
      />

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: '#4BA3FF', label: 'δ+ (Electron-poor B)' },
          { color: '#FF5A67', label: 'δ− (Electron-rich O)' },
          { color: SPEC_ATOM_COLORS.B, label: 'B' },
          { color: SPEC_ATOM_COLORS.O, label: 'O' },
        ]}
      />
    </AbsoluteFill>
  );
};
