import React from 'react';
import {
  Bloom,
  EffectComposer,
  Vignette,
} from '@react-three/postprocessing';

export interface CinematicEffectsProps {
  bloomIntensity?: number;
  bloomThreshold?: number;
  vignetteDarkness?: number;
  enabled?: boolean;
}

/**
 * Post-processing stack for R3F + Remotion.
 * Uses multisampling={0} for reliable software WebGL (swangle) compatibility
 * and high luminanceThreshold so official atom colors remain true.
 */
export const CinematicEffects: React.FC<CinematicEffectsProps> = ({
  bloomIntensity = 0.28,
  bloomThreshold = 0.9,
  vignetteDarkness = 0.42,
  enabled = true,
}) => {
  if (!enabled) return null;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={bloomIntensity}
        luminanceThreshold={bloomThreshold}
        luminanceSmoothing={0.22}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.22} darkness={vignetteDarkness} />
    </EffectComposer>
  );
};
