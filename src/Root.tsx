import React from 'react';
import { Composition } from 'remotion';
import { TestAMotion } from './compositions/TestAMotion';
import { TestBMolecule } from './compositions/TestBMolecule';
import { EP001Shot11TripleBond } from './compositions/EP001Shot11TripleBond';
import { EP001Shot19PolarityCompare } from './compositions/EP001Shot19PolarityCompare';
import { SANIAVERSE_THEME } from './theme/tokens';

export const RemotionRoot: React.FC = () => {
  const { previewWidth, previewHeight, fps } = SANIAVERSE_THEME.video;
  const fiveSeconds = fps * 5;

  return (
    <>
      <Composition
        id="EP001-SH11-TripleBond"
        component={EP001Shot11TripleBond}
        durationInFrames={84}
        fps={fps}
        width={previewWidth}
        height={previewHeight}
      />
      <Composition
        id="EP001-SH19-PolarityCompare"
        component={EP001Shot19PolarityCompare}
        durationInFrames={105}
        fps={fps}
        width={previewWidth}
        height={previewHeight}
      />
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
