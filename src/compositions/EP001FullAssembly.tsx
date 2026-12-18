import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { SH01MacroHook } from './ep001/SH01MacroHook';
import { SH02ReactivityEncounter } from './ep001/SH02ReactivityEncounter';
import { SH09AtomIntro } from './ep001/SH09AtomIntro';
import { SH10BorateMotif } from './ep001/SH10BorateMotif';
import { EP001Shot11TripleBond } from './EP001Shot11TripleBond';
import { SH12OxoboraneOrbit } from './ep001/SH12OxoboraneOrbit';
import { SH13CgiCutaway } from './ep001/SH13CgiCutaway';
import { SH14PolarityField } from './ep001/SH14PolarityField';
import { SH15ReactivityFreeze } from './ep001/SH15ReactivityFreeze';
import { SH17SynthesisOverview } from './ep001/SH17SynthesisOverview';
import { SH18BorylenylHighlight } from './ep001/SH18BorylenylHighlight';
import { EP001Shot19PolarityCompare } from './EP001Shot19PolarityCompare';
import { SH21CompoundTrio } from './ep001/SH21CompoundTrio';
import {
  FlowVideoShot,
  SH08HybridPlatform,
  SH16HybridAffiliations,
  SH22HybridCrystal,
  SH23HybridResearchDisplay,
} from './ep001/FlowAndHybridShots';

/**
 * Phase 07 — Full 25-shot, 2798-frame (93.2667s @ 30 FPS) Episode Assembly.
 * Combines 12 Google Flow clips (conformed 30 FPS proxies in public/footage/),
 * 4 Hybrid CGI-over-Flow plates (SH08, SH16, SH22, SH23),
 * SH13 deterministic CGI cutaway (resolving missing SH13 Flow clip),
 * and all 12 deterministic Three.js / Manim / R3F scientific shots.
 */
export const EP001FullAssembly: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#070612' }}>
      <Sequence from={0} durationInFrames={66}>
        <SH01MacroHook />
      </Sequence>
      <Sequence from={66} durationInFrames={96}>
        <SH02ReactivityEncounter />
      </Sequence>
      <Sequence from={162} durationInFrames={93}>
        <FlowVideoShot
          srcPath="footage/SH03.mp4"
          badgeText="1960s"
          badgeSubtext="Early transient observations"
          badgePosition="top"
        />
      </Sequence>
      <Sequence from={255} durationInFrames={87}>
        <FlowVideoShot
          srcPath="footage/SH04.mp4"
          badgeText="60+ years"
          badgeSubtext="Decades of instability"
          badgePosition="top"
        />
      </Sequence>
      <Sequence from={342} durationInFrames={84}>
        <FlowVideoShot
          srcPath="footage/SH05.mp4"
          badgeText="27 Oct 2026 • Published"
          badgeSubtext="Nature Chemistry 18, 2078–2084"
          badgePosition="top"
        />
      </Sequence>
      <Sequence from={426} durationInFrames={90}>
        <FlowVideoShot
          srcPath="footage/SH06.mp4"
          badgeText="Illustrative sample"
          badgeSubtext="Amber-yellow crystalline material"
          badgePosition="lower"
        />
      </Sequence>
      <Sequence from={516} durationInFrames={114}>
        <FlowVideoShot srcPath="footage/SH07.mp4" />
      </Sequence>
      <Sequence from={630} durationInFrames={129}>
        <SH08HybridPlatform />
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
        <SH13CgiCutaway />
      </Sequence>
      <Sequence from={1269} durationInFrames={138}>
        <SH14PolarityField />
      </Sequence>
      <Sequence from={1407} durationInFrames={138}>
        <SH15ReactivityFreeze />
      </Sequence>
      <Sequence from={1545} durationInFrames={147}>
        <SH16HybridAffiliations />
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
        <FlowVideoShot srcPath="footage/SH20.mp4" />
      </Sequence>
      <Sequence from={2088} durationInFrames={72}>
        <SH21CompoundTrio />
      </Sequence>
      <Sequence from={2160} durationInFrames={132}>
        <SH22HybridCrystal />
      </Sequence>
      <Sequence from={2292} durationInFrames={159}>
        <SH23HybridResearchDisplay />
      </Sequence>
      <Sequence from={2451} durationInFrames={225}>
        <FlowVideoShot
          srcPath="footage/SH24.mp4"
          badgeText="Conceptual molecular world"
          badgeSubtext="Artistic visualization — not to scale"
          badgePosition="lower"
        />
      </Sequence>
      <Sequence from={2676} durationInFrames={122}>
        <FlowVideoShot srcPath="footage/SH25.mp4" />
      </Sequence>
    </AbsoluteFill>
  );
};
