import React, { useMemo } from 'react';
import * as THREE from 'three';
import { SPEC_ATOM_COLORS } from '../chemistry/oxoborane';

export interface AtomIntroProps {
  /** 0..1 reveal/separation progress */
  progress: number;
  rotationY?: number;
}

/**
 * SH09 — Stylized Boron (B) and Oxygen (O) atomic spheres in microscopic space.
 * No fixed planetary electron orbits or false physical scale claims.
 */
export const AtomIntro: React.FC<AtomIntroProps> = ({
  progress,
  rotationY = 0,
}) => {
  const bPos = useMemo<[number, number, number]>(
    () => [-0.88 - 0.12 * (1 - progress), 0.18, 0.15],
    [progress],
  );
  const oPos = useMemo<[number, number, number]>(
    () => [0.88 + 0.12 * (1 - progress), -0.18, -0.15],
    [progress],
  );

  return (
    <group rotation={[0.08, rotationY, 0]}>
      {/* Boron (B) stylized sphere + soft aura */}
      <group position={bPos}>
        <mesh>
          <sphereGeometry args={[0.62, 48, 48]} />
          <meshPhysicalMaterial
            color={SPEC_ATOM_COLORS.B}
            metalness={0.08}
            roughness={0.18}
            clearcoat={0.82}
            clearcoatRoughness={0.12}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.8, 32, 32]} />
          <meshBasicMaterial
            color={SPEC_ATOM_COLORS.B}
            transparent
            opacity={0.12}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Oxygen (O) stylized sphere + soft aura */}
      <group position={oPos}>
        <mesh>
          <sphereGeometry args={[0.58, 48, 48]} />
          <meshPhysicalMaterial
            color={SPEC_ATOM_COLORS.O}
            metalness={0.08}
            roughness={0.18}
            clearcoat={0.82}
            clearcoatRoughness={0.12}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.76, 32, 32]} />
          <meshBasicMaterial
            color={SPEC_ATOM_COLORS.O}
            transparent
            opacity={0.12}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Subtle volumetric-style energy bridge hint without committing to a bond yet */}
      <mesh rotation={[0, 0, Math.atan2(oPos[1] - bPos[1], oPos[0] - bPos[0])]}>
        <cylinderGeometry args={[0.025, 0.025, 1.35, 16]} />
        <meshBasicMaterial
          color="#7CC6FF"
          transparent
          opacity={0.15 * progress}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
