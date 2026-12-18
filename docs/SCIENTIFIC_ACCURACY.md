# Scientific Accuracy Policy — SaniaVerse Studio

## Core Principle
SaniaVerse Studio blends cinematic wonder with rigorous science communication. Visual appeal never overrides factual accuracy.

## Mandatory Model Classification
Every 3D or 2D molecular visualization must declare `accuracy: 'scientific' | 'artistic'` in code (`src/chemistry/molecules.ts`):
- **`scientific` mode**:
  - Uses verified bond angles, relative atomic radii, standard CPK-inspired or clearly keyed element colors, and accurate bond orders (single/double/triple/aromatic).
  - Example: Tetrahedral Methane (`CH4`) maintains `109.5°` H–C–H angles.
- **`artistic` mode**:
  - Used only for stylized macro metaphors, cosmic/microscopic energy visuals (`SAN_R11` aesthetic), or glowing holographic flourishes—and must never misrepresent real molecular connectivity or valence rules.

## Verification Checklist per Episode
1. Cite peer-reviewed or standard chemical references (IUPAC / PubChem / textbooks) in `projects/<EPISODE>/research/`.
2. Double-check chemical formulas, bond counts, charge states, and scale analogies in narration before visual assembly.
3. Explicitly label conceptual or artistic animations when scale or electron clouds are simplified for clarity.
