import React, { useMemo } from 'react';
import {
  OXOBORANE_1A_SCALAR_CORE,
  TRANSIENT_RBO_SCHEMATIC,
  type OxoboraneModelSpec,
} from '../chemistry/oxoborane';
import { OxoboraneCore } from './OxoboraneCore';
import { BorylenylHighlight, PolarityField } from './PolarityField';

function centeredAtomPos(
  model: OxoboraneModelSpec,
  atomId: string,
): [number, number, number] {
  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (const a of model.atoms) {
    sx += a.positionA[0];
    sy += a.positionA[1];
    sz += a.positionA[2];
  }
  const n = Math.max(1, model.atoms.length);
  const target = model.atoms.find((a) => a.id === atomId);
  if (!target) return [0, 0, 0];
  return [
    target.positionA[0] - sx / n,
    target.positionA[1] - sy / n,
    target.positionA[2] - sz / n,
  ];
}

export interface PolarityCompareProps {
  /** Identical synchronized orientation applied to both models */
  sharedRotation: [number, number, number];
  /** Animated reveal factor (0..1) for the polarity shells */
  fieldReveal: number;
  /** Subtle breathing pulse (e.g. 0.98..1.03) */
  pulseScale?: number;
  /** Deterministic phase 0..1 for subtle charge/donor flow cues */
  flowPhase?: number;
}

/**
 * Locked split comparison in 3D at identical magnification and orientation:
 * Top tier: Transient R-B≡O (high localized polarity, +1.09 B NBO charge)
 * Bottom tier: Stabilized 1a R-B-B≡O (reduced BO polarity, +0.97 B NBO charge)
 */
export const PolarityCompare: React.FC<PolarityCompareProps> = ({
  sharedRotation,
  fieldReveal,
  pulseScale = 1,
  flowPhase = 0,
}) => {
  const transientBO = useMemo(
    () => ({
      b: centeredAtomPos(TRANSIENT_RBO_SCHEMATIC, 'B_terminal'),
      o: centeredAtomPos(TRANSIENT_RBO_SCHEMATIC, 'O'),
    }),
    [],
  );

  const stabilizedBO = useMemo(
    () => ({
      bSub: centeredAtomPos(OXOBORANE_1A_SCALAR_CORE, 'B_sub'),
      bTerm: centeredAtomPos(OXOBORANE_1A_SCALAR_CORE, 'B_terminal'),
      o: centeredAtomPos(OXOBORANE_1A_SCALAR_CORE, 'O'),
    }),
    [],
  );

  const sharedScale = 0.56;

  return (
    <group>
      {/* Top Tier: Transient R-B≡O */}
      <group position={[0, 1.05, 0]} rotation={sharedRotation} scale={sharedScale}>
        <OxoboraneCore model={TRANSIENT_RBO_SCHEMATIC} bondHighlight={0.75} />
        <PolarityField
          boronPosition={transientBO.b}
          oxygenPosition={transientBO.o}
          polarityIntensity={0.98 * fieldReveal}
          pulseScale={pulseScale}
          showDipoleRings
          phase={flowPhase}
        />
      </group>

      {/* Bottom Tier: Stabilized 1a (R-B-B≡O) */}
      <group position={[0, -0.95, 0]} rotation={sharedRotation} scale={sharedScale}>
        <OxoboraneCore model={OXOBORANE_1A_SCALAR_CORE} bondHighlight={0.22} />
        <BorylenylHighlight
          position={stabilizedBO.bSub}
          donorTargetPosition={stabilizedBO.bTerm}
          radius={0.95}
          intensity={fieldReveal}
          phase={flowPhase}
        />
        <PolarityField
          boronPosition={stabilizedBO.bTerm}
          oxygenPosition={stabilizedBO.o}
          polarityIntensity={0.36 * fieldReveal}
          pulseScale={1 + (pulseScale - 1) * 0.35}
          showDipoleRings
          phase={flowPhase * 0.5}
        />
      </group>
    </group>
  );
};
