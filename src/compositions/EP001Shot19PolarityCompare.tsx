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
import { SANIAVERSE_THEME } from '../theme/tokens';
import { smoothSpring } from '../animation/deterministic';

/**
 * Locked comparison camera: identical magnification & vertical framing for both tiers.
 */
const SH19LockedCamera: React.FC = () => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(0, 0, 8.45);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
};

/**
 * SH19 — Enhanced 3D Molecular Polarity Comparison (105 frames = 3.5s @ 30 FPS)
 * Enlarged mobile-legible badges & labels while preserving zero overlap.
 */
export const EP001Shot19PolarityCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const scaleFactor = width / 540;

  const hudIn = 0.4 + 0.6 * smoothSpring(frame, fps, 0, 16);
  const fieldReveal = interpolate(frame, [6, 34], [0.3, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const t = frame / Math.max(1, durationInFrames - 1);
  const sharedRotY = interpolate(t, [0, 1], [-0.15, 0.15]);
  const sharedRotX = Math.sin(t * Math.PI) * 0.08 + 0.14;
  const pulseScale = 1 + Math.sin(t * Math.PI * 2) * 0.025;
  const flowPhase = (t * 1.5) % 1;

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0, 8.45], fov: 42 }}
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

      {/* Enlarged Top Header */}
      <div
        style={{
          position: 'absolute',
          top: 46 * scaleFactor,
          left: 22 * scaleFactor,
          right: 54 * scaleFactor,
          opacity: hudIn,
          transform: `translateY(${(1 - hudIn) * -10 * scaleFactor}px)`,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            padding: `${10 * scaleFactor}px ${14 * scaleFactor}px`,
            borderRadius: 12 * scaleFactor,
            background: 'rgba(11, 8, 24, 0.78)',
            border: '1px solid rgba(135, 184, 255, 0.32)',
          }}
        >
          <div
            style={{
              fontSize: 11.5 * scaleFactor,
              fontFamily: SANIAVERSE_THEME.typography.mono,
              letterSpacing: 1.4 * scaleFactor,
              color: SANIAVERSE_THEME.colors.cyanHolo,
            }}
          >
            SH19 • POLARITY COMPARISON
          </div>
          <div
            style={{
              fontSize: 25 * scaleFactor,
              fontWeight: 800,
              lineHeight: 1.12,
              marginTop: 3 * scaleFactor,
              color: SANIAVERSE_THEME.colors.labIvory,
              fontFamily: SANIAVERSE_THEME.typography.display,
            }}
          >
            Reduced bond polarity
          </div>
          <div
            style={{
              fontSize: 12.5 * scaleFactor,
              marginTop: 4 * scaleFactor,
              color: SANIAVERSE_THEME.colors.slateMuted,
              fontFamily: SANIAVERSE_THEME.typography.display,
            }}
          >
            Schematic surface only (not DFT density)
          </div>
        </div>
      </div>

      {/* Enlarged Top Tier Label */}
      <div
        style={{
          position: 'absolute',
          top: 184 * scaleFactor,
          left: 22 * scaleFactor,
          right: 54 * scaleFactor,
          opacity: hudIn,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8 * scaleFactor,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontSize: 14.5 * scaleFactor,
            fontWeight: 800,
            padding: `${4 * scaleFactor}px ${9 * scaleFactor}px`,
            borderRadius: 7 * scaleFactor,
            backgroundColor: 'rgba(255, 90, 103, 0.16)',
            border: '1px solid rgba(255, 154, 163, 0.45)',
            color: '#FFB2B9',
            fontFamily: SANIAVERSE_THEME.typography.mono,
          }}
        >
          TRANSIENT R–B≡O
        </span>
        <span
          style={{
            fontSize: 13.5 * scaleFactor,
            fontWeight: 700,
            color: '#FFD0D5',
            fontFamily: SANIAVERSE_THEME.typography.mono,
          }}
        >
          BO B: +1.09 • HIGH
        </span>
      </div>

      {/* Synchronized Split Divider */}
      <div
        style={{
          position: 'absolute',
          top: '47.5%',
          left: 22 * scaleFactor,
          right: 54 * scaleFactor,
          height: Math.max(1, 1.5 * scaleFactor),
          background:
            'linear-gradient(90deg, rgba(108,216,255,0.55) 0%, rgba(158,111,163,0.55) 100%)',
          opacity: 0.8 * hudIn,
          pointerEvents: 'none',
        }}
      />

      {/* Enlarged Bottom Tier Label */}
      <div
        style={{
          position: 'absolute',
          top: '49.3%',
          left: 22 * scaleFactor,
          right: 54 * scaleFactor,
          opacity: hudIn,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8 * scaleFactor,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontSize: 14.5 * scaleFactor,
            fontWeight: 800,
            padding: `${4 * scaleFactor}px ${9 * scaleFactor}px`,
            borderRadius: 7 * scaleFactor,
            backgroundColor: 'rgba(108, 224, 184, 0.16)',
            border: '1px solid rgba(124, 239, 200, 0.45)',
            color: '#8FF7D4',
            fontFamily: SANIAVERSE_THEME.typography.mono,
          }}
        >
          STABILIZED 1a
        </span>
        <span
          style={{
            fontSize: 13.5 * scaleFactor,
            fontWeight: 700,
            color: '#C7FCEB',
            fontFamily: SANIAVERSE_THEME.typography.mono,
          }}
        >
          BO B: +0.97 • REDUCED
        </span>
      </div>

      {/* Enlarged Mobile-Friendly Legend Footer */}
      <div
        style={{
          position: 'absolute',
          bottom: 118 * scaleFactor,
          left: 22 * scaleFactor,
          right: 54 * scaleFactor,
          opacity: hudIn,
          display: 'flex',
          flexDirection: 'column',
          gap: 6 * scaleFactor,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10 * scaleFactor,
            alignItems: 'center',
            padding: `${8 * scaleFactor}px ${12 * scaleFactor}px`,
            borderRadius: 10 * scaleFactor,
            background: 'rgba(11, 8, 24, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
          }}
        >
          {[
            { color: '#4BA3FF', label: 'δ+ (B)' },
            { color: '#FF5A67', label: 'δ− (O)' },
            { color: '#7CEFC8', label: 'Donor' },
            { color: SPEC_ATOM_COLORS.B, label: 'B' },
            { color: SPEC_ATOM_COLORS.O, label: 'O' },
            { color: SPEC_ATOM_COLORS.R, label: 'R' },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5 * scaleFactor,
                fontSize: 13 * scaleFactor,
                fontWeight: 700,
                color: SANIAVERSE_THEME.colors.labIvory,
                fontFamily: SANIAVERSE_THEME.typography.mono,
              }}
            >
              <span
                style={{
                  width: 10 * scaleFactor,
                  height: 10 * scaleFactor,
                  borderRadius: '50%',
                  backgroundColor: item.color,
                  display: 'inline-block',
                }}
              />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
        <div
          style={{
            fontSize: 11.5 * scaleFactor,
            color: SANIAVERSE_THEME.colors.slateMuted,
            fontFamily: SANIAVERSE_THEME.typography.mono,
          }}
        >
          Locked scale • CCDC 2540135 scalar core + R placeholder (CIF blocked)
        </div>
      </div>
    </AbsoluteFill>
  );
};
