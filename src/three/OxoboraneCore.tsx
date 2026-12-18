import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  SPEC_ATOM_COLORS,
  type OxoboraneAtom,
  type OxoboraneBond,
  type OxoboraneModelSpec,
} from '../chemistry/oxoborane';

interface BondGeometryProps {
  start: [number, number, number];
  end: [number, number, number];
  order: 1 | 2 | 3;
  tripleRevealProgress?: number; // 0..1 animates flanking pi-bond cylinders outward
  tripleOffset?: number;
  highlightFactor?: number;
}

const BondSet: React.FC<BondGeometryProps> = ({
  start,
  end,
  order,
  tripleRevealProgress = 1,
  tripleOffset = 0.14,
  highlightFactor = 0,
}) => {
  const { midpoint, length, quaternion, perpA, perpB } = useMemo(() => {
    const vStart = new THREE.Vector3(...start);
    const vEnd = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(vEnd, vStart);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(vStart, vEnd).multiplyScalar(0.5);
    const unit = dir.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      unit,
    );

    // Choose perpendicular basis facing camera Z so triple cylinders remain separable
    const refUp = Math.abs(unit.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const pA = new THREE.Vector3().crossVectors(unit, new THREE.Vector3(0, 0, 1));
    if (pA.lengthSq() < 1e-4) {
      pA.crossVectors(unit, refUp);
    }
    pA.normalize();
    const pB = new THREE.Vector3().crossVectors(unit, pA).normalize();

    return {
      midpoint: mid,
      length: len,
      quaternion: quat,
      perpA: pA,
      perpB: pB,
    };
  }, [start, end]);

  const bondOffsets = useMemo(() => {
    if (order === 1) {
      return [{ offset: new THREE.Vector3(0, 0, 0), radius: 0.088, opacity: 1 }];
    }
    if (order === 2) {
      const d = 0.1;
      return [
        { offset: perpA.clone().multiplyScalar(d), radius: 0.068, opacity: 1 },
        { offset: perpA.clone().multiplyScalar(-d), radius: 0.068, opacity: 1 },
      ];
    }
    // Order 3: central sigma cylinder + two flanking cylinders resolving radially
    const spread = tripleOffset * tripleRevealProgress;
    const flankRadius = 0.044 * (0.45 + 0.55 * tripleRevealProgress);
    const flankOpacity = Math.min(1, tripleRevealProgress * 1.25);
    // Slight 20-deg tilt toward viewer for strong 3D depth separation
    const diag = perpA.clone().multiplyScalar(0.94).add(perpB.clone().multiplyScalar(0.34)).normalize();
    return [
      { offset: new THREE.Vector3(0, 0, 0), radius: 0.048, opacity: 1 },
      { offset: diag.clone().multiplyScalar(spread), radius: flankRadius, opacity: flankOpacity },
      { offset: diag.clone().multiplyScalar(-spread), radius: flankRadius, opacity: flankOpacity },
    ];
  }, [order, perpA, perpB, tripleRevealProgress, tripleOffset]);

  return (
    <group>
      {bondOffsets.map((item, idx) => {
        if (item.opacity <= 0.02) return null;
        const pos = midpoint.clone().add(item.offset);
        return (
          <mesh
            key={idx}
            position={[pos.x, pos.y, pos.z]}
            quaternion={quaternion}
          >
            <cylinderGeometry args={[item.radius, item.radius, length, 24]} />
            <meshPhysicalMaterial
              color="#BCC8DA"
              metalness={0.48}
              roughness={0.22}
              clearcoat={0.5}
              clearcoatRoughness={0.18}
              emissive="#87B8FF"
              emissiveIntensity={order === 3 ? 0.12 * highlightFactor : 0}
              transparent={item.opacity < 0.999}
              opacity={item.opacity}
            />
          </mesh>
        );
      })}
    </group>
  );
};

interface AtomSphereProps {
  atom: OxoboraneAtom;
  scale?: number;
}

const AtomSphere: React.FC<AtomSphereProps> = ({ atom, scale = 1 }) => {
  const color = SPEC_ATOM_COLORS[atom.element];
  const isPlaceholder = atom.element === 'R';

  return (
    <group position={atom.positionA}>
      <mesh>
        <sphereGeometry args={[atom.radius * scale, 40, 40]} />
        <meshPhysicalMaterial
          color={color}
          metalness={isPlaceholder ? 0.25 : 0.08}
          roughness={isPlaceholder ? 0.35 : 0.18}
          clearcoat={isPlaceholder ? 0.2 : 0.78}
          clearcoatRoughness={0.14}
          transparent={isPlaceholder}
          opacity={isPlaceholder ? 0.62 : 1}
        />
      </mesh>
      {isPlaceholder && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[atom.radius * scale * 1.18, 0.02, 16, 48]} />
          <meshStandardMaterial
            color="#C9B8E8"
            metalness={0.4}
            roughness={0.3}
            transparent
            opacity={0.7}
          />
        </mesh>
      )}
    </group>
  );
};

export interface OxoboraneCoreProps {
  model: OxoboraneModelSpec;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  tripleRevealProgress?: number;
  bondHighlight?: number;
}

/**
 * Reusable deterministic R-B-B≡O / R-B≡O molecular core renderer.
 * Uses explicit bond graph and official element colors from SPEC.
 */
export const OxoboraneCore: React.FC<OxoboraneCoreProps> = ({
  model,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  tripleRevealProgress = 1,
  bondHighlight = 0,
}) => {
  const atomMap = useMemo(() => {
    const m = new Map<string, [number, number, number]>();
    for (const a of model.atoms) {
      m.set(a.id, a.positionA);
    }
    return m;
  }, [model.atoms]);

  // Center the molecular core horizontally around its midpoint
  const centerOffset = useMemo<[number, number, number]>(() => {
    if (model.atoms.length === 0) return [0, 0, 0];
    let sx = 0;
    let sy = 0;
    let sz = 0;
    for (const a of model.atoms) {
      sx += a.positionA[0];
      sy += a.positionA[1];
      sz += a.positionA[2];
    }
    const n = model.atoms.length;
    return [-sx / n, -sy / n, -sz / n];
  }, [model.atoms]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={centerOffset}>
        {model.atoms.map((atom) => (
          <AtomSphere key={atom.id} atom={atom} />
        ))}
        {model.bonds.map((bond: OxoboraneBond) => {
          const p1 = atomMap.get(bond.from);
          const p2 = atomMap.get(bond.to);
          if (!p1 || !p2) return null;
          return (
            <BondSet
              key={bond.id}
              start={p1}
              end={p2}
              order={bond.order}
              tripleRevealProgress={bond.order === 3 ? tripleRevealProgress : 1}
              highlightFactor={bond.order === 3 ? bondHighlight : 0}
            />
          );
        })}
      </group>
    </group>
  );
};
