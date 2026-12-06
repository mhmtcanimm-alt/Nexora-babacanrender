import React from 'react';
import {SceneDef, You, DogA, Beast, GY, walkPh, runPh} from '../kit';
import {Door} from '../art/Door';
import {Snowball} from '../art/Props';
import {Snw} from './snw';
import {kf, kfe, clamp, noise1, win} from '../lib';

const SIGN0 = 'LIVES LEFT: 0';

export const part3: SceneDef[] = [
  { id: 'snowBack', from: 'You’re back in the snowstorm.', render: (c) => (
    <Snw c={c} wo={0.3} shake={8} flashIn={0.6}>
      <Door x={960} y={GY + 10} w={220} h={380} behind="snow" state="weird" />
      <Beast x={kfe(c.t, [0, c.dur], [1750, 1500])} s={0.5} pose="stand" flip t={c.t} />
      <You x={700} pose="scared" t={c.t} mouth="o" look={0.9} />
    </Snw>) },
  { id: 'livesZero', from: 'You look above the door.', render: (c) => {
    const tL = c.cue('LIVES LEFT: 0');
    return (
      <Snw c={c} wo={0.3} shake={c.t > tL + 1 ? 12 : 4} z0={1} z1={1.3} ox={960} oy={400}>
        <Door x={960} y={GY + 10} w={220} h={380} behind="snow" state="weird" sign={c.t > tL - 0.3 ? SIGN0 : 'LIVES LEFT: 1'} signColor={c.t > tL ? '#ff2a2a' : '#ff4a3a'} />
        <Beast x={kfe(c.t, [0, c.dur], [1600, 1350])} s={0.6} pose="stand" flip t={c.t} />
        <You x={700} pose="scared" t={c.t} mouth={c.t > c.cue('NO.') ? 'shout' : 'o'} look={0.9} />
      </Snw>);
  } },
  { id: 'handleFail', from: 'You grab the handle and turn it repeatedly.', render: (c) => (
    <Snw c={c} wo={0.3} shake={8} z0={1.05} z1={1.2} ox={960} oy={650}>
      <Door x={1000} y={GY + 10} w={220} h={380} behind="snow" state="weird" sign={SIGN0} signColor="#ff2a2a" knob={Math.sin(c.t * 30) * 25} shake={c.t} />
      <Beast x={kfe(c.t, [0, c.dur], [1750, 1450])} s={0.75} pose="stand" flip t={c.t} />
      <You x={780} pose="bang" t={c.t} mouth="o" />
    </Snw>) },
  { id: 'banging', from: 'You start banging on the door.', render: (c) => (
    <Snw c={c} wo={0.3} shake={14} z0={1.05} z1={1.2} ox={960} oy={650}>
      <Door x={1000} y={GY + 10} w={220} h={380} behind="snow" state="weird" sign={SIGN0} signColor="#ff2a2a" shake={c.t * 1.2} />
      <Beast x={kfe(c.t, [0, c.dur], [1700, 1300])} s={0.95} pose="scream" flip t={c.t} />
      <You x={780} pose="bang" t={c.t} mouth="shout" />
    </Snw>) },
  { id: 'cardboard', from: 'You hit it one last time.', render: (c) => {
    const tC = c.cue('The entire door turns into cardboard and gets blown away by the wind.');
    const fly = kfe(c.t, [tC + 0.8, tC + 3.5], [0, 1]);
    return (
      <Snw c={c} wo={0.35} shake={10}>
        <Door x={1000 - fly * 1500} y={GY + 10 - fly * 260} rot={fly * -420} w={220} h={380} behind="snow" state={c.t > tC - 0.3 ? 'cardboard' : 'weird'} sign={c.t < tC + 0.8 ? SIGN0 : undefined} signColor="#ff2a2a" shake={c.t} />
        <Beast x={1450} s={1.1} pose="stand" flip t={c.t} opacity={0.7} />
        <You x={780} pose={c.t < c.cue('And suddenly…', 1) ? 'bang' : 'slump'} t={c.t} mouth="o" />
      </Snw>);
  } },
  { id: 'alone', from: 'You stand there.', render: (c) => (
    <Snw c={c} wo={0.45} shake={3} z0={1.25} z1={1.0}>
      <You x={960} pose="slump" t={c.t} tilt={noise1(c.t * 14, 3) * 2} look={0} mouth="sad" />
    </Snw>) },
  { id: 'dogBarkHear', from: 'Then…', nth: 0, render: (c) => {
    const tF = c.cue('You start following the sound.');
    const sc = c.t > tF ? (c.t - tF) * 150 : 0;
    return (
      <Snw c={c} wo={0.5 + 0.15 * Math.sin(c.t)} scroll={sc} shake={3} dark={0.15}>
        <You x={c.t > tF ? kfe(c.t, [tF, tF + 3], [800, 980]) : 800} pose={c.t > tF ? 'walk' : 'scared'} ph={walkPh(c.t)} t={c.t} look={0.9} />
      </Snw>);
  } },
  { id: 'reunion', from: 'You see it.', render: (c) => {
    const tRun = c.cue('You run towards it and kneel down.');
    const tPet = c.cue('You pet it.');
    const tSafe = c.cue('You feel safe.');
    const x = kfe(c.t, [tRun, tRun + 1.6], [650, 1130]);
    const pose = c.t < tRun ? 'stand' : x < 1125 ? 'run' : c.t < tPet ? 'kneel' : 'pet';
    return (
      <Snw c={c} wo={kf(c.t, [0, tPet, tSafe + 2], [0.5, 0.35, 0.1])} warm={kf(c.t, [tSafe, tSafe + 2], [0, 1])} shake={2} z0={1} z1={1.15} ox={1200} oy={700}>
        <DogA x={1330} flip pose={c.t > tPet ? 'sit' : 'stand'} t={c.t} happy={c.t > tPet} opacity={clamp((c.t - 0.3) / 1.2)} />
        <You x={c.t < tRun ? 650 : x} pose={pose as any} ph={runPh(c.t)} t={c.t} mouth={c.t > tSafe ? 'smile' : 'none'} />
      </Snw>);
  } },
  { id: 'follow2', from: 'The dog starts walking again.', render: (c) => (
    <Snw c={c} wo={0.3} scroll={c.t * 190} warm={0.4}>
      <DogA x={1250} pose="walk" ph={walkPh(c.t) * 0.9} t={c.t} />
      <You x={kfe(c.t, [0, 3], [700, 960])} pose="walk" ph={walkPh(c.t)} t={c.t} look={0.9} />
    </Snw>) },
  { id: 'dogStops', from: 'Suddenly, the dog stops.', render: (c) => (
    <Snw c={c} wo={0.4} scroll={0} shake={4}>
      <DogA x={1250} pose="stand" t={c.t} />
      <You x={960} pose="scared" t={c.t} flip={Math.sin(c.t * 1.4) < -0.3} look={0.8} />
    </Snw>) },
  { id: 'scream2', from: 'Then you hear a terrifying scream.', render: (c) => {
    const tR = c.cue('The dog starts running.');
    return (
      <Snw c={c} wo={0.45} shake={c.t > 1 ? 12 : 4} z0={1.05} z1={1.0} scroll={c.t > tR ? (c.t - tR) * 500 : 0}>
        <Beast x={200} s={1.15} pose="scream" t={c.t} opacity={clamp((c.t - 0.2) / 0.6) * 0.85} />
        <DogA x={c.t > tR ? kfe(c.t, [tR, tR + 1.2], [1250, 1450]) : 1250} pose={c.t > tR ? 'run' : 'stand'} ph={runPh(c.t)} t={c.t} />
        <You x={960} pose={c.t > tR + 0.8 ? 'run' : 'scared'} ph={runPh(c.t)} t={c.t} mouth="shout" />
      </Snw>);
  } },
  { id: 'chaseDog', from: 'You run after it.', render: (c) => (
    <Snw c={c} wo={0.35} scroll={c.t * 700} shake={8 + c.t} wind={-3.2}>
      <Beast x={kfe(c.t, [0, c.dur], [-300, 200])} s={1.3} pose="run" ph={runPh(c.t) * 0.6} t={c.t} />
      <DogA x={1350} pose="run" ph={runPh(c.t)} t={c.t} />
      <You x={950} pose="run" ph={runPh(c.t)} t={c.t} mouth="shout" />
    </Snw>) },
  { id: 'giant', from: 'It looks enormous now.', render: (c) => (
    <Snw c={c} wo={0.3} scroll={c.t * 750} shake={16} wind={-3.4} z0={1.1} z1={1.0}>
      <Beast x={kfe(c.t, [0, c.dur], [60, 280])} s={2.3} pose="run" ph={runPh(c.t) * 0.45} t={c.t} />
      <DogA x={1400} pose="run" ph={runPh(c.t)} t={c.t} s={1.0} />
      <You x={1050} pose="run" ph={runPh(c.t)} t={c.t} s={1.2} mouth="shout" />
    </Snw>) },
  { id: 'snowball', from: 'Then…', nth: 1, render: (c) => {
    const tH = c.cue('It nearly hits you.');
    const p = clamp(c.t / (tH + 0.3));
    const bx = 300 + p * 1500; const by = 150 + Math.sin(p * Math.PI) * -80 + p * 780;
    return (
      <Snw c={c} wo={0.3} scroll={c.t * 700} shake={c.t > tH ? 22 : 12} wind={-3.2}>
        <Beast x={200} s={2.2} pose="throw" throwP={clamp(c.t / 1.8)} t={c.t} />
        {c.t > 1.4 && c.t < tH + 0.4 && <Snowball x={bx} y={by} r={90} rot={c.t * 200} />}
        {c.t > tH + 0.3 && <g opacity={win(c.t, tH + 0.3, tH + 1.6, 0.1)}>{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={1700 + i * 30 - 80} cy={880 - i * 20 - (c.t - tH) * 80} r={50 + i * 14} fill="#fff" opacity={0.7} />)}</g>}
        <DogA x={1350} pose="run" ph={runPh(c.t)} t={c.t} />
        <You x={950} pose="run" ph={runPh(c.t)} t={c.t} mouth="shout" />
      </Snw>);
  } },
  { id: 'runFaster', from: 'You run even faster.', render: (c) => (
    <Snw c={c} wo={0.3} scroll={c.t * 900} shake={12} wind={-3.8}>
      <Beast x={150} s={2.0} pose="run" ph={runPh(c.t) * 0.5} t={c.t} />
      <DogA x={1300} pose="run" ph={runPh(c.t) * 1.1} t={c.t} />
      <You x={960} pose="run" ph={runPh(c.t)} t={c.t} mouth="shout" />
    </Snw>) },
  { id: 'homeDoor', from: 'And finally…', render: (c) => {
    const tD = c.cue('A door.');
    const dx = c.t < tD - 0.5 ? 4000 : Math.max(1500, 2600 - (c.t - tD + 0.5) * 700);
    const arrived = dx <= 1500;
    return (
      <Snw c={c} wo={0.3} scroll={arrived ? 4000 : c.t * 800} shake={10} wind={-3.6}>
        <Door x={dx} y={GY + 10} w={240} h={420} sign="HOME" signColor="#ffe9a8" behind="warm" glow={1} />
        <Beast x={150} s={2.0} pose="run" ph={runPh(c.t) * 0.5} t={c.t} />
        <DogA x={1000} pose="run" ph={runPh(c.t)} t={c.t} />
        <You x={arrived ? kfe(c.t, [c.cue('You rush towards it.'), c.dur], [800, 1260]) : 700} pose="run" ph={runPh(c.t)} t={c.t} mouth="shout" />
      </Snw>);
  } },
  { id: 'openHome', from: 'You grab the handle and open it.', render: (c) => {
    const open = kfe(c.t, [0.3, 1.4], [0, 0.8]);
    return (
      <Snw c={c} wo={0.3} shake={9} wind={-3.4} z0={1} z1={1.1} ox={1400} oy={650}>
        <Door x={1500} y={GY + 10} w={240} h={420} sign="HOME" signColor="#ffe9a8" behind="warm" glow={1} open={open} knob={-45} />
        <Beast x={kfe(c.t, [0, c.dur], [60, 260])} s={2.4} pose="stand" t={c.t} opacity={0.9} />
        <DogA x={kfe(c.t, [0, c.dur], [1000, 800])} pose={c.t > 3 ? 'stand' : 'run'} ph={runPh(c.t)} t={c.t} flip={c.t > 3} />
        <You x={1250} pose="reach" t={c.t} mouth="o" look={0.9} flip={c.t > c.cue('You realize the dog is still outside.')} />
      </Snw>);
  } },
  { id: 'pullDog', from: 'You reach back to pull it in.', render: (c) => {
    const tB = c.cue('Another enormous snowball flies towards the dog.');
    const tPull = c.cue('You turn around and pull the dog away just in time.');
    const p = clamp((c.t - tB) / 2.0);
    const dogX = c.t < tPull ? 800 : kfe(c.t, [tPull, tPull + 0.8], [800, 1180]);
    return (
      <Snw c={c} wo={0.3} shake={c.t > tPull + 0.5 ? 20 : 8} wind={-3.4}>
        <Door x={1500} y={GY + 10} w={240} h={420} sign="HOME" signColor="#ffe9a8" behind="warm" glow={1} open={0.8} />
        <Beast x={100} s={2.4} pose="throw" throwP={clamp((c.t - tB + 1) / 1.5)} t={c.t} />
        {c.t > tB && p < 1 && <Snowball x={200 + p * 800} y={200 + p * 700} r={90} rot={c.t * 200} />}
        <DogA x={dogX} pose={c.t > tPull ? 'leap' : 'stand'} t={c.t} />
        <You x={1230} pose="reach" flip={c.t < tPull} t={c.t} mouth={c.t > c.cue('NO!') ? 'shout' : 'o'} />
      </Snw>);
  } },
  { id: 'behindYou', from: 'But then…', render: (c) => (
    <Snw c={c} wo={0.25} shake={12} z0={1} z1={1.25} ox={1250} oy={500} dark={0.2}>
      <Door x={1500} y={GY + 10} w={240} h={420} sign="HOME" signColor="#ffe9a8" behind="warm" glow={1} open={0.8} />
      <Beast x={kfe(c.t, [0, c.dur], [500, 900])} s={2.6} pose="reach" t={c.t} />
      <DogA x={1300} pose="stand" t={c.t} flip />
      <You x={1230} pose="scared" flip={c.t > 1} t={c.t} mouth="o" />
    </Snw>) },
  { id: 'throwDog', from: 'You push the dog towards the doorway and try to get inside.', render: (c) => {
    const tT = c.cue('But the creature reaches out and throws the dog away from the entrance.');
    const tN = c.cue('NOOOOO!');
    const f = kfe(c.t, [tT + 0.5, tT + 2], [0, 1]);
    return (
      <Snw c={c} wo={0.25} shake={c.t > tT ? 20 : 10} dark={0.2} flashOut={0.9}>
        <Door x={1500} y={GY + 10} w={240} h={420} sign="HOME" signColor="#ffe9a8" behind="warm" glow={1} open={0.8} />
        <Beast x={kfe(c.t, [0, c.dur], [800, 1000])} s={2.6} pose="reach" t={c.t} />
        <DogA x={c.t < tT + 0.5 ? 1360 : 1360 + f * 700} y={GY - f * 500} rot={f * 400} pose="leap" t={c.t} flip={false} />
        <You x={1280} pose={c.t > tN ? 'scared' : 'reach'} t={c.t} mouth={c.t > tN ? 'shout' : 'o'} />
      </Snw>);
  } },
];
