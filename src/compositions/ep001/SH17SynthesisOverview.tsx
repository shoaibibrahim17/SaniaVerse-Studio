import React, { useLayoutEffect } from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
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
import { CinematicEffects } from '../../three/CinematicEffects';
import {
  AtomKeyFooter,
  ScientificTitleBadge,
} from '../../components/ScientificOverlay';
import { smoothSpring } from '../../animation/deterministic';

const SH17CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { camera } = useThree();

  useLayoutEffect(() => {
    const t = frame / Math.max(1, durationInFrames - 1);
    camera.position.set(0, 0.15 - 0.15 * t, interpolate(t, [0, 1], [8.8, 7.6]));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [frame, durationInFrames, camera]);

  return null;
};

/**
 * SH17 — Synthesis Overview ([1692..1800), 108 frames = 3.60s)
 * Hybrid Manim Chemistry 2D schematic reaction overview crossfading to 3D product core.
 */
export const SH17SynthesisOverview: React.FC<{ useManimVideo?: boolean }> = ({
  useManimVideo = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;
  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);

  // Manim 2D reaction diagram leads frames 0..66, smoothly crossfades to 3D core frames 54..107
  const manimOpacity = interpolate(frame, [52, 74], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const threeOpacity = interpolate(frame, [50, 76], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const t = frame / Math.max(1, durationInFrames - 1);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      {/* Layer 1: 3D Stabilized 1a Product Core */}
      <AbsoluteFill style={{ opacity: threeOpacity }}>
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ position: [0, 0.15, 8.8], fov: 42 }}
          style={{ width: '100%', height: '100%' }}
        >
          <SH17CameraRig />
          <MacroWorld seed={17027} particleCount={100} driftSpeed={0.012} />
          <OxoboraneCore
            model={OXOBORANE_1A_SCALAR_CORE}
            rotation={[0.14, interpolate(t, [0, 1], [-0.25, 0.2]), 0.03]}
            scale={0.62}
            bondHighlight={0.65}
          />
          <CinematicEffects bloomIntensity={0.26} bloomThreshold={0.92} vignetteDarkness={0.4} />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Layer 2: Manim Chemistry 2D Reaction Overview Video */}
      {useManimVideo && manimOpacity > 0.01 && (
        <AbsoluteFill style={{ opacity: manimOpacity }}>
          <OffthreadVideo
            src={staticFile('manim/SAN_EP001_SH17_MANIM_540x960.mp4')}
            muted
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
      )}

      <ScientificTitleBadge
        eyebrow="SH17 • MANIM CHEMISTRY + 3D OVERVIEW"
        title="Reaction overview • Schematic"
        subtitle="Diboracumulene + carbonyl reagent → borylenyl oxoborane"
        scaleFactor={scaleFactor}
        opacity={hudIn}
      />

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: SPEC_ATOM_COLORS.B, label: 'B' },
          { color: SPEC_ATOM_COLORS.O, label: 'O' },
          { color: SPEC_ATOM_COLORS.R, label: 'R (CAAC/substituents)' },
        ]}
        footnote="Schematic topology crossfade (no invented transition states)"
      />
    </AbsoluteFill>
  );
};
