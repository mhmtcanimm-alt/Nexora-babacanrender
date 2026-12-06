import React from 'react';
import {SceneDef, You, DogA, GY, walkPh, runPh} from '../kit';
import {Bedroom} from './bedroom';
import {Person, YOU} from '../art/Person';
import {Door} from '../art/Door';
import {StreetBG} from '../worlds';
import {Cam, Vignette, Flash} from '../fx';
import {kf, kfe, clamp, noise1, win} from '../lib';

const RY = 985;
const sitUp = {legF: 90, kneeF: 2, legB: 88, kneeB: 2, lean: -4, armF: 40, elbowF: 60, armB: 30, elbowB: 50, bodyY: 0};
const InBed: React.FC<{t: number; lean?: number; pose?: 'stand' | 'cry'; mouth?: 'none' | 'o' | 'sad'}> = ({t, lean = -4, mouth = 'none'}) => (
  <g>
    <Person x={880} y={877} s={1.35} {...YOU} pose="stand" t={t} mouth={mouth} limbs={{...sitUp, lean}} />
    <path d="M840 704 q60 -26 150 -10 t170 6 q40 6 40 30 v70 h-360z" fill="#3f6fb0" />
    <path d="M840 704 q60 -26 150 -10 t170 6 q40 6 40 24 v10 h-360z" fill="#5a8bd0" />
  </g>
);

const Street: React.FC<{c: Parameters<SceneDef['render']>[0]; z0?: number; z1?: number; ox?: number; oy?: number; scroll?: number; warm?: number; children?: React.ReactNode}> = ({c, z0 = 1, z1 = 1.05, ox, oy, scroll = 0, warm = 0, children}) => (
  <Cam u={c.u} t={c.t} z0={z0} z1={z1} ox={ox} oy={oy}>
    <StreetBG t={c.t} scroll={scroll}>{children}</StreetBG>
    {warm > 0 && <rect width={1920} height={1080} fill="#ffcf80" opacity={0.2 * warm} />}
    <Vignette strength={0.3} />
  </Cam>
);

export const part4: SceneDef[] = [
  { id: 'wakeBed', from: 'You wake up in your bed.', render: (c) => (
    <Cam u={c.u} t={c.t} z0={1.05} z1={1.0} shake={c.t < 1 ? 10 : 2} ox={800} oy={640}>
      <Bedroom t={c.t} dim={0.3} sky="day" clockGlow={1}><InBed t={c.t} lean={kfe(c.t, [0, 0.4], [-60, -4])} mouth="o" /></Bedroom>
      <Flash a={kf(c.t, [0, 0.8], [1, 0])} />
    </Cam>) },
  { id: 'clockCheck', from: 'You look at the clock.', render: (c) => (
    <Cam u={c.u} t={c.t} z0={1} z1={2.2} ox={330} oy={640}>
      <Bedroom t={c.t} dim={0.3} sky="day" clockGlow={1 + 0.3 * Math.sin(c.t * 4)}><InBed t={c.t} /></Bedroom>
    </Cam>) },
  { id: 'doorGone', from: 'You slowly look towards the place where the mysterious door was.', render: (c) => (
    <Cam u={c.u} t={c.t} z0={1.1} z1={1.2} ox={1190} oy={650}>
      <Bedroom t={c.t} dim={0.3} sky="day" door={{opacity: 0.35 * (1 - clamp(c.t / 3)) * (c.t < 3 ? 1 : 0), behind: 'dark'}}><InBed t={c.t} /></Bedroom>
      <Flash a={kf(c.t, [c.cue('It’s gone.') - 0.3, c.cue('It’s gone.')], [0, 0])} />
    </Cam>) },
  { id: 'noDog', from: 'Then you look beside your bed.', render: (c) => (
    <Cam u={c.u} t={c.t} z0={1} z1={1.3} ox={560} oy={900} px0={0} px1={-30}>
      <Bedroom t={c.t} dim={0.35} sky="day"><InBed t={c.t} mouth="sad" />
        <ellipse cx={460} cy={960} rx={120} ry={22} fill="#00000030" />
        <g opacity={0.7}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${380 + i * 60} ${950 - i * 4})`}><ellipse rx={9} ry={7} fill="#6e5a48" /><circle cx={-8} cy={-9} r={3.2} fill="#6e5a48" /><circle cx={0} cy={-12} r={3.2} fill="#6e5a48" /><circle cx={8} cy={-9} r={3.2} fill="#6e5a48" /></g>)}</g>
      </Bedroom>
    </Cam>) },
  { id: 'crying', from: 'You sit down.', render: (c) => (
    <Cam u={c.u} t={c.t} z0={1.05} z1={1.25} ox={700} oy={760}>
      <Bedroom t={c.t} dim={kf(c.t, [0, c.dur], [0.35, 0.6])} sky="day" clockGlow={0.4}>
        <You x={840} y={RY + 10} pose="cry" t={c.t} />
      </Bedroom>
    </Cam>) },
  { id: 'daysPass', from: 'A few days pass.', render: (c) => {
    const cyc = Math.sin(c.t * 1.1);
    return (
      <Cam u={c.u} t={c.t} z0={1} z1={1.06}>
        <Bedroom t={c.t} dim={0.1 + 0.4 * (cyc > 0 ? 0 : -cyc)} sky={cyc > 0 ? 'day' : 'night'} clock="" clockGlow={0.1}>
          <You x={840} y={RY + 10} pose="sit" t={c.t} look={-0.4} mouth="sad" tilt={8} />
        </Bedroom>
      </Cam>);
  } },
  { id: 'walkOut', from: 'You keep looking around whenever you walk outside.', render: (c) => (
    <Street c={c} scroll={c.t * 120}>
      <You x={820} y={965} pose="walk" ph={walkPh(c.t)} t={c.t} look={Math.sin(c.t * 1.6)} flip={Math.sin(c.t * 0.9) < -0.5} tilt={Math.sin(c.t * 1.6) * 4} />
    </Street>) },
  { id: 'dogDistance', from: 'Then one day…', render: (c) => {
    const tN = c.cue('You notice a dog standing in the distance.');
    const tFam = c.cue('It looks familiar.');
    const z = kfe(c.t, [tFam, c.dur], [1, 1.8]);
    const a = clamp((c.t - tN) / 0.8);
    const walking = c.t < tN + 0.2;
    return (
      <Street c={c} z0={z} z1={z} ox={1500} oy={760} scroll={walking ? c.t * 120 : (tN + 0.2) * 120}>
        <DogA x={1620} y={950} s={0.8} flip pose="stand" t={c.t} opacity={a} />
        <You x={kfe(c.t, [0, tN + 0.2], [600, 820])} y={965} pose={walking ? 'walk' : 'stand'} ph={walkPh(c.t)} t={c.t} look={0.9} mouth={c.t > tFam ? 'o' : 'none'} />
      </Street>);
  } },
  { id: 'recognize', from: 'It notices you.', render: (c) => {
    const tR = c.cue('And starts running towards you.');
    const tY = c.cue('You run towards it too.');
    const dx = c.t < tR ? 1620 : kfe(c.t, [tR, tR + 3], [1620, 1060]);
    const yx = c.t < tY ? 820 : kfe(c.t, [tY, tY + 2.5], [820, 940]);
    return (
      <Street c={c} scroll={0} z0={1.05} z1={1}>
        <DogA x={dx} y={955} s={c.t < tR ? 0.8 : kfe(c.t, [tR, tR + 3], [0.8, 1.25])} flip pose={c.t < tR ? 'stand' : 'run'} ph={runPh(c.t)} t={c.t} happy />
        <You x={yx} y={965} pose={c.t < tY ? 'stand' : 'run'} ph={runPh(c.t)} t={c.t} mouth="smile" />
      </Street>);
  } },
  { id: 'hug', from: 'You kneel down and hug it tightly.', render: (c) => {
    const tClose = c.cue('You close your eyes.');
    const tLet = c.cue('And you never let go.');
    return (
      <Street c={c} z0={1.1} z1={1.0} warm={kf(c.t, [0, c.dur], [0.2, 1])} ox={1000} oy={800}>
        <DogA x={1080} y={965} s={1.3} flip pose="sit" t={c.t} happy />
        <You x={940} y={965} pose="hug" t={c.t} eyesClosed={c.t > tClose} mouth="smile" />
        {c.t > tLet - 2 && [0, 1, 2, 3, 4].map((i) => <path key={i} d="M0 0 c-10 -14 -30 -4 -20 12 l20 18 l20 -18 c10 -16 -10 -26 -20 -12z" transform={`translate(${900 + i * 55} ${700 - ((c.t * 60 + i * 80) % 260)}) scale(${0.8 + (i % 2) * 0.4})`} fill="#ff6b81" opacity={0.7 * win(c.t, tLet - 2, c.dur, 0.5)} />)}
      </Street>);
  } },
  { id: 'outro', from: 'I genuinely worked really hard on this video.', render: (c) => {
    const tL = c.cue('If you enjoyed it, please leave a like and subscribe to Nexora.');
    const press = c.t > tL + 1.2;
    const pulse = 1 + 0.05 * Math.sin(c.t * 5);
    return (
      <g>
        <defs><linearGradient id="oc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1020" /><stop offset="1" stopColor="#1d2a4a" /></linearGradient></defs>
        <rect width={1920} height={1080} fill="url(#oc)" />
        <text x={960} y={420} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={190} fill="#fff" letterSpacing={14} opacity={clamp(c.t / 1)}>NEXORA</text>
        <g transform={`translate(760 600) scale(${press ? 1 + 0.1 * win(c.t, tL + 1.2, tL + 1.6, 0.2) : 1})`} opacity={clamp((c.t - tL + 0.5) / 0.6)}>
          <rect width={170} height={110} rx={22} fill="#fff" /><text x={85} y={74} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={54} fill="#0b1020">LIKE</text>
        </g>
        <g transform={`translate(970 600) scale(${pulse})`} opacity={clamp((c.t - tL - 1) / 0.6)}>
          <rect width={300} height={110} rx={22} fill="#e62117" /><text x={150} y={74} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={54} fill="#fff">SUBSCRIBE</text>
        </g>
        <g transform="translate(960 850)">
          <ellipse cx={0} cy={50} rx={120} ry={14} fill="#00000040" />
          <DogA x={90} y={50} s={0.9} flip pose="sit" t={c.t} happy />
          <You x={-70} y={50} s={1.0} pose="kneel" t={c.t} mouth="smile" />
        </g>
      </g>);
  } },
];
