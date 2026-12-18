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
} from '../chemistry/oxoborane';
import { MacroWorld } from '../three/MacroWorld';
import { OxoboraneCore } from '../three/OxoboraneCore';
import {
  AtomKeyFooter,
  ScientificTitleBadge,
} from '../components/ScientificOverlay';
import { smoothSpring } from '../animation/deterministic';

/**
 * Deterministic sideways + shallow arc camera dolly for SH11
 * framed for 9:16 portrait so R, B, O, and all three parallel B≡O cylinders fit cleanly.
 */
const SH11CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    const eased = Easing.inOut(Easing.cubic)(t);
    const camX = interpolate(eased, [0, 1], [-0.85, 0.95]);
    const camY = interpolate(eased, [0, 1], [0.45, -0.22]);
    const camZ = interpolate(eased, [0, 0.5, 1], [6.8, 6.2, 6.45]);
    camera.position.set(camX, camY, camZ);
    camera.lookAt(0.16, 0.0, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH11 — Cinematic Triple-Bond Visualization (84 frames = 2.8s @ 30 FPS)
 * Choreography: [969, 1053), aligned narration: "लेकिन जब इनके बीच ट्रिपल बॉंड बनता है,"
 */
export const EP001Shot11TripleBond: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;

  const hudIn = 0.25 + 0.75 * smoothSpring(frame, fps, 0, 16);
  const tripleReveal = interpolate(frame, [8, 50], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const bondHighlight = interpolate(frame, [20, 56, 83], [0, 1, 0.55], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const t = frame / Math.max(1, durationInFrames - 1);
  const rotY = interpolate(t, [0, 1], [-0.22, 0.28]);
  const rotX = interpolate(t, [0, 1], [0.18, -0.06]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [-0.85, 0.45, 6.8], fov: 40 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH11CameraRig />
        <MacroWorld seed={11027} particleCount={120} driftSpeed={0.015} />
        <OxoboraneCore
          model={TRANSIENT_RBO_SCHEMATIC}
          position={[0.05, 0.02, 0]}
          rotation={[rotX, rotY, 0.06]}
          scale={0.88}
          tripleRevealProgress={tripleReveal}
          bondHighlight={bondHighlight}
        />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH11 • SCHEMATIC R–B≡O CORE"
        title="B≡O • Triple bond"
        subtitle="Three cylinders represent bond order 3 (not physical rods)"
        scaleFactor={scaleFactor}
        opacity={hudIn}
        yOffset={(1 - hudIn) * -10}
      />

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: SPEC_ATOM_COLORS.B, label: 'B (Boron)' },
          { color: SPEC_ATOM_COLORS.O, label: 'O (Oxygen)' },
          { color: SPEC_ATOM_COLORS.R, label: 'R (Placeholder)' },
        ]}
        footnote="Scalar B≡O ≈ 1.21 Å • Simplified substituted oxoborane core"
      />
    </AbsoluteFill>
  );
};
