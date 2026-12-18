import React from 'react';
import { TRANSIENT_RBO_SCHEMATIC } from '../chemistry/oxoborane';
import { OxoboraneCore } from './OxoboraneCore';
import { PolarityField } from './PolarityField';

export interface ReactivityEncounterProps {
  /** 0..1 progression of abstract nucleophilic reactant approaching B */
  approachProgress: number;
  /** Slight shell squash factor right before encounter (0..1) */
  deformAmount?: number;
  /** Optional gentle rotation of the core */
  coreRotation?: [number, number, number];
  /** Freeze highlight near boron (SH15 mode) */
  freezeHighlight?: boolean;
}

/**
 * Reusable SH02 / SH15 conceptual reactivity encounter:
 * An abstract electron-rich reactant approaches the electron-poor Boron center
 * of the polarized R-B≡O unit, deforming the symbolic field and cutting/freezing
 * cleanly prior to bond breaking or invented reaction products.
 */
export const ReactivityEncounter: React.FC<ReactivityEncounterProps> = ({
  approachProgress,
  deformAmount = 0,
  coreRotation = [0.14, -0.18, 0.04],
  freezeHighlight = false,
}) => {
  // Reactant approaches from upper-right toward terminal Boron at ~[0.1, 0, 0]
  const rx = 2.45 - 1.72 * approachProgress;
  const ry = 1.65 - 1.18 * approachProgress;
  const rz = 0.85 - 0.55 * approachProgress;
  const pulse = 1 - 0.07 * deformAmount;

  return (
    <group scale={0.78}>
      <group rotation={coreRotation}>
        <OxoboraneCore model={TRANSIENT_RBO_SCHEMATIC} bondHighlight={0.85} />
        <PolarityField
          boronPosition={[0.1, 0, 0]}
          oxygenPosition={[1.31, 0, 0]}
          polarityIntensity={0.96}
          pulseScale={pulse}
          showDipoleRings
          phase={approachProgress}
        />
      </group>

      {/* Abstract incoming electron-rich reactant (stylized soft cloud + core, not a specific molecule) */}
      <group position={[rx, ry, rz]}>
        <mesh>
          <sphereGeometry args={[0.36, 32, 32]} />
          <meshPhysicalMaterial
            color="#F4B860"
            roughness={0.22}
            clearcoat={0.7}
            emissive="#FF9E3D"
            emissiveIntensity={freezeHighlight ? 0.55 : 0.3}
          />
        </mesh>
        <mesh scale={[1 + 0.14 * deformAmount, 1 - 0.08 * deformAmount, 1]}>
          <sphereGeometry args={[0.62, 28, 28]} />
          <meshBasicMaterial
            color="#FFD280"
            transparent
            opacity={0.24 + 0.16 * approachProgress}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
};
