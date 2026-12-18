import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import type { MoleculeDefinition } from '../chemistry/molecules';

interface BondMeshProps {
  start: [number, number, number];
  end: [number, number, number];
}

const BondCylinder: React.FC<BondMeshProps> = ({ start, end }) => {
  const { midpoint, length, quaternion } = useMemo(() => {
    const vStart = new THREE.Vector3(...start);
    const vEnd = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(vEnd, vStart);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(vStart, vEnd).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    return {
      midpoint: [mid.x, mid.y, mid.z] as [number, number, number],
      length: len,
      quaternion: quat,
    };
  }, [start, end]);

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[0.1, 0.1, length, 20]} />
      <meshStandardMaterial color="#8DA4C8" metalness={0.35} roughness={0.25} />
    </mesh>
  );
};

interface MoleculeRigProps {
  molecule: MoleculeDefinition;
}

const MoleculeRig: React.FC<MoleculeRigProps> = ({ molecule }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const t = frame / Math.max(1, durationInFrames - 1);
  const rotY = interpolate(t, [0, 1], [0, Math.PI * 2]);
  const rotX = Math.sin(t * Math.PI * 2) * 0.25;
  const camZ = interpolate(t, [0, 0.5, 1], [5.8, 4.7, 5.4]);
  const camY = interpolate(t, [0, 1], [0.6, -0.35]);

  const atomMap = useMemo(() => {
    const map = new Map<string, [number, number, number]>();
    for (const atom of molecule.atoms) {
      map.set(atom.id, atom.position);
    }
    return map;
  }, [molecule.atoms]);

  return (
    <>
      <color attach="background" args={['#0B0818']} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color="#FFFFFF" />
      <pointLight position={[-4, -3, 3]} intensity={1.2} color="#48D1FF" />
      <pointLight position={[3, -4, -3]} intensity={0.9} color="#9E6FA3" />

      <group position={[0, 0.2, 5.5 - camZ]} rotation={[0, 0, 0]}>
        <group position={[0, -camY * 0.4, 0]} rotation={[rotX, rotY, 0]}>
          {molecule.atoms.map((atom) => (
            <mesh key={atom.id} position={atom.position}>
              <sphereGeometry args={[atom.radius, 32, 32]} />
              <meshStandardMaterial
                color={atom.color}
                metalness={0.22}
                roughness={0.24}
                emissive={atom.element === 'C' ? '#192238' : '#233554'}
                emissiveIntensity={0.35}
              />
            </mesh>
          ))}

          {molecule.bonds.map((bond) => {
            const p1 = atomMap.get(bond.from);
            const p2 = atomMap.get(bond.to);
            if (!p1 || !p2) return null;
            return <BondCylinder key={bond.id} start={p1} end={p2} />;
          })}
        </group>
      </group>
    </>
  );
};

export interface MoleculeSceneProps {
  width: number;
  height: number;
  molecule: MoleculeDefinition;
}

export const MoleculeScene: React.FC<MoleculeSceneProps> = ({
  width,
  height,
  molecule,
}) => {
  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, 0, 5.5], fov: 42 }}
      style={{ width: '100%', height: '100%' }}
    >
      <MoleculeRig molecule={molecule} />
    </ThreeCanvas>
  );
};
