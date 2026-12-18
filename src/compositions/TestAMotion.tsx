import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SANIAVERSE_THEME } from '../theme/tokens';
import { frameProgress, smoothSpring } from '../animation/deterministic';

export const TestAMotion: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();

  const scaleFactor = width / 540;
  const intro = smoothSpring(frame, fps, 4, 15);
  const badgeIn = smoothSpring(frame, fps, 24, 14);
  const cardSlide = smoothSpring(frame, fps, 45, 16);
  const outroFade = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const ringProgress = frameProgress(frame, 0, durationInFrames);
  const ringRotation = interpolate(ringProgress, [0, 1], [0, 180]);
  const orbitalAngle = interpolate(ringProgress, [0, 1], [0, Math.PI * 2]);

  const orbX = Math.cos(orbitalAngle) * 145 * scaleFactor;
  const orbY = Math.sin(orbitalAngle) * 145 * scaleFactor;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: SANIAVERSE_THEME.colors.cosmicBg,
        backgroundImage:
          'radial-gradient(circle at 50% 35%, #2B194D 0%, #0B0818 68%)',
        fontFamily: SANIAVERSE_THEME.typography.display,
        color: SANIAVERSE_THEME.colors.labIvory,
        opacity: outroFade,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Animated geometric ring */}
      <div
        style={{
          position: 'absolute',
          width: 340 * scaleFactor,
          height: 340 * scaleFactor,
          borderRadius: '50%',
          border: `${2 * scaleFactor}px dashed ${SANIAVERSE_THEME.colors.mauveHijab}`,
          opacity: 0.45 * intro,
          transform: `rotate(${ringRotation}deg) scale(${0.8 + 0.2 * intro})`,
        }}
      />

      {/* Inner cyan arc ring */}
      <div
        style={{
          position: 'absolute',
          width: 260 * scaleFactor,
          height: 260 * scaleFactor,
          borderRadius: '50%',
          border: `${2.5 * scaleFactor}px solid rgba(72, 209, 255, 0.35)`,
          transform: `rotate(${-ringRotation * 1.4}deg) scale(${intro})`,
        }}
      />

      {/* Orbiting glowing node */}
      <div
        style={{
          position: 'absolute',
          width: 18 * scaleFactor,
          height: 18 * scaleFactor,
          borderRadius: '50%',
          backgroundColor: SANIAVERSE_THEME.colors.cyanHolo,
          boxShadow: `0 0 ${16 * scaleFactor}px ${SANIAVERSE_THEME.colors.cyanHolo}`,
          transform: `translate(${orbX}px, ${orbY - 40 * scaleFactor}px)`,
        }}
      />

      {/* Center typography stack */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: `${24 * scaleFactor}px`,
          transform: `translateY(${(1 - intro) * 32 * scaleFactor}px)`,
          opacity: intro,
        }}
      >
        <div
          style={{
            fontSize: 13 * scaleFactor,
            letterSpacing: 3 * scaleFactor,
            textTransform: 'uppercase',
            color: SANIAVERSE_THEME.colors.cyanHolo,
            fontFamily: SANIAVERSE_THEME.typography.mono,
            marginBottom: 12 * scaleFactor,
            opacity: badgeIn,
          }}
        >
          BENCHMARK TEST A · 2D MOTION
        </div>

        <div
          style={{
            fontSize: 42 * scaleFactor,
            fontWeight: 800,
            lineHeight: 1.08,
            color: SANIAVERSE_THEME.colors.labIvory,
            marginBottom: 14 * scaleFactor,
          }}
        >
          SaniaVerse
          <br />
          <span style={{ color: SANIAVERSE_THEME.colors.mauveHijab }}>
            Studio
          </span>
        </div>

        <div
          style={{
            marginTop: 18 * scaleFactor,
            padding: `${12 * scaleFactor}px ${18 * scaleFactor}px`,
            borderRadius: 12 * scaleFactor,
            backgroundColor: 'rgba(43, 25, 77, 0.72)',
            border: `1px solid rgba(158, 111, 163, 0.45)`,
            transform: `translateY(${(1 - cardSlide) * 24 * scaleFactor}px)`,
            opacity: cardSlide,
          }}
        >
          <div
            style={{
              fontSize: 15 * scaleFactor,
              fontWeight: 600,
              color: SANIAVERSE_THEME.colors.amberGold,
            }}
          >
            {width}×{height} @ {fps} FPS · Frame {frame + 1}/{durationInFrames}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
