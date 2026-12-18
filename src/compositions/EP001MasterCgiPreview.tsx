import React from 'react';
import { AbsoluteFill, Sequence, useVideoConfig } from 'remotion';
import { SH01MacroHook } from './ep001/SH01MacroHook';
import { SH02ReactivityEncounter } from './ep001/SH02ReactivityEncounter';
import { SH09AtomIntro } from './ep001/SH09AtomIntro';
import { SH10BorateMotif } from './ep001/SH10BorateMotif';
import { EP001Shot11TripleBond } from './EP001Shot11TripleBond';
import { SH12OxoboraneOrbit } from './ep001/SH12OxoboraneOrbit';
import { SH14PolarityField } from './ep001/SH14PolarityField';
import { SH15ReactivityFreeze } from './ep001/SH15ReactivityFreeze';
import { SH17SynthesisOverview } from './ep001/SH17SynthesisOverview';
import { SH18BorylenylHighlight } from './ep001/SH18BorylenylHighlight';
import { EP001Shot19PolarityCompare } from './EP001Shot19PolarityCompare';
import { SH21CompoundTrio } from './ep001/SH21CompoundTrio';
import { SH22CrystalLatticePlate } from './ep001/SH22CrystalLatticePlate';
import { SANIAVERSE_THEME } from '../theme/tokens';

interface FlowSlateProps {
  shotId: string;
  engine: 'FLOW' | 'HYBRID';
  visual: string;
  overlay?: string;
  asrText: string;
}

const FlowPendingSlate: React.FC<FlowSlateProps> = ({
  shotId,
  engine,
  visual,
  overlay,
  asrText,
}) => {
  const { width } = useVideoConfig();
  const s = width / 540;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0E0A1E',
        backgroundImage:
          'radial-gradient(circle at 50% 35%, #231742 0%, #090714 75%)',
        padding: `${56 * s}px ${28 * s}px ${120 * s}px`,
        justifyContent: 'space-between',
        fontFamily: SANIAVERSE_THEME.typography.display,
        color: SANIAVERSE_THEME.colors.labIvory,
      }}
    >
      <div
        style={{
          padding: `${12 * s}px ${16 * s}px`,
          borderRadius: 12 * s,
          backgroundColor: 'rgba(11, 8, 24, 0.78)',
          border: '1px solid rgba(158, 111, 163, 0.45)',
        }}
      >
        <div
          style={{
            fontSize: 11 * s,
            fontFamily: SANIAVERSE_THEME.typography.mono,
            color: SANIAVERSE_THEME.colors.amberGold,
            letterSpacing: 1.5 * s,
          }}
        >
          {shotId} • {engine} PLATE • AWAITING MANUAL FLOW GENERATION
        </div>
        <div style={{ fontSize: 16 * s, fontWeight: 700, marginTop: 6 * s }}>
          {visual}
        </div>
      </div>

      {overlay ? (
        <div
          style={{
            alignSelf: 'center',
            padding: `${10 * s}px ${16 * s}px`,
            borderRadius: 10 * s,
            backgroundColor: 'rgba(72, 209, 255, 0.14)',
            border: '1px solid rgba(72, 209, 255, 0.45)',
            fontSize: 17 * s,
            fontWeight: 700,
            color: SANIAVERSE_THEME.colors.cyanHolo,
            textAlign: 'center',
          }}
        >
          Overlay: {overlay}
        </div>
      ) : null}

      <div
        style={{
          fontSize: 13 * s,
          color: SANIAVERSE_THEME.colors.slateMuted,
          borderTop: '1px solid rgba(255,255,255,0.12)',
          paddingTop: 10 * s,
        }}
      >
        Narration: {asrText}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Complete 2798-frame (93.2667s @ 30 FPS) Phase 06 CGI Master Assembly.
 * All 12 THREE shots + SH22 lattice run live at exact frame offsets;
 * Flow/Hybrid plates show pre-viz slates pending manual Flow generation.
 */
export const EP001MasterCgiPreview: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <Sequence from={0} durationInFrames={66}>
        <SH01MacroHook />
      </Sequence>
      <Sequence from={66} durationInFrames={96}>
        <SH02ReactivityEncounter />
      </Sequence>
      <Sequence from={162} durationInFrames={93}>
        <FlowPendingSlate
          shotId="SH03"
          engine="FLOW"
          visual="1960s stylized independent chemistry lab"
          overlay="1960s"
          asrText="साठ साल से भी जादा वक्त तक साइंटिस्ट"
        />
      </Sequence>
      <Sequence from={255} durationInFrames={87}>
        <FlowPendingSlate
          shotId="SH04"
          engine="HYBRID"
          visual="Match-cut older lab instruments to present day"
          overlay="60+ years"
          asrText="इसे स्टेबल बनानी की कोशिश करते रहे."
        />
      </Sequence>
      <Sequence from={342} durationInFrames={84}>
        <FlowPendingSlate
          shotId="SH05"
          engine="FLOW"
          visual="Modern lab close-up observing equipment data"
          overlay="27 Oct 2026 • Published"
          asrText="लेकिन ओक्टोबर 2026 में"
        />
      </Sequence>
      <Sequence from={426} durationInFrames={90}>
        <FlowPendingSlate
          shotId="SH06"
          engine="FLOW"
          visual="Sealed sample vial with amber-yellow crystal"
          overlay="Illustrative sample"
          asrText="उन्होंने आखिरकार इसका राज सुलझा लिया."
        />
      </Sequence>
      <Sequence from={516} durationInFrames={114}>
        <FlowPendingSlate
          shotId="SH07"
          engine="FLOW"
          visual="Sania warm presenter introduction (PILOT)"
          asrText="मैं हूँ सानिया और आज हम एक्सप्लॉ करेंगे"
        />
      </Sequence>
      <Sequence from={630} durationInFrames={129}>
        <FlowPendingSlate
          shotId="SH08"
          engine="HYBRID"
          visual="Sania gestures toward empty circular platform"
          asrText="केमिस्ट्री की दुनिया की एक हैरानकुन डिसकवरी"
        />
      </Sequence>
      <Sequence from={759} durationInFrames={93}>
        <SH09AtomIntro />
      </Sequence>
      <Sequence from={852} durationInFrames={117}>
        <SH10BorateMotif />
      </Sequence>
      <Sequence from={969} durationInFrames={84}>
        <EP001Shot11TripleBond />
      </Sequence>
      <Sequence from={1053} durationInFrames={129}>
        <SH12OxoboraneOrbit />
      </Sequence>
      <Sequence from={1182} durationInFrames={87}>
        <FlowPendingSlate
          shotId="SH13"
          engine="FLOW"
          visual="Sania curious question expression"
          asrText="इसकी प्रॉब्लम क्या थी?"
        />
      </Sequence>
      <Sequence from={1269} durationInFrames={138}>
        <SH14PolarityField />
      </Sequence>
      <Sequence from={1407} durationInFrames={138}>
        <SH15ReactivityFreeze />
      </Sequence>
      <Sequence from={1545} durationInFrames={147}>
        <FlowPendingSlate
          shotId="SH16"
          engine="HYBRID"
          visual="Sania looking at two holographic affiliation panels"
          overlay="Würzburg, Germany • Tezpur University, India"
          asrText="जर्मनी और इंडिया के रीसर्चर्स ने एक कमाल कर दिखाया"
        />
      </Sequence>
      <Sequence from={1692} durationInFrames={108}>
        <SH17SynthesisOverview />
      </Sequence>
      <Sequence from={1800} durationInFrames={102}>
        <SH18BorylenylHighlight />
      </Sequence>
      <Sequence from={1902} durationInFrames={105}>
        <EP001Shot19PolarityCompare />
      </Sequence>
      <Sequence from={2007} durationInFrames={81}>
        <FlowPendingSlate
          shotId="SH20"
          engine="FLOW"
          visual="Sania excited reveal reaction"
          asrText="एक नहीं बलकि"
        />
      </Sequence>
      <Sequence from={2088} durationInFrames={72}>
        <SH21CompoundTrio />
      </Sequence>
      <Sequence from={2160} durationInFrames={132}>
        <SH22CrystalLatticePlate />
      </Sequence>
      <Sequence from={2292} durationInFrames={159}>
        <FlowPendingSlate
          shotId="SH23"
          engine="HYBRID"
          visual="Sania studying abstract research display"
          overlay="Further oxoborane research"
          asrText="अब साइंटिस्ट्स इन मॉलिक्यूल्स की केमिस्ट्री को और गहराई से एकस्प्लोर कर सकेंगे सोचो"
        />
      </Sequence>
      <Sequence from={2451} durationInFrames={225}>
        <FlowPendingSlate
          shotId="SH24"
          engine="FLOW"
          visual="Sania exploring luminous molecular world (PILOT)"
          overlay="Conceptual molecular world"
          asrText="आटम्स की दुनिया में अभी ऐसे कितने राज छुपे होंगे जिने हमने डिसकवर तक नहीं किया"
        />
      </Sequence>
      <Sequence from={2676} durationInFrames={122}>
        <FlowPendingSlate
          shotId="SH25"
          engine="FLOW"
          visual="Sania warm farewell and small wave"
          asrText="मैं हूँ सानिया मिलते हैं एक और हैरातंगेस डिसकवरी के साथ"
        />
      </Sequence>
    </AbsoluteFill>
  );
};
