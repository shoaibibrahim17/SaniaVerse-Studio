export type MolecularModelAccuracy = 'scientific' | 'artistic';

export interface AtomSpec {
  id: string;
  element: 'C' | 'H' | 'O' | 'N';
  position: [number, number, number];
  radius: number;
  color: string;
}

export interface BondSpec {
  id: string;
  from: string;
  to: string;
  order: 1 | 2;
}

export interface MoleculeDefinition {
  name: string;
  formula: string;
  accuracy: MolecularModelAccuracy;
  geometryNote: string;
  atoms: AtomSpec[];
  bonds: BondSpec[];
}

/**
 * Deterministic tetrahedral Methane (CH4) benchmark model (scaled bond length = 1.65).
 * Scientifically accurate 109.5 deg tetrahedral vertex directions.
 */
const TETRA_D = 1.65 / Math.sqrt(3);

export const METHANE_SCIENTIFIC_BENCHMARK: MoleculeDefinition = {
  name: 'Methane',
  formula: 'CH4',
  accuracy: 'scientific',
  geometryNote: 'Tetrahedral geometry (109.5° H-C-H bond angle)',
  atoms: [
    { id: 'C1', element: 'C', position: [0, 0, 0], radius: 0.56, color: '#383E4A' },
    { id: 'H1', element: 'H', position: [TETRA_D, TETRA_D, TETRA_D], radius: 0.31, color: '#E8F1FF' },
    { id: 'H2', element: 'H', position: [-TETRA_D, -TETRA_D, TETRA_D], radius: 0.31, color: '#E8F1FF' },
    { id: 'H3', element: 'H', position: [-TETRA_D, TETRA_D, -TETRA_D], radius: 0.31, color: '#E8F1FF' },
    { id: 'H4', element: 'H', position: [TETRA_D, -TETRA_D, -TETRA_D], radius: 0.31, color: '#E8F1FF' },
  ],
  bonds: [
    { id: 'b1', from: 'C1', to: 'H1', order: 1 },
    { id: 'b2', from: 'C1', to: 'H2', order: 1 },
    { id: 'b3', from: 'C1', to: 'H3', order: 1 },
    { id: 'b4', from: 'C1', to: 'H4', order: 1 },
  ],
};
