import React, { useMemo } from 'react';
import * as THREE from 'three';
import { SPEC_ATOM_COLORS } from '../chemistry/oxoborane';

interface SingleBondProps {
  start: [number, number, number];
  end: [number, number, number];
  opacity?: number;
}

const SingleBond: React.FC<SingleBondProps> = ({ start, end, opacity = 1 }) => {
  const { mid, len, quat } = useMemo(() => {
    const v0 = new THREE.Vector3(...start);
    const v1 = new THREE.Vector3(...end);
    const d = new THREE.Vector3().subVectors(v1, v0);
    return {
      mid: [
        (v0.x + v1.x) * 0.5,
        (v0.y + v1.y) * 0.5,
        (v0.z + v1.z) * 0.5,
      ] as [number, number, number],
      len: d.length(),
      quat: new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        d.clone().normalize(),
      ),
    };
  }, [start, end]);

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.068, 0.068, len, 20]} />
      <meshPhysicalMaterial
        color="#BCC8DA"
        metalness={0.45}
        roughness={0.22}
        clearcoat={0.45}
        transparent={opacity < 0.999}
        opacity={opacity}
      />
    </mesh>
  );
};

interface TrigonalBO3UnitProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  opacity?: number;
}

/**
 * Planar trigonal BO3 borate structural motif (120-deg B-O single bonds).
 * Schematic anionic motif only (not a free neutral BO3 molecule).
 */
const TrigonalBO3Unit: React.FC<TrigonalBO3UnitProps> = ({
  position,
  rotation = [0, 0, 0],
  opacity = 1,
}) => {
  const r = 1.15;
  const oPositions: Array<[number, number, number]> = useMemo(
    () => [
      [r, 0, 0],
      [-r * 0.5, r * 0.866, 0],
      [-r * 0.5, -r * 0.866, 0],
    ],
    [],
  );

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <sphereGeometry args={[0.38, 32, 32]} />
        <meshPhysicalMaterial
          color={SPEC_ATOM_COLORS.B}
          roughness={0.2}
          clearcoat={0.75}
          transparent={opacity < 0.999}
          opacity={opacity}
        />
      </mesh>
      {oPositions.map((op, i) => (
        <React.Fragment key={i}>
          <mesh position={op}>
            <sphereGeometry args={[0.34, 32, 32]} />
            <meshPhysicalMaterial
              color={SPEC_ATOM_COLORS.O}
              roughness={0.2}
              clearcoat={0.75}
              transparent={opacity < 0.999}
              opacity={opacity}
            />
          </mesh>
          <SingleBond start={[0, 0, 0]} end={op} opacity={opacity} />
        </React.Fragment>
      ))}
    </group>
  );
};

export interface BorateMotifProps {
  /** 0..1 network visibility (fades cleanly at end to dissolve toward SH11) */
  networkOpacity?: number;
  rotation?: [number, number, number];
}

/**
 * SH10 — Common borate structural motif network of planar BO3 units.
 */
export const BorateMotif: React.FC<BorateMotifProps> = ({
  networkOpacity = 1,
  rotation = [0.22, 0, 0],
}) => {
  return (
    <group rotation={rotation} scale={0.74}>
      <TrigonalBO3Unit position={[0, 0, 0]} opacity={networkOpacity} />
      <TrigonalBO3Unit
        position={[-1.9, 1.15, -0.5]}
        rotation={[0.1, 0.25, 0.4]}
        opacity={networkOpacity * 0.72}
      />
      <TrigonalBO3Unit
        position={[1.85, -1.2, -0.65]}
        rotation={[-0.15, -0.2, -0.35]}
        opacity={networkOpacity * 0.72}
      />
    </group>
  );
};
