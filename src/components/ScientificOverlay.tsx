import React from 'react';
import { interpolate } from 'remotion';
import { SANIAVERSE_THEME } from '../theme/tokens';

export interface ScientificTitleBadgeProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  scaleFactor: number;
  opacity?: number;
  yOffset?: number;
}

export const ScientificTitleBadge: React.FC<ScientificTitleBadgeProps> = ({
  eyebrow,
  title,
  subtitle,
  scaleFactor,
  opacity = 1,
  yOffset = 0,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 56 * scaleFactor,
        left: 26 * scaleFactor,
        right: 64 * scaleFactor, // reserve right-edge Shorts safe zone
        opacity,
        transform: `translateY(${yOffset * scaleFactor}px)`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          gap: 4 * scaleFactor,
          padding: `${10 * scaleFactor}px ${14 * scaleFactor}px`,
          borderRadius: 12 * scaleFactor,
          background: 'rgba(11, 8, 24, 0.72)',
          border: '1px solid rgba(135, 184, 255, 0.28)',
          backdropFilter: 'blur(6px)',
        }}
      >
        <div
          style={{
            fontSize: 10.5 * scaleFactor,
            fontFamily: SANIAVERSE_THEME.typography.mono,
            letterSpacing: 1.6 * scaleFactor,
            color: SANIAVERSE_THEME.colors.cyanHolo,
            textTransform: 'uppercase',
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            fontSize: 22 * scaleFactor,
            fontWeight: 700,
            lineHeight: 1.15,
            color: SANIAVERSE_THEME.colors.labIvory,
            fontFamily: SANIAVERSE_THEME.typography.display,
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div
            style={{
              fontSize: 11.5 * scaleFactor,
              color: SANIAVERSE_THEME.colors.slateMuted,
              fontFamily: SANIAVERSE_THEME.typography.display,
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export interface AtomKeyFooterProps {
  scaleFactor: number;
  items: Array<{ color: string; label: string }>;
  footnote?: string;
  opacity?: number;
}

export const AtomKeyFooter: React.FC<AtomKeyFooterProps> = ({
  scaleFactor,
  items,
  footnote,
  opacity = 1,
}) => {
  const safeOpacity = interpolate(opacity, [0, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 132 * scaleFactor, // keep bottom Shorts UI area clear
        left: 26 * scaleFactor,
        right: 68 * scaleFactor,
        opacity: safeOpacity,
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
          padding: `${7 * scaleFactor}px ${11 * scaleFactor}px`,
          borderRadius: 10 * scaleFactor,
          background: 'rgba(11, 8, 24, 0.72)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
        }}
      >
        {items.map((item) => (
          <div
            key={item.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5 * scaleFactor,
              fontSize: 10.5 * scaleFactor,
              color: SANIAVERSE_THEME.colors.labIvory,
              fontFamily: SANIAVERSE_THEME.typography.mono,
            }}
          >
            <span
              style={{
                width: 8.5 * scaleFactor,
                height: 8.5 * scaleFactor,
                borderRadius: '50%',
                backgroundColor: item.color,
                display: 'inline-block',
              }}
            />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
      {footnote ? (
        <div
          style={{
            fontSize: 10 * scaleFactor,
            color: SANIAVERSE_THEME.colors.slateMuted,
            fontFamily: SANIAVERSE_THEME.typography.mono,
          }}
        >
          {footnote}
        </div>
      ) : null}
    </div>
  );
};
