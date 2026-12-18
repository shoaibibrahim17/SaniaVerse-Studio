import React, { useMemo } from 'react';
import * as THREE from 'three';

export interface PolarityFieldProps {
  /** World-space position of the Boron atom relative to molecule center */
  boronPosition: [number, number, number];
  /** World-space position of the Oxygen atom relative to molecule center */
  oxygenPosition: [number, number, number];
  /** 1.0 = high localized polarity (transient R-B≡O); 0.38 = reduced polarity (stabilized 1a) */
  polarityIntensity: number;
  /** Subtle deterministic breath factor (0.97..1.03) */
  pulseScale?: number;
  /** Show schematic dipole direction rings around the B≡O bond */
  showDipoleRings?: boolean;
  /** Deterministic animation phase 0..1 */
  phase?: number;
}

/**
 * Symbolic schematic electrostatic/polarity field surface (NOT a computed DFT isosurface).
 * High polarity renders tighter, higher-contrast blue (delta+) / coral-red (delta-) lobes
 * and dipole rings; stabilized polarity renders a wider, diffused, lower-contrast envelope.
 */
export const PolarityField: React.FC<PolarityFieldProps> = ({
  boronPosition,
  oxygenPosition,
  polarityIntensity,
  pulseScale = 1,
  showDipoleRings = true,
  phase = 0,
}) => {
  const { geometry, midpoint, quaternion, unitDir, len } = useMemo(() => {
    const vB = new THREE.Vector3(...boronPosition);
    const vO = new THREE.Vector3(...oxygenPosition);
    const dir = new THREE.Vector3().subVectors(vO, vB);
    const bondLen = dir.length();
    const mid = new THREE.Vector3().addVectors(vB, vO).multiplyScalar(0.5);
    const unit = dir.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      unit,
    );

    const shellRadius = polarityIntensity > 0.7 ? 0.88 : 1.02;
    const geo = new THREE.CapsuleGeometry(
      shellRadius,
      Math.max(0.6, bondLen * 0.92),
      24,
      44,
    );
    const posAttr = geo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);

    const colorPos = new THREE.Color('#3BA4FF'); // Schematic delta+ (electron-poor B)
    const colorMid = new THREE.Color('#6F7096'); // Neutral transition
    const colorNeg = new THREE.Color('#FF4B5C'); // Schematic delta- (electron-rich O)
    const tmp = new THREE.Color();

    const halfSpan = Math.max(0.7, bondLen * 0.5 + 0.65);
    const blendStrength = THREE.MathUtils.clamp(polarityIntensity, 0.2, 1.0);

    for (let i = 0; i < posAttr.count; i++) {
      const y = posAttr.getY(i);
      const t = THREE.MathUtils.clamp((y + halfSpan) / (2 * halfSpan), 0, 1);
      // Sharpen gradient when polarityIntensity is high; flatten when stabilized
      const curvedT =
        polarityIntensity > 0.7
          ? Math.pow(t, 0.82) / (Math.pow(t, 0.82) + Math.pow(1 - t, 0.82))
          : t;
      if (curvedT < 0.5) {
        tmp.copy(colorPos).lerp(colorMid, curvedT * 2);
      } else {
        tmp.copy(colorMid).lerp(colorNeg, (curvedT - 0.5) * 2);
      }
      tmp.lerp(colorMid, (1 - blendStrength) * 0.64);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return {
      geometry: geo,
      midpoint: mid,
      quaternion: quat,
      unitDir: unit,
      len: bondLen,
    };
  }, [boronPosition, oxygenPosition, polarityIntensity]);

  // Dipole polarization rings traveling subtly from B -> O in high-polarity state
  const ringOffsets = useMemo(() => {
    if (!showDipoleRings) return [];
    const count = polarityIntensity > 0.7 ? 3 : 1;
    return Array.from({ length: count }, (_, idx) => {
      const frac = ((phase + idx / count) % 1) - 0.5;
      return frac * len * 0.85;
    });
  }, [showDipoleRings, polarityIntensity, phase, len]);

  return (
    <group>
      <mesh
        geometry={geometry}
        position={[midpoint.x, midpoint.y, midpoint.z]}
        quaternion={quaternion}
        scale={[pulseScale, pulseScale, pulseScale]}
      >
        <meshPhysicalMaterial
          vertexColors
          transparent
          opacity={0.14 + 0.25 * polarityIntensity}
          roughness={0.32}
          metalness={0.04}
          clearcoat={0.45}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {ringOffsets.map((offsetDist, idx) => {
        const ringPos = midpoint.clone().addScaledVector(unitDir, offsetDist);
        const isPosSide = offsetDist < 0;
        const ringColor =
          polarityIntensity > 0.7
            ? isPosSide
              ? '#5BB7FF'
              : '#FF6B78'
            : '#8B9BB8';
        return (
          <mesh
            key={idx}
            position={[ringPos.x, ringPos.y, ringPos.z]}
            quaternion={quaternion}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry
              args={[
                polarityIntensity > 0.7 ? 0.62 : 0.68,
                polarityIntensity > 0.7 ? 0.018 : 0.011,
                12,
                40,
              ]}
            />
            <meshBasicMaterial
              color={ringColor}
              transparent
              opacity={polarityIntensity > 0.7 ? 0.58 : 0.24}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export interface BorylenylHighlightProps {
  position: [number, number, number];
  /** Optional target B_terminal position to render subtle sigma-donation pulses */
  donorTargetPosition?: [number, number, number];
  radius?: number;
  intensity?: number;
  phase?: number;
}

/**
 * Soft translucent halo marking the electron-donating borylenyl substituent unit,
 * plus subtle directional donor-flow beads along the B-B single bond.
 */
export const BorylenylHighlight: React.FC<BorylenylHighlightProps> = ({
  position,
  donorTargetPosition,
  radius = 1.02,
  intensity = 1,
  phase = 0,
}) => {
  const donorBeads = useMemo(() => {
    if (!donorTargetPosition) return [];
    const p0 = new THREE.Vector3(...position);
    const p1 = new THREE.Vector3(...donorTargetPosition);
    return [0, 0.5].map((shift) => {
      const t = (phase + shift) % 1;
      const p = p0.clone().lerp(p1, t);
      return {
        pos: [p.x, p.y, p.z] as [number, number, number],
        opacity: Math.sin(t * Math.PI) * 0.72 * intensity,
      };
    });
  }, [position, donorTargetPosition, phase, intensity]);

  return (
    <>
      <group position={position}>
        <mesh>
          <sphereGeometry args={[radius, 32, 32]} />
          <meshBasicMaterial
            color="#6CE0B8"
            transparent
            opacity={0.14 * intensity}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0.25, 0]}>
          <torusGeometry args={[radius * 1.05, 0.018, 12, 48]} />
          <meshBasicMaterial
            color="#7CEFC8"
            transparent
            opacity={0.5 * intensity}
          />
        </mesh>
      </group>
      {donorBeads.map((bead, idx) => (
        <mesh key={idx} position={bead.pos}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshBasicMaterial
            color="#8FF7D4"
            transparent
            opacity={bead.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
};
