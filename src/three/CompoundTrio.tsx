import React from 'react';
import { OXOBORANE_VARIANTS } from '../chemistry/oxoborane';
import { OxoboraneCore } from './OxoboraneCore';

export interface CompoundTrioProps {
  /** 0..1 glide across the 3 pedestals (1a, 1b, 1c) */
  glideProgress: number;
  activeIndex: number; // 0, 1, 2
}

/**
 * SH21 — Three matched pedestal tokens representing variants 1a, 1b, 1c
 * sharing the verified scalar R-B-B≡O core (CIFs blocked; no invented ligands).
 */
export const CompoundTrio: React.FC<CompoundTrioProps> = ({
  glideProgress,
  activeIndex,
}) => {
  const spacing = 2.65;
  const xOffset = (1 - glideProgress * 2) * spacing * 0.5;

  return (
    <group position={[xOffset, -0.05, 0]}>
      {OXOBORANE_VARIANTS.map((variant, idx) => {
        const px = (idx - 1) * spacing;
        const isActive = idx === activeIndex;
        return (
          <group key={variant.id} position={[px, 0, isActive ? 0.35 : -0.35]}>
            {/* Glass-and-gold sample pedestal */}
            <mesh position={[0, -0.78, 0]}>
              <cylinderGeometry args={[0.85, 0.98, 0.16, 36]} />
              <meshPhysicalMaterial
                color={isActive ? '#342A5E' : '#1E1938'}
                metalness={0.4}
                roughness={0.22}
                clearcoat={0.75}
              />
            </mesh>
            <mesh position={[0, -0.69, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.86, 0.022, 14, 48]} />
              <meshStandardMaterial
                color={isActive ? '#F4B860' : '#7D709E'}
                metalness={0.75}
                roughness={0.25}
              />
            </mesh>

            {/* Shared verified scalar R-B-B≡O core */}
            <OxoboraneCore
              model={variant}
              position={[0, 0.12, 0]}
              rotation={[0.18, idx * 0.32 - 0.32, 0]}
              scale={0.46}
              bondHighlight={isActive ? 0.8 : 0.25}
            />
          </group>
        );
      })}
    </group>
  );
};
