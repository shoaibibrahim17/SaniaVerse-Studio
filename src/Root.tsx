import React from 'react';
import { Composition } from 'remotion';
import { TestAMotion } from './compositions/TestAMotion';
import { TestBMolecule } from './compositions/TestBMolecule';
import { SANIAVERSE_THEME } from './theme/tokens';

export const RemotionRoot: React.FC = () => {
  const { previewWidth, previewHeight, fps } = SANIAVERSE_THEME.video;
  const fiveSeconds = fps * 5;

  return (
    <>
      <Composition
        id="TestAMotion"
        component={TestAMotion}
        durationInFrames={fiveSeconds}
        fps={fps}
        width={previewWidth}
        height={previewHeight}
      />
      <Composition
        id="TestBMolecule"
        component={TestBMolecule}
        durationInFrames={fiveSeconds}
        fps={fps}
        width={previewWidth}
        height={previewHeight}
      />
    </>
  );
};
