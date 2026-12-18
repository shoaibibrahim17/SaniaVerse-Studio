import React from 'react';
import { Composition } from 'remotion';
import { TestAMotion } from './compositions/TestAMotion';
import { TestBMolecule } from './compositions/TestBMolecule';
import { EP001Shot11TripleBond } from './compositions/EP001Shot11TripleBond';
import { EP001Shot19PolarityCompare } from './compositions/EP001Shot19PolarityCompare';
import { EP001MasterCgiPreview } from './compositions/EP001MasterCgiPreview';
import { EP001FullAssembly } from './compositions/EP001FullAssembly';
import { SH01MacroHook } from './compositions/ep001/SH01MacroHook';
import { SH02ReactivityEncounter } from './compositions/ep001/SH02ReactivityEncounter';
import { SH09AtomIntro } from './compositions/ep001/SH09AtomIntro';
import { SH10BorateMotif } from './compositions/ep001/SH10BorateMotif';
import { SH12OxoboraneOrbit } from './compositions/ep001/SH12OxoboraneOrbit';
import { SH14PolarityField } from './compositions/ep001/SH14PolarityField';
import { SH15ReactivityFreeze } from './compositions/ep001/SH15ReactivityFreeze';
import { SH17SynthesisOverview } from './compositions/ep001/SH17SynthesisOverview';
import { SH18BorylenylHighlight } from './compositions/ep001/SH18BorylenylHighlight';
import { SH21CompoundTrio } from './compositions/ep001/SH21CompoundTrio';
import { SH22CrystalLatticePlate } from './compositions/ep001/SH22CrystalLatticePlate';
import { SANIAVERSE_THEME } from './theme/tokens';

export const RemotionRoot: React.FC = () => {
  const { previewWidth, previewHeight, finalWidth, finalHeight, fps } =
    SANIAVERSE_THEME.video;
  const fiveSeconds = fps * 5;

  return (
    <>
      <Composition
        id="EP001-FinalMaster-1080p"
        component={EP001FullAssembly}
        durationInFrames={2798}
        fps={fps}
        width={finalWidth}
        height={finalHeight}
      />
      <Composition
        id="EP001-FullAssembly"
        component={EP001FullAssembly}
        durationInFrames={2798}
        fps={fps}
        width={previewWidth}
        height={previewHeight}
      />
      <Composition
        id="EP001-CGI-MasterPreview"
        component={EP001MasterCgiPreview}
        durationInFrames={2798}
        fps={fps}
        width={previewWidth}
        height={previewHeight}
      />
      <Composition id="EP001-SH01-MacroHook" component={SH01MacroHook} durationInFrames={66} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH02-ReactivityEncounter" component={SH02ReactivityEncounter} durationInFrames={96} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH09-AtomIntro" component={SH09AtomIntro} durationInFrames={93} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH10-BorateMotif" component={SH10BorateMotif} durationInFrames={117} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH11-TripleBond" component={EP001Shot11TripleBond} durationInFrames={84} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH12-OxoboraneOrbit" component={SH12OxoboraneOrbit} durationInFrames={129} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH14-PolarityField" component={SH14PolarityField} durationInFrames={138} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH15-ReactivityFreeze" component={SH15ReactivityFreeze} durationInFrames={138} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH17-SynthesisOverview" component={SH17SynthesisOverview} durationInFrames={108} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH18-BorylenylHighlight" component={SH18BorylenylHighlight} durationInFrames={102} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH19-PolarityCompare" component={EP001Shot19PolarityCompare} durationInFrames={105} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH21-CompoundTrio" component={SH21CompoundTrio} durationInFrames={72} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="EP001-SH22-CrystalLattice" component={SH22CrystalLatticePlate} durationInFrames={132} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="TestAMotion" component={TestAMotion} durationInFrames={fiveSeconds} fps={fps} width={previewWidth} height={previewHeight} />
      <Composition id="TestBMolecule" component={TestBMolecule} durationInFrames={fiveSeconds} fps={fps} width={previewWidth} height={previewHeight} />
    </>
  );
};
