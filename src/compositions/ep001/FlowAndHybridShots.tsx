import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { SANIAVERSE_THEME } from '../../theme/tokens';
import { smoothSpring } from '../../animation/deterministic';
import { OxoboraneCore } from '../../three/OxoboraneCore';
import { OXOBORANE_1A_SCALAR_CORE } from '../../chemistry/oxoborane';
import { SH22CrystalLatticePlate } from './SH22CrystalLatticePlate';

interface RestrainedLabelProps {
  text: string;
  subtext?: string;
  position?: 'top' | 'lower';
}

const RestrainedBadge: React.FC<RestrainedLabelProps> = ({
  text,
  subtext,
  position = 'top',
}) => {
  const frame = useCurrentFrame();
  const { width, fps } = useVideoConfig();
  const s = width / 540;
  const opacity = 0.35 + 0.65 * smoothSpring(frame, fps, 2, 16);

  return (
    <div
      style={{
        position: 'absolute',
        ...(position === 'top' ? { top: 56 * s } : { bottom: 132 * s }),
        left: 24 * s,
        right: 60 * s,
        opacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          gap: 3 * s,
          padding: `${9 * s}px ${14 * s}px`,
          borderRadius: 11 * s,
          background: 'rgba(11, 8, 24, 0.76)',
          border: '1px solid rgba(135, 184, 255, 0.35)',
        }}
      >
        <div
          style={{
            fontSize: 18 * s,
            fontWeight: 800,
            color: SANIAVERSE_THEME.colors.labIvory,
            fontFamily: SANIAVERSE_THEME.typography.display,
          }}
        >
          {text}
        </div>
        {subtext ? (
          <div
            style={{
              fontSize: 12 * s,
              color: SANIAVERSE_THEME.colors.cyanHolo,
              fontFamily: SANIAVERSE_THEME.typography.mono,
            }}
          >
            {subtext}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const FlowVideoShot: React.FC<{
  srcPath: string;
  badgeText?: string;
  badgeSubtext?: string;
  badgePosition?: 'top' | 'lower';
}> = ({ srcPath, badgeText, badgeSubtext, badgePosition = 'top' }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <OffthreadVideo
        src={staticFile(srcPath)}
        muted
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      {badgeText ? (
        <RestrainedBadge
          text={badgeText}
          subtext={badgeSubtext}
          position={badgePosition}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * SH08 Hybrid: Sania gestures toward circular platform while a floating 3D
 * schematic oxoborane hologram materializes on the right-side platform.
 */
export const SH08HybridPlatform: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const holoIn = interpolate(frame, [20, 48], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const t = frame / Math.max(1, durationInFrames - 1);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <OffthreadVideo
        src={staticFile('footage/SH08.mp4')}
        muted
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <AbsoluteFill style={{ opacity: holoIn, pointerEvents: 'none' }}>
        <ThreeCanvas
          width={width}
          height={height}
          gl={{ alpha: true }}
          camera={{ position: [0, 0, 7.6], fov: 40 }}
          style={{ width: '100%', height: '100%', background: 'transparent' }}
        >
          <ambientLight intensity={0.85} />
          <directionalLight position={[3, 4, 5]} intensity={1.7} color="#FFFFFF" />
          <pointLight position={[1.2, -0.8, 2.5]} intensity={1.4} color="#48D1FF" />
          <OxoboraneCore
            model={OXOBORANE_1A_SCALAR_CORE}
            position={[0.72, -0.45 + Math.sin(t * Math.PI * 2) * 0.08, 0]}
            rotation={[0.22, t * 1.4, 0.08]}
            scale={0.34}
            bondHighlight={0.8}
          />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * SH16 Hybrid: Sania stands between two holographic pedestals;
 * crisp affiliation cards appear over the left and right pedestals.
 */
export const SH16HybridAffiliations: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, fps } = useVideoConfig();
  const s = width / 540;
  const cardIn = smoothSpring(frame, fps, 10, 16);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <OffthreadVideo
        src={staticFile('footage/SH16.mp4')}
        muted
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <div
        style={{
          position: 'absolute',
          top: '56%',
          left: 16 * s,
          right: 16 * s,
          display: 'flex',
          justifyContent: 'space-between',
          gap: 10 * s,
          opacity: cardIn,
          transform: `translateY(${(1 - cardIn) * 14 * s}px)`,
          pointerEvents: 'none',
        }}
      >
        {[
          { city: 'Würzburg', country: 'Germany' },
          { city: 'Tezpur University', country: 'India' },
        ].map((item) => (
          <div
            key={item.city}
            style={{
              width: '44%',
              padding: `${8 * s}px ${10 * s}px`,
              borderRadius: 10 * s,
              background: 'rgba(11, 18, 38, 0.8)',
              border: '1px solid rgba(72, 209, 255, 0.55)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 13.5 * s,
                fontWeight: 800,
                color: SANIAVERSE_THEME.colors.labIvory,
                fontFamily: SANIAVERSE_THEME.typography.display,
              }}
            >
              {item.city}
            </div>
            <div
              style={{
                fontSize: 11.5 * s,
                fontWeight: 700,
                color: SANIAVERSE_THEME.colors.cyanHolo,
                fontFamily: SANIAVERSE_THEME.typography.mono,
                marginTop: 2 * s,
              }}
            >
              {item.country}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/**
 * SH22 Hybrid: Amber/yellow crystal vial closeup transitions into schematic lattice.
 */
export const SH22HybridCrystal: React.FC = () => {
  const frame = useCurrentFrame();
  const latticeOpacity = interpolate(frame, [50, 72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      {latticeOpacity < 0.99 && (
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile('footage/SH22.mp4')}
            muted
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <RestrainedBadge
            text="Illustrative amber crystals"
            subtext="Dry/inert conditions (argon / vacuum)"
            position="top"
          />
        </AbsoluteFill>
      )}
      {latticeOpacity > 0.01 && (
        <AbsoluteFill style={{ opacity: latticeOpacity }}>
          <SH22CrystalLatticePlate />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/**
 * SH23 Hybrid: Sania studies holographic glass display with abstract research graphics.
 */
export const SH23HybridResearchDisplay: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, fps } = useVideoConfig();
  const s = width / 540;
  const panelIn = smoothSpring(frame, fps, 14, 16);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <OffthreadVideo
        src={staticFile('footage/SH23.mp4')}
        muted
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <div
        style={{
          position: 'absolute',
          top: '30%',
          right: 22 * s,
          width: '44%',
          padding: `${12 * s}px`,
          borderRadius: 12 * s,
          background: 'rgba(10, 22, 42, 0.72)',
          border: '1px solid rgba(72, 209, 255, 0.5)',
          opacity: panelIn,
          transform: `translateY(${(1 - panelIn) * 10 * s}px)`,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontSize: 10.5 * s,
            fontFamily: SANIAVERSE_THEME.typography.mono,
            color: SANIAVERSE_THEME.colors.cyanHolo,
          }}
        >
          OXOBORANE CHEMISTRY
        </div>
        <div
          style={{
            fontSize: 15 * s,
            fontWeight: 800,
            color: SANIAVERSE_THEME.colors.labIvory,
            marginTop: 4 * s,
            lineHeight: 1.2,
          }}
        >
          Further oxoborane research
        </div>
        <div
          style={{
            fontSize: 11 * s,
            color: SANIAVERSE_THEME.colors.slateMuted,
            marginTop: 4 * s,
          }}
        >
          B≡O reactivity &amp; bonding studies
        </div>
      </div>
    </AbsoluteFill>
  );
};
