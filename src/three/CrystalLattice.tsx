import React, { useMemo } from 'react';

export interface CrystalLatticeProps {
  /** 0..1 push-in / reveal progress */
  revealProgress: number;
  rotation?: [number, number, number];
}

/**
 * SH22 — Schematic amber/yellow repeating crystalline lattice motif
 * (used while full CCDC CIF packing remains blocked; no fake blue crystals).
 */
export const CrystalLattice: React.FC<CrystalLatticeProps> = ({
  revealProgress,
  rotation = [0.42, 0.55, 0.12],
}) => {
  const nodes = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    const step = 0.92;
    for (const x of [-1, 0, 1]) {
      for (const y of [-1, 0, 1]) {
        for (const z of [-1, 0, 1]) {
          pts.push([x * step, y * step, z * step]);
        }
      }
    }
    return pts;
  }, []);

  const edges = useMemo(() => {
    const lines: Array<{ pos: [number, number, number]; rot: [number, number, number]; len: number }> = [];
    const step = 0.92;
    for (const a of [-1, 0, 1]) {
      for (const b of [-1, 0, 1]) {
        lines.push({ pos: [0, a * step, b * step], rot: [0, 0, Math.PI / 2], len: step * 2 });
        lines.push({ pos: [a * step, 0, b * step], rot: [0, 0, 0], len: step * 2 });
        lines.push({ pos: [a * step, b * step, 0], rot: [Math.PI / 2, 0, 0], len: step * 2 });
      }
    }
    return lines;
  }, []);

  return (
    <group rotation={rotation} scale={0.75 + 0.18 * revealProgress}>
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshPhysicalMaterial
            color="#F4B860"
            metalness={0.18}
            roughness={0.16}
            clearcoat={0.85}
            emissive="#D9822B"
            emissiveIntensity={0.28}
            transparent
            opacity={0.72 + 0.28 * revealProgress}
          />
        </mesh>
      ))}
      {edges.map((e, i) => (
        <mesh key={`e-${i}`} position={e.pos} rotation={e.rot}>
          <cylinderGeometry args={[0.016, 0.016, e.len, 8]} />
          <meshBasicMaterial
            color="#FFD788"
            transparent
            opacity={0.32 * revealProgress}
          />
        </mesh>
      ))}
    </group>
  );
};
