import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {TL, lineAt, Anchor} from '../timeline';
import {AUDIO_PLAN, Cue} from '../audioPlan';
import {clamp} from '../lib';

const FPS = TL.fps;
const sec = (a: Anchor, off = 0) => lineAt(a).start + off;

// Video.tsx içindeki AudioCue ile aynı mantık (orijinal dosyaya dokunmamak için kopya).
const AudioCue: React.FC<{cue: Cue}> = ({cue}) => {
  const s = Math.max(0, sec(cue.at, cue.off ?? 0));
  const e = cue.to ? sec(cue.to, cue.toOff ?? 0) : s + (cue.len ?? 6);
  const dur = Math.max(0.1, e - s);
  const fi = (cue.fi ?? 0) * FPS, fo = (cue.fo ?? 0) * FPS, total = dur * FPS;
  const vol = (f: number) => cue.vol * (fi > 0 ? clamp(f / fi) : 1) * (fo > 0 ? clamp((total - f) / fo) : 1);
  return (
    <Sequence from={Math.round(s * FPS)} durationInFrames={Math.max(1, Math.round(dur * FPS))} layout="none">
      <Audio src={staticFile(cue.file)} volume={vol} loop={cue.loop} />
    </Sequence>
  );
};

export const PovAudio: React.FC<{untilSec: number}> = ({untilSec}) => (
  <>
    {TL.voice.map((v) => (
      <Sequence key={v.src} from={Math.round(v.from * FPS)} durationInFrames={Math.ceil(v.dur * FPS) + 2} layout="none">
        <Audio src={staticFile(v.src)} volume={1} />
      </Sequence>
    ))}
    {AUDIO_PLAN.filter((c) => sec(c.at, c.off ?? 0) < untilSec).map((c, i) => <AudioCue key={i} cue={c} />)}
  </>
);

export const PovAudioAll: React.FC = () => (
  <>
    {TL.voice.map((v) => (
      <Sequence key={v.src} from={Math.round(v.from * FPS)} durationInFrames={Math.ceil(v.dur * FPS) + 2} layout="none"><Audio src={staticFile(v.src)} volume={1} /></Sequence>
    ))}
    {AUDIO_PLAN.map((c, i) => <AudioCue key={i} cue={c} />)}
  </>
);
