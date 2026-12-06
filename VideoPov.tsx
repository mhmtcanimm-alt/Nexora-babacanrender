import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {TL, lineAt, TOTAL_FRAMES} from './timeline';
import {SceneDef} from './kit';
import {part1} from './scenes/part1';
import {part2} from './scenes/part2';
import {part3} from './scenes/part3';
import {part4} from './scenes/part4';
import {Subtitles} from './Subtitles';
import {Ctx, clamp} from './lib';
import {PovCanvas, Overlay, CameraRig} from './pov/rig';
import {A} from './pov/scenesA';
import {B} from './pov/scenesB';
import {SCtx} from './pov/kit3';
import {PovAudioAll} from './pov/audio';

const SCENES: SceneDef[] = [...part1, ...part2, ...part3, ...part4];
const FPS = TL.fps;
const OVERLAP = 9;
const POV: Record<string, (c: SCtx) => any> = {...A, ...B};
const starts = SCENES.map((s) => Math.round(lineAt(s.nth ? [s.from, s.nth] : s.from).start * FPS));
starts[0] = 0;

const Host: React.FC<{i: number; len: number}> = ({i, len}) => {
  const frame = useCurrentFrame();
  const s = SCENES[i];
  const t0 = starts[i] / FPS; const t = frame / FPS; const dur = (len - OVERLAP) / FPS;
  const c: SCtx = {t, dur, u: clamp(t / dur), frame,
    cue: (x, n = 0) => lineAt(n ? [x, n] : x).start - t0, lineEnd: (x, n = 0) => lineAt(n ? [x, n] : x).end - t0,
    L: (k: number) => TL.lines[k].start - t0, g: t + t0, gf: frame + starts[i]} as SCtx;
  const fn = POV[s.id];
  if (!fn) throw new Error('3D sahne yok: ' + s.id);
  const p = fn(c);
  const fadeIn = i === 0 ? 1 : clamp(frame / OVERLAP);
  return (
    <AbsoluteFill style={{opacity: fadeIn}}>
      <PovCanvas bg={p.bg} fog={p.fog}>
        <CameraRig pos={p.pos} look={p.look} fov={p.fov} roll={p.roll} />
        {p.world}{p.hands}
      </PovCanvas>
      <Overlay frame={c.gf} {...(p.ov ?? {})} />
      {p.text}
    </AbsoluteFill>
  );
};

export const MainPov: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const fonts = [['Anton', 'fonts/Anton-Regular.ttf'], ['Poppins', 'fonts/Poppins-Bold.ttf']] as const;
    Promise.all(fonts.map(([n, f]) => new FontFace(n, `url(${staticFile(f)})`).load().then((ff) => (document.fonts as any).add(ff))))
      .catch((e) => console.error('Font', e)).finally(() => continueRender(handle));
  }, [handle]);
  const frame = useCurrentFrame();
  const endFade = clamp((TOTAL_FRAMES - frame) / 30);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {SCENES.map((s, i) => {
        const from = starts[i]; const next = i + 1 < SCENES.length ? starts[i + 1] : TOTAL_FRAMES;
        const len = next - from + (i + 1 < SCENES.length ? OVERLAP : 0);
        return <Sequence key={s.id} from={from} durationInFrames={len} layout="none" name={s.id}><Host i={i} len={len} /></Sequence>;
      })}
      <Subtitles />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: 1 - endFade, pointerEvents: 'none'}} />
      <PovAudioAll />
    </AbsoluteFill>
  );
};
