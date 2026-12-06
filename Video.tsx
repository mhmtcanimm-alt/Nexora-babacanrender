import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {TL, lineAt, TOTAL_FRAMES, Anchor} from './timeline';
import {AUDIO_PLAN, Cue} from './audioPlan';
import {SceneDef} from './kit';
import {part1} from './scenes/part1';
import {part2} from './scenes/part2';
import {part3} from './scenes/part3';
import {part4} from './scenes/part4';
import {Subtitles} from './Subtitles';
import {Ctx, clamp, W, H} from './lib';

const SCENES: SceneDef[] = [...part1, ...part2, ...part3, ...part4];
const FPS = TL.fps;
const OVERLAP = 9; // kare: sahneler arası çapraz geçiş

const starts = SCENES.map((s) => Math.round(lineAt(s.nth ? [s.from, s.nth] : s.from).start * FPS));
starts[0] = 0;
for (let i = 1; i < starts.length; i++) if (starts[i] <= starts[i - 1]) throw new Error(`Sahne sırası bozuk: ${SCENES[i].id}`);

const SceneHost: React.FC<{i: number; len: number}> = ({i, len}) => {
  const frame = useCurrentFrame();
  const s = SCENES[i];
  const t0 = starts[i] / FPS;
  const t = frame / FPS;
  const dur = (len - OVERLAP) / FPS;
  const ctx: Ctx = {
    t, dur, u: clamp(t / dur), frame,
    cue: (text, nth = 0) => lineAt(nth ? [text, nth] : text).start - t0,
    lineEnd: (text, nth = 0) => lineAt(nth ? [text, nth] : text).end - t0,
  };
  const fadeIn = s.cut || i === 0 ? 1 : clamp(frame / OVERLAP);
  return (
    <AbsoluteFill style={{opacity: fadeIn}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{display: 'block'}}>{s.render(ctx)}</svg>
    </AbsoluteFill>
  );
};

const sec = (a: Anchor, off = 0) => lineAt(a).start + off;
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

export const Main: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const fonts = [['Anton', 'fonts/Anton-Regular.ttf'], ['Poppins', 'fonts/Poppins-Bold.ttf']] as const;
    Promise.all(fonts.map(([n, f]) => new FontFace(n, `url(${staticFile(f)})`).load().then((ff) => (document.fonts as any).add(ff))))
      .catch((e) => console.error('Font yüklenemedi', e)).finally(() => continueRender(handle));
  }, [handle]);
  const frame = useCurrentFrame();
  const endFade = clamp((TOTAL_FRAMES - frame) / 30);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {SCENES.map((s, i) => {
        const from = starts[i];
        const next = i + 1 < SCENES.length ? starts[i + 1] : TOTAL_FRAMES;
        const len = next - from + (i + 1 < SCENES.length ? OVERLAP : 0);
        return (
          <Sequence key={s.id} from={from} durationInFrames={len} layout="none" name={s.id}>
            <SceneHost i={i} len={len} />
          </Sequence>
        );
      })}
      <Subtitles />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: 1 - endFade, pointerEvents: 'none'}} />
      {TL.voice.map((v) => (
        <Sequence key={v.src} from={Math.round(v.from * FPS)} durationInFrames={Math.ceil(v.dur * FPS) + 2} layout="none">
          <Audio src={staticFile(v.src)} volume={1} />
        </Sequence>
      ))}
      {AUDIO_PLAN.map((c, i) => <AudioCue key={i} cue={c} />)}
    </AbsoluteFill>
  );
};
