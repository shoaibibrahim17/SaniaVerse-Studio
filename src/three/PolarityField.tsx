import React, { useMemo } from 'react';
import * as THREE from 'three';

export interface PolarityFieldProps {
  /** World-space position of the Boron atom relative to molecule center */
  boronPosition: [number, number, number];
  /** World-space position of the Oxygen atom relative to molecule center */
  oxygenPosition: [number, number, number];
  /** 1.0 = high localized polarity (transient R-B≡O); 0.42 = reduced polarity (stabilized 1a) */
  polarityIntensity: number;
  /** Subtle deterministic breath factor (0.97..1.03) */
  pulseScale?: number;
}

/**
 * Symbolic schematic electrostatic/polarity field surface (NOT a computed DFT isosurface).
 * Uses smooth vertex-colored translucent envelope: cool blue (delta+) near B, warm coral-red (delta-) near O.
 */
export const PolarityField: React.FC<PolarityFieldProps> = ({
  boronPosition,
  oxygenPosition,
  polarityIntensity,
  pulseScale = 1,
}) => {
  const { geometry, midpoint, quaternion, length } = useMemo(() => {
    const vB = new THREE.Vector3(...boronPosition);
    const vO = new THREE.Vector3(...oxygenPosition);
    const dir = new THREE.Vector3().subVectors(vO, vB);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(vB, vO).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );

    const geo = new THREE.CapsuleGeometry(0.92, Math.max(0.6, len * 0.9), 20, 40);
    const posAttr = geo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);

    const colorPos = new THREE.Color('#4BA3FF'); // Schematic delta+ (electron-poor B side)
    const colorMid = new THREE.Color('#7B7BA6'); // Neutral transition
    const colorNeg = new THREE.Color('#FF5A67'); // Schematic delta- (electron-rich O side)
    const tmp = new THREE.Color();

    const halfSpan = Math.max(0.7, len * 0.5 + 0.65);
    for (let i = 0; i < posAttr.count; i++) {
      const y = posAttr.getY(i);
      const t = THREE.MathUtils.clamp((y + halfSpan) / (2 * halfSpan), 0, 1);
      // Higher intensity sharpens the red/blue contrast; lower intensity blends toward muted neutral
      const blendStrength = THREE.MathUtils.clamp(polarityIntensity, 0.25, 1.0);
      if (t < 0.5) {
        tmp.copy(colorPos).lerp(colorMid, t * 2);
      } else {
        tmp.copy(colorMid).lerp(colorNeg, (t - 0.5) * 2);
      }
      tmp.lerp(colorMid, (1 - blendStrength) * 0.55);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, midpoint: mid, quaternion: quat, length: len };
  }, [boronPosition, oxygenPosition, polarityIntensity]);

  void length;

  return (
    <mesh
      geometry={geometry}
      position={[midpoint.x, midpoint.y, midpoint.z]}
      quaternion={quaternion}
      scale={[pulseScale, pulseScale, pulseScale]}
    >
      <meshPhysicalMaterial
        vertexColors
        transparent
        opacity={0.18 + 0.2 * polarityIntensity}
        roughness={0.35}
        metalness={0.05}
        clearcoat={0.4}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export interface BorylenylHighlightProps {
  position: [number, number, number];
  radius?: number;
  intensity?: number;
}

/**
 * Soft translucent halo marking the electron-donating borylenyl substituent unit.
 */
export const BorylenylHighlight: React.FC<BorylenylHighlightProps> = ({
  position,
  radius = 1.05,
  intensity = 1,
}) => {
  return (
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
        <torusGeometry args={[radius * 1.06, 0.018, 12, 48]} />
        <meshBasicMaterial
          color="#7CEFC8"
          transparent
          opacity={0.45 * intensity}
        />
      </mesh>
    </group>
  );
};
