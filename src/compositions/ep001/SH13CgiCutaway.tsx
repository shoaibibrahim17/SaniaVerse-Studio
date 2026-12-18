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

const SH13CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    const eased = Easing.inOut(Easing.cubic)(t);
    camera.position.set(
      interpolate(eased, [0, 1], [0.4, -0.35]),
      interpolate(eased, [0, 1], [0.22, -0.1]),
      interpolate(eased, [0, 1], [7.5, 6.2]),
    );
    camera.lookAt(0.18, 0, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH13 — CGI Cutaway Resolution ([1182..1269), 87 frames = 2.90s)
 * Replaces missing SH13 Flow clip cleanly without spending credits,
 * bridging SH12 (Oxoborane orbit) into SH14 (Uneven electron distribution).
 */
export const SH13CgiCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);
  const t = frame / Math.max(1, durationInFrames - 1);
  const pulse = 1 + Math.sin(t * Math.PI * 4) * 0.035;

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0.4, 0.22, 7.5], fov: 38 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH13CameraRig />
        <MacroWorld seed={13027} particleCount={115} driftSpeed={0.016} />
        <group scale={0.78} rotation={[0.16, interpolate(t, [0, 1], [0.2, -0.16]), 0.03]}>
          <OxoboraneCore model={TRANSIENT_RBO_SCHEMATIC} bondHighlight={0.95} />
          <PolarityField
            boronPosition={[0.103, 0, 0]}
            oxygenPosition={[1.313, 0, 0]}
            polarityIntensity={0.85}
            pulseScale={pulse}
            showDipoleRings
            phase={(t * 2.2) % 1}
          />
        </group>
        <CinematicEffects bloomIntensity={0.3} bloomThreshold={0.88} vignetteDarkness={0.42} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH13 • CGI CUTAWAY • INSTABILITY QUESTION"
        title="Why so reactive?"
        subtitle="Probing the polarized B≡O bond (schematic)"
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
