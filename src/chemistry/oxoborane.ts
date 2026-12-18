export const SPEC_ATOM_COLORS = {
  B: '#78B967',
  O: '#D9484E',
  C: '#30333D',
  N: '#547FD7',
  H: '#F1F2F6',
  R: '#8B7BA8', // Neutral schematic substituent placeholder (not an element)
} as const;

export type OxoboraneAtomElement = keyof typeof SPEC_ATOM_COLORS;

export interface OxoboraneAtom {
  id: string;
  element: OxoboraneAtomElement;
  label: string;
  positionA: [number, number, number];
  radius: number;
}

export interface OxoboraneBond {
  id: string;
  from: string;
  to: string;
  order: 1 | 2 | 3;
}

export interface OxoboraneModelSpec {
  id: string;
  ccdcId?: number;
  title: string;
  subtitle: string;
  coordinateStatus: 'schematic_scalar_core' | 'schematic_transient';
  boLengthA: number;
  bbLengthA?: number;
  bboAngleDeg?: number;
  boBoronCharge?: number;
  lumoEv?: number;
  atoms: OxoboraneAtom[];
  bonds: OxoboraneBond[];
}

export const TRANSIENT_RBO_SCHEMATIC: OxoboraneModelSpec = {
  id: 'transient_rbo',
  title: 'Transient R–B≡O',
  subtitle: 'Schematic unit • High localized polarity',
  coordinateStatus: 'schematic_transient',
  boLengthA: 1.21,
  boBoronCharge: 1.09,
  lumoEv: 0.2,
  atoms: [
    { id: 'R', element: 'R', label: 'R', positionA: [-1.52, 0, 0], radius: 0.42 },
    { id: 'B_terminal', element: 'B', label: 'B', positionA: [0, 0, 0], radius: 0.5 },
    { id: 'O', element: 'O', label: 'O', positionA: [1.21, 0, 0], radius: 0.46 },
  ],
  bonds: [
    { id: 'r_b', from: 'R', to: 'B_terminal', order: 1 },
    { id: 'b_o', from: 'B_terminal', to: 'O', order: 3 },
  ],
};

function makeScalarCoreSpec(opts: {
  id: '1a' | '1b' | '1c';
  ccdcId: number;
  boLengthA: number;
  bbLengthA: number;
  bboAngleDeg: number;
  boBoronCharge: number;
  lumoEv: number;
  oPos: [number, number, number];
}): OxoboraneModelSpec {
  return {
    id: opts.id,
    ccdcId: opts.ccdcId,
    title: `Stabilized ${opts.id} (R–B–B≡O)`,
    subtitle: `Scalar core (CCDC ${opts.ccdcId}) • Schematic R`,
    coordinateStatus: 'schematic_scalar_core',
    boLengthA: opts.boLengthA,
    bbLengthA: opts.bbLengthA,
    bboAngleDeg: opts.bboAngleDeg,
    boBoronCharge: opts.boBoronCharge,
    lumoEv: opts.lumoEv,
    atoms: [
      { id: 'R', element: 'R', label: 'R (CAAC)', positionA: [-2.85, -0.26, 0], radius: 0.44 },
      { id: 'B_sub', element: 'B', label: 'B', positionA: [-opts.bbLengthA, 0, 0], radius: 0.5 },
      { id: 'B_terminal', element: 'B', label: 'B', positionA: [0, 0, 0], radius: 0.5 },
      { id: 'O', element: 'O', label: 'O', positionA: opts.oPos, radius: 0.46 },
    ],
    bonds: [
      { id: 'r_bsub', from: 'R', to: 'B_sub', order: 1 },
      { id: 'bb_single', from: 'B_sub', to: 'B_terminal', order: 1 },
      { id: 'bo_triple', from: 'B_terminal', to: 'O', order: 3 },
    ],
  };
}

export const OXOBORANE_1A_SCALAR_CORE = makeScalarCoreSpec({
  id: '1a',
  ccdcId: 2540135,
  boLengthA: 1.208,
  bbLengthA: 1.669,
  bboAngleDeg: 176.2,
  boBoronCharge: 0.97,
  lumoEv: 3.13,
  oPos: [1.2053442, 0.0800589, 0],
});

export const OXOBORANE_1B_SCALAR_CORE = makeScalarCoreSpec({
  id: '1b',
  ccdcId: 2540129,
  boLengthA: 1.212,
  bbLengthA: 1.66,
  bboAngleDeg: 174.0,
  boBoronCharge: 0.97,
  lumoEv: 3.28,
  oPos: [1.2053605, 0.1266885, 0],
});

export const OXOBORANE_1C_SCALAR_CORE = makeScalarCoreSpec({
  id: '1c',
  ccdcId: 2540054,
  boLengthA: 1.217,
  bbLengthA: 1.659,
  bboAngleDeg: 179.5,
  boBoronCharge: 0.92,
  lumoEv: 2.88,
  oPos: [1.2169537, 0.0106202, 0],
});

export const OXOBORANE_VARIANTS = [
  OXOBORANE_1A_SCALAR_CORE,
  OXOBORANE_1B_SCALAR_CORE,
  OXOBORANE_1C_SCALAR_CORE,
] as const;

export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
