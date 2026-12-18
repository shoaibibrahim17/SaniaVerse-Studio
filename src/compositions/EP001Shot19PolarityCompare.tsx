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
import { SPEC_ATOM_COLORS } from '../chemistry/oxoborane';
import { MacroWorld } from '../three/MacroWorld';
import { PolarityCompare } from '../three/PolarityCompare';
import { CinematicEffects } from '../three/CinematicEffects';
import {
  AtomKeyFooter,
  ScientificTitleBadge,
} from '../components/ScientificOverlay';
import { SANIAVERSE_THEME } from '../theme/tokens';
import { smoothSpring } from '../animation/deterministic';

/**
 * Locked comparison camera: identical magnification & vertical framing for both tiers.
 */
const SH19LockedCamera: React.FC = () => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(0, 0, 8.35);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
};

/**
 * SH19 — Enhanced 3D Molecular Polarity Comparison (105 frames = 3.5s @ 30 FPS)
 * Choreography: [1902, 2007), aligned narration: "ने इस मॉलिक्यूल की रियाक्टिविटी को कम कर दिया नतीजा"
 */
export const EP001Shot19PolarityCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;

  const hudIn = 0.35 + 0.65 * smoothSpring(frame, fps, 0, 16);
  const fieldReveal = interpolate(frame, [6, 34], [0.3, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const t = frame / Math.max(1, durationInFrames - 1);
  const sharedRotY = interpolate(t, [0, 1], [-0.16, 0.16]);
  const sharedRotX = Math.sin(t * Math.PI) * 0.09 + 0.14;
  const pulseScale = 1 + Math.sin(t * Math.PI * 2) * 0.025;
  const flowPhase = (t * 1.5) % 1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0, 8.35], fov: 42 }}
        style={{ width: '100%', height: '100%' }}
      >
        <SH19LockedCamera />
        <MacroWorld seed={19027} particleCount={95} driftSpeed={0.008} />
        <PolarityCompare
          sharedRotation={[sharedRotX, sharedRotY, 0]}
          fieldReveal={fieldReveal}
          pulseScale={pulseScale}
          flowPhase={flowPhase}
        />
        <CinematicEffects bloomIntensity={0.25} bloomThreshold={0.92} vignetteDarkness={0.38} />
      </ThreeCanvas>

      <ScientificTitleBadge
        eyebrow="SH19 • SCHEMATIC POLARITY COMPARISON"
        title="Reduced bond polarity • Schematic"
        subtitle="Symbolic surface only (not computed DFT electron density)"
        scaleFactor={scaleFactor}
        opacity={hudIn}
        yOffset={(1 - hudIn) * -10}
      />

      {/* Top Tier Callout above top molecule */}
      <div
        style={{
          position: 'absolute',
          top: 194 * scaleFactor,
          left: 26 * scaleFactor,
          right: 68 * scaleFactor,
          opacity: hudIn,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontSize: 11.5 * scaleFactor,
            fontWeight: 700,
            color: '#FF9AA3',
            fontFamily: SANIAVERSE_THEME.typography.mono,
          }}
        >
          TRANSIENT R–B≡O · HIGH POLARITY
        </span>
        <span
          style={{
            fontSize: 10.5 * scaleFactor,
            color: SANIAVERSE_THEME.colors.slateMuted,
            fontFamily: SANIAVERSE_THEME.typography.mono,
          }}
        >
          BO B: +1.09 (PhBO)
        </span>
      </div>

      {/* Synchronized Split Divider */}
      <div
        style={{
          position: 'absolute',
          top: '48.2%',
          left: 26 * scaleFactor,
          right: 68 * scaleFactor,
          height: Math.max(1, 1 * scaleFactor),
          background:
            'linear-gradient(90deg, rgba(108,216,255,0.45) 0%, rgba(158,111,163,0.45) 100%)',
          opacity: 0.75 * hudIn,
          pointerEvents: 'none',
        }}
      />

      {/* Bottom Tier Callout above bottom molecule */}
      <div
        style={{
          position: 'absolute',
          top: '49.8%',
          left: 26 * scaleFactor,
          right: 68 * scaleFactor,
          opacity: hudIn,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontSize: 11.5 * scaleFactor,
            fontWeight: 700,
            color: '#7CEFC8',
            fontFamily: SANIAVERSE_THEME.typography.mono,
          }}
        >
          STABILIZED 1a · REDUCED POLARITY
        </span>
        <span
          style={{
            fontSize: 10.5 * scaleFactor,
            color: SANIAVERSE_THEME.colors.slateMuted,
            fontFamily: SANIAVERSE_THEME.typography.mono,
          }}
        >
          BO B: +0.97 • B–B 1.669 Å
        </span>
      </div>

      <AtomKeyFooter
        scaleFactor={scaleFactor}
        opacity={hudIn}
        items={[
          { color: '#4BA3FF', label: 'δ+' },
          { color: '#FF5A67', label: 'δ−' },
          { color: '#7CEFC8', label: 'Borylenyl donor' },
          { color: SPEC_ATOM_COLORS.B, label: 'B' },
          { color: SPEC_ATOM_COLORS.O, label: 'O' },
          { color: SPEC_ATOM_COLORS.R, label: 'R' },
        ]}
        footnote="Locked scale/angle • CCDC 2540135 scalar core + R placeholder (CIF blocked)"
      />
    </AbsoluteFill>
  );
};
