import React from 'react';
import {kf, kfe, clamp} from '../lib';
import {V3} from './rig';
import {Door3D, FutureHouse3D, SnowWorld} from './worlds3d';
import {ForestNight, EmptyHouse, Park} from './worlds2';
import {Person3D, Wolf3D, EyesPair} from './chars';
import {bedroomIntro} from './PovTest';
import {SCtx, PF, rig, hand, HR, HL, blink, snow, Beast, kk} from './kit3';
import {Dog3D} from './chars';

const T_FUT = 12.7;
const DK = '#0a0e18';
const knobW = (x: number, z: number): V3 => [x, 0.97, z];

const bedroom = (c: SCtx): PF => {
  const b = bedroomIntro(c.g, c.gf);
  const eyelid = c.g < 3 ? kfe(c.g, [0.2, 1.5], [1, 0]) : 0;
  const flash = c.g > T_FUT - 0.9 ? kf(c.g, [T_FUT - 0.9, T_FUT - 0.05], [0, 1]) : 0;
  return {bg: '#05070f', fog: ['#05070f', 4, 14], pos: b.pos, look: b.look, fov: b.fov, roll: b.roll, world: b.world, hands: b.hands,
    ov: {eyelid: clamp(eyelid + (c.g > 6.4 && c.g < 6.62 ? Math.sin((c.g - 6.4) / 0.22 * Math.PI) * 0.9 : 0)), flash, vignette: 0.7, grain: 0.13, tint: '#c9d4ff'}};
};

export const A: Record<string, (c: SCtx) => PF> = {
  wake: bedroom, doorAppears: bedroom, doorApproach: bedroom,

  futureHouse: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 2.55, 1.62, 1.4], [3, 1.3, 1.62, 0.9], [L(7), 0.3, 1.62, 0.3], [L(9), 0, 1.62, -0.4], [L(10), 0, 1.62, -0.4], [c.dur - 0.4, -2.55, 1.6, 2.3]],
      [[0, 0, 1.3, -0.8], [L(6), -2.5, 1.5, -1.0], [L(7), 2.9, 1.7, -1.0], [L(8), 0, 1.3, -2.3], [L(9), -0.5, 1.0, -0.5], [L(10), -1.5, 1.4, 1.5], [c.dur - 1.4, -2.55, 1.2, 3.4], [c.dur - 0.4, -2.6, 0.97, 3.35]], {bob: 1, fov: 72});
    const reach = kfe(t, [c.dur - 1.6, c.dur - 0.6], [0, 1]);
    return {bg: '#e9e4dc', fog: ['#e9e4dc', 8, 22], ...r, world: <FutureHouse3D t={t} knob={kfe(t, [c.dur - 0.7, c.dur - 0.3], [0, -0.7])} />,
      hands: t > c.dur - 1.8 ? hand(r, HR, {to: [-2.6, 0.97, 3.34], k: reach, curl: 0.2 + reach * 0.6}) : null,
      ov: {flash: Math.max(kf(t, [0, 0.6], [0.9, 0]), kf(t, [c.dur - 0.8, c.dur - 0.05], [0, 1])), vignette: 0.3, grain: 0.05}};
  },

  forestNight: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0.3, 1.65, 3.2], [c.dur, 0.3, 1.65, 3.2]],
      [[0, 0, 1.6, 14], [L(13), 0, 1.6, 14], [L(14) + 0.5, 7, 2.4, 8], [L(15), -6, 1.6, 10], [L(15) + 2, 6, 1.5, 10], [L(16), -2, 1.5, 12], [L(16) + 1.5, 2, 1.5, 12], [c.dur, 2, 1.5, 12]], {shake: 0.006});
    const how = clamp((t - L(14)) / 0.9) * (t > L(14) ? 1 : 0);
    const tm = L(16);
    const sx = kfe(t, [tm, tm + 3], [8, 3]);
    return {bg: '#06090f', fog: ['#06090f', 3, 34], ...r,
      world: (<><ForestNight t={t} />
        <Wolf3D pos={[14, 0, 16]} rotY={-2.28} howl={how} scale={1.3} />
        {t > tm && <EyesPair pos={[sx, 1.3, 13]} color="#ff4a30" size={0.09} gap={0.3} />}
        {t > tm + 1.2 && <EyesPair pos={[-4, 1.2, 18]} color="#ffd23a" size={0.08} gap={0.26} />}
        {t > tm + 0.4 && <mesh position={[sx + 1, 1.2, 14]} scale={[0.5, 1.4, 0.4]}><sphereGeometry args={[1, 7, 5]} /><meshBasicMaterial color="#010203" transparent opacity={0.8 * clamp((t - tm) / 0.8)} /></mesh>}
      </>),
      ov: {flash: kf(t, [0, 0.6], [0.8, 0]), vignette: 0.75, grain: 0.15, tint: '#9fb0d8'}};
  },

  forestRun: (c) => {
    const {t} = c;
    const r = rig(t, [[0, 0.3, 1.65, 3.2], [0.5, 0.3, 1.65, 3.2], [c.dur - 0.7, 0.1, 1.6, 0.9], [c.dur, 0.1, 1.6, 0.5]],
      [[0, 0, 1.5, 12], [0.3, 12, 1.5, 3.2], [0.8, 0, 1.2, -4], [c.dur, 0, 1.3, -4]], {bob: 2, bs: kf(t, [0.4, 0.9], [0, 1]), shake: 0.02, fov: 78});
    return {bg: '#06090f', fog: ['#06090f', 3, 34], ...r,
      world: (<><ForestNight t={t} />
        <EyesPair pos={[2, 1.5, kfe(t, [0, 1], [14, 7])]} color="#ff3a2a" size={0.1} gap={0.34} />
        <mesh position={[2, 1.3, kfe(t, [0, 1], [14.3, 7.3])]} scale={[0.8, 1.8, 0.6]}><sphereGeometry args={[1, 7, 5]} /><meshBasicMaterial color="#010203" /></mesh></>),
      ov: {flash: kf(t, [c.dur - 1.0, c.dur - 0.1], [0, 1]), vignette: 0.8, grain: 0.15, tint: '#9fb0d8'}};
  },

  snowArrive: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0.2, 1.65, 1.6], [c.dur, 0.2, 1.65, 1.9]], [[0, 0, 1.5, 10], [L(21), -3, 1.6, 10], [L(22), 4, 1.4, 10], [c.dur, 0, 1.2, 10]], {shake: 0.022});
    const sq = 0.2 + 0.08 * Math.sin(t * 3) + (t > L(23) ? 0.22 : 0);
    return snow(r, t, <Door3D p={[0, 0, 0]} open={1.2} behind="#ffe0a0" behindGlow={0.6} />, {far: 12, wind: 12, n: 1600,
      hands: t > L(23) ? hand(r, [-0.1, -0.02, -0.36], {curl: 0.5, side: -1}) : null, ov: {eyelid: sq + blink(t, [3.1, 7.4]) * 0.5, flash: kf(t, [0, 0.8], [0.8, 0])}});
  },

  snowDog: (c) => {
    const {t} = c; const L = c.L;
    const zD = kk(t, [[0, 0, 0, 7], [L(26), 0, 0, 7], [L(28), 0, 0, 10], [c.dur, 0, 0, 15]], 3);
    const r = rig(t, [[0, 0.2, 1.65, 1.9], [L(28), 0.2, 1.65, 1.9], [L(29), 0.2, 1.65, 3.2], [c.dur, 0.2, 1.65, 10]], [[0, 0.1, 0.7, 7], [L(26), 0.1, 0.7, 7], [L(28), 0, 0.7, 10], [c.dur, 0, 0.8, 15]], {bob: 1, shake: 0.012});
    const rot = kfe(t, [L(26), L(26) + 1.2], [Math.PI, 0]);
    return snow(r, t, <Dog3D t={t} pose={t > L(26) + 1 ? 'walk' : 'stand'} ph={t * 6} pos={[0, 0, zD]} rotY={rot} scale={1.15} o={kfe(t, [0, 1.6], [0, 1])} />, {far: 16, wind: 10});
  },

  dogGone: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0.2, 1.65, 10], [1.2, 0.2, 1.65, 12], [c.dur, 0.2, 1.65, 12]], [[0, 0, 0.9, 15], [L(31), 0, 0.9, 16], [L(32), -5, 1.4, 12], [L(33), 5, 1.4, 12], [c.dur, 0, 1.4, 12]], {bob: 1});
    return snow(r, t, <Dog3D t={t} pose="run" ph={t * 14} pos={[0, 0, 15 + t * 7]} rotY={0} scale={1.15} o={kfe(t, [0, L(31)], [1, 0])} />, {far: 14});
  },

  footprints: (c) => {
    const {t} = c; const L = c.L;
    const z = (tt: number) => kk(tt, [[0, 0, 0, 12], [L(36), 0, 0, 20], [L(36) + 0.3, 0, 0, 20.5], [c.dur, 0, 0, 21.5]], 3);
    const r = rig(t, [[0, 0.2, 1.65, 12], [L(36), 0.2, 1.55, 20], [L(36) + 0.3, 0.2, 1.55, 20.5], [L(36) + 1.2, 0.1, 0.4, 21], [L(37) + 0.2, 0.1, 0.45, 21], [c.dur - 0.3, 0.1, 1.65, 21.5], [c.dur, 0.1, 1.65, 21.5]],
      [[0, 0.2, 0, 14.5], [L(35), 0.2, 0, 19], [L(36), 0.2, 0.1, 22.5], [L(36) + 1.2, 0.5, -0.4, 23], [L(37) + 0.2, 0, 0.2, 24], [c.dur, 0, 1.4, 26]], {bob: 1, roll: kk(t, [[0, 0, 0, 0], [L(36), 0, 0, 0], [L(36) + 0.6, 0.7, 0, 0], [L(36) + 1.4, 0.5, 0, 0], [L(37) + 0.5, 0, 0, 0], [c.dur, 0, 0, 0]], 1)});
    const prints = Array.from({length: 22}).map((_, i) => {
      const pz = 11 + i * 0.85; const o = 0.7 * (1 - clamp((t - L(35)) / 4 + (pz - 14) * 0.02));
      return <mesh key={i} position={[0.15 * (i % 2 ? 1 : -1), 0.015, pz]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.1, 0.16, 1]}><circleGeometry args={[1, 8]} /><meshBasicMaterial color="#5a6b82" transparent opacity={Math.max(0, o)} /></mesh>;
    });
    return snow(r, t, <>{prints}</>, {far: 14, ov: {flash: blink(t, [L(36) + 0.5]) * 0.4}});
  },

  creatureSeen: (c) => {
    const {t, frame} = {t: c.t, frame: c.gf}; const L = c.L;
    const r = rig(t, [[0, 0.2, 1.65, 21.5], [c.dur, 0.2, 1.65, 21.5]], [[0, 0, 1.5, 26], [L(39), -2, 1.5, 26], [L(40), 2, 1.4, 40], [L(41), 0, 1.4, 52], [c.dur, 0, 1.4, 52]],
      {shake: kk(t, [[0, 0, 0, 0], [L(39), 0.05, 0, 0], [L(39) + 3, 0.012, 0, 0], [c.dur, 0.008, 0, 0]], 1), fk: [[0, 72], [L(41), 66], [L(42), 48], [c.dur, 36]]});
    return snow(r, t, <Beast t={t} frame={frame} pos={[0, 0, 52]} pose="crawl" crouch={1} rotY={Math.PI} />, {far: 62, near: 6, n: 900});
  },

  creatureRise: (c) => {
    const {t} = c; const L = c.L;
    const crouch = kfe(t, [0.2, 1.8], [1, 0]); const run = t > L(45);
    const cz = run ? kfe(t, [L(45), c.dur], [52, 42]) : 52;
    const r = rig(t, [[0, 0.2, 1.65, 21.5], [c.dur, 0.2, 1.65, 21.5]], [[0, 0, 1.6, 40], [c.dur, 0, 2.2, 52]], {shake: t > 1.2 ? 0.035 : 0.01, fk: [[0, 40], [c.dur, 55]]});
    return snow(r, t, <Beast t={t} frame={c.gf} pos={[0, 0, cz]} pose={run ? 'run' : t > 1.6 ? 'scream' : 'rise'} crouch={crouch} ph={t * 9} rotY={Math.PI} />, {far: 62, near: 6, n: 900});
  },

  chase1: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0.2, 1.62, 21.5], [c.dur, 0.1, 1.55, 2.6]], [[0, 0, 2, 45], [0.3, 12, 1.5, 21], [0.7, 0, 1.4, 4], [L(47), 0, 1.2, 0], [L(47) + 0.2, 8, 1.4, 12], [L(47) + 0.7, 3, 1.8, 26], [L(47) + 1.3, 6, 1.4, 14], [L(47) + 1.7, 0, 1.2, 0], [c.dur, 0, 1.3, 0]],
      {bob: 2, bs: 1, shake: 0.02, fov: 80});
    const cz = kk(t, [[0, 0, 0, 46], [c.dur, 0, 0, 14]], 3);
    return snow(r, t, <><Door3D p={[0, 0, 0]} behind={DK} /><Beast t={t} frame={c.gf} pos={[0.5, 0, cz]} pose="run" ph={t * 9} rotY={Math.PI} /></>, {far: 34, near: 3, n: 1300, wind: 12});
  },

  frozenDoor: (c) => {
    const {t} = c; const L = c.L; const d = c.dur;
    const kn = knobW(0.4, 0.1);
    const r = rig(t, [[0, 0.35, 1.62, 3.2], [1, 0.35, 1.62, 2.2], [L(57) + 0.3, 0.35, 1.58, 2.1], [L(58) + 0.4, 0.35, 1.6, 2.0], [L(58) + 1.8, 0.3, 1.55, -1.2], [d, 0.3, 1.55, -2.0]],
      [[0, 0.4, 1.0, 0.1], [L(55), 0.4, 1.0, 0.1], [L(55) + 0.3, 7, 1.5, 2.2], [L(55) + 0.9, 3, 1.6, 25], [L(56) + 1.3, 3, 1.6, 25], [L(56) + 1.8, 0.4, 1.0, 0.1], [L(58) + 0.4, 0.4, 1.0, 0.1], [L(58) + 1.4, 0, 1.4, -6], [d, 0, 1.4, -6]],
      {bob: 0, shake: kk(t, [[0, 0, 0, 0], [L(54), 0.012, 0, 0], [L(56), 0.03, 0, 0], [d, 0.01, 0, 0]], 1), fov: 70});
    const ice = kfe(t, [L(53), L(57)], [1, 0.5]) * (t > L(57) ? kfe(t, [L(57), L(57) + 0.4], [1, 0]) : 1);
    const knob = t < L(57) ? Math.sin(t * 17) * 0.12 * (t > L(51) ? 1 : 0) : kfe(t, [L(57), L(57) + 0.25], [0, -0.7]);
    const open = kfe(t, [L(57) + 0.2, L(58) + 1.0], [0, 1.3]);
    const reach = kfe(t, [0, 1.0], [0, 1]);
    const slip = t > L(52) && t < L(53) ? Math.sin(t * 12) * 0.05 : 0;
    const cz = kk(t, [[0, 0, 0, 46], [L(55), 0, 0, 28], [L(57), 0, 0, 12], [d, 0, 0, 7]], 3);
    return snow(r, t, <><Door3D p={[0, 0, 0]} open={open} knobTurn={knob} ice={ice} behind={t > L(57) ? '#16130f' : DK} /><Beast t={t} frame={c.gf} pos={[0.5, 0, cz]} pose="run" ph={t * 9} rotY={Math.PI} /></>,
      {far: 32, near: 3, n: 1100, wind: 11,
        hands: (<>{t < L(58) + 0.6 && hand(r, HR, {to: [kn[0] + slip, kn[1], kn[2] + 0.02], k: reach, curl: 0.7})}{t > L(53) && t < L(57) && hand(r, HL, {to: [0.3, 1.0, 0.1], k: kfe(t, [L(53), L(53) + 0.6], [0, 1]), curl: 0.6, side: -1})}</>),
        ov: {flash: kf(t, [d - 0.9, d - 0.05], [0, 1])}});
  },

  houseEmpty: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0.2, 1.62, 2.4], [L(60), 0.2, 1.62, 2.0], [L(64), -0.4, 1.62, 0.6], [L(65), -1.2, 1.62, 0.5], [c.dur, -1.9, 1.6, 0.4]],
      [[0, 0, 1.4, -3], [L(60), -2.5, 1.4, -1], [L(61), 2.5, 1.4, -1], [L(62), 0, 1.2, 1], [L(63), 0, 1.5, -3], [L(64), -2.9, 1.5, 0.4], [c.dur, -2.95, 1.5, 0.4]], {bob: 1, fk: [[0, 72], [L(66), 70], [c.dur, 52]]});
    return {bg: '#0a0a0c', fog: ['#0a0a0c', 5, 16], ...r, world: <EmptyHouse t={t} light={kfe(t, [L(63), L(64) + 1], [1, 0.5])} />, ov: {flash: kf(t, [0, 0.5], [0.9, 0]), vignette: 0.75, grain: 0.14}};
  },

  voidWindow: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, -1.9, 1.62, 0.4], [L(68), -0.3, 1.6, -1.8], [L(68) + 1.5, 0, 1.55, -2.5], [c.dur, 0, 1.55, -2.5]],
      [[0, 0, 1.5, -3.2], [c.dur, 0, 1.5, -3.2]], {bob: 1, shake: kfe(t, [L(69), c.dur], [0, 0.01]), fk: [[0, 72], [L(69), 66], [c.dur, 50]]});
    const k = kfe(t, [L(68) + 1, L(68) + 2], [0, 1]);
    return {bg: '#0a0a0c', fog: ['#0a0a0c', 5, 16], ...r, world: <EmptyHouse t={t} light={0.5} />,
      hands: t > L(68) + 0.8 ? (<>{hand(r, HR, {to: [0.3, 0.95, -3.05], k, curl: 0.5})}{hand(r, HL, {to: [-0.3, 0.95, -3.05], k, curl: 0.5, side: -1})}</>) : null, ov: {vignette: 0.8, grain: 0.14}};
  },

  findDoor: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0, 1.55, -2.5], [1.5, 0, 1.58, -1.3], [L(76), 0.2, 1.62, -0.8], [L(77), 0.8, 1.62, -0.8], [c.dur, 1.5, 1.62, -0.9]],
      [[0, 0, 1.5, -3.2], [1.4, -2.5, 1.4, 0.5], [2.8, 2.5, 1.4, 1], [L(76), 2.97, 1.1, -1.0], [c.dur, 2.97, 1.1, -0.8]], {bob: 1});
    return {bg: '#0a0a0c', fog: ['#0a0a0c', 5, 16], ...r, world: <EmptyHouse t={t} light={0.55} />, ov: {vignette: 0.75, grain: 0.14}};
  },

  parkReveal: (c) => {
    const {t} = c; const L = c.L; const A1 = t < L(80);
    const r = rig(t, [[0, 1.55, 1.62, -0.7], [L(80), 1.55, 1.62, -0.7], [L(80) + 0.05, 0.2, 1.65, 1.2], [c.dur, 0.2, 1.65, 1.2]],
      [[0, 2.97, 1.0, -0.6], [L(80), 2.97, 1.0, -0.6], [L(80) + 0.05, 0, 1.5, -12], [L(81), 0, 3, -12], [L(82), 0, 0.9, -12], [c.dur, 0, 1.0, -12]],
      {fk: [[0, 72], [L(80) + 0.05, 72], [L(82), 70], [c.dur, 50]]});
    const open = kfe(t, [L(80) - 1.6, L(80) - 0.2], [0, 1.3]);
    const k = kfe(t, [0.2, 1.5], [0, 1]);
    if (A1) return {bg: '#0a0a0c', fog: ['#0a0a0c', 5, 16], ...r, world: <EmptyHouse t={t} light={0.55} doorOpen={open} />,
      hands: hand(r, HR, {to: [2.87, 0.97, -0.6], k, curl: 0.2 + k * 0.6}), ov: {flash: kf(t, [L(80) - 1.4, L(80) - 0.05], [0, 1]), vignette: 0.7}};
    return {bg: '#9fd0f5', fog: ['#9fd0f5', 30, 90], ...r, world: <Park t={t} doorProps={{open: 1.2, behind: DK}} />, ov: {flash: kf(t, [L(80), L(80) + 1.0], [1, 0]), vignette: 0.3, grain: 0.05}};
  },

  parkWalk: (c) => {
    const r = rig(c.t, [[0, 0.2, 1.65, 1.2], [c.dur, 0.2, 1.65, -3.5]], [[0, 0, 0.9, -12], [c.dur, 0, 0.9, -12]], {bob: 1, fov: 66});
    return {bg: '#9fd0f5', fog: ['#9fd0f5', 30, 90], ...r, world: <ParkPeople t={c.t} />, ov: {vignette: 0.3, grain: 0.05}};
  },

  parkOlder: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0.2, 1.65, -3.5], [L(86), 0.1, 1.65, -6.3], [L(88), 0.3, 1.6, -8.5], [c.dur, 0.5, 1.6, -9.0]],
      [[0, 0, 1, -12], [L(85), -0.45, 1.1, -12], [L(87), -0.45, 1.15, -12], [L(88), 0.45, 0.8, -12], [c.dur, 0.45, 0.8, -12]], {bob: 1, fk: [[0, 66], [c.dur, 48]]});
    return {bg: '#9fd0f5', fog: ['#9fd0f5', 30, 90], ...r, world: <ParkPeople t={t} />, ov: {vignette: 0.3, grain: 0.05}};
  },

  parkTry: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0, 1.62, -9.6], [c.dur, 0, 1.6, -9.9]], [[0, -0.45, 1.1, -12], [L(93), -0.2, 1.1, -12], [c.dur, -0.45, 1.1, -12]], {fov: 62});
    const wave = Math.sin(t * 9) * 0.14;
    const through = kfe(t, [L(93), L(94) - 0.3, L(94) + 0.6], [0, 1, 1.4]);
    return {bg: '#9fd0f5', fog: ['#9fd0f5', 30, 90], ...r, world: <ParkPeople t={t} />,
      hands: (<>
        {t > L(91) && t < L(93) && hand(r, [0.0 + wave, -0.02, -0.45], {curl: 0.0})}
        {t > L(93) && hand(r, HL, {to: [-0.45, 1.05, -12.1], k: through, curl: 0.3, side: -1, op: t > L(94) ? 0.5 : 1})}
      </>), ov: {vignette: 0.3, grain: 0.05}};
  },

  redSky: (c) => {
    const {t} = c; const L = c.L; const sky = kfe(t, [0.3, 3.0], [0, 1]);
    const bg = sky > 0.5 ? '#7a0c0c' : '#9fd0f5';
    const mixC = (a: number) => '#' + [0x9f, 0xd0, 0xf5].map((v, i) => Math.round(v + ([0x7a, 0x0c, 0x0c][i] - v) * a).toString(16).padStart(2, '0')).join('');
    const r = rig(t, [[0, 0, 1.62, -9.6], [c.dur, 0, 1.62, -9.6]],
      [[0, 0, 1.6, -12], [0.5, 0, 5, -14], [L(97), 0, 3, -14], [L(97) + 0.5, -0.45, 1.0, -12], [L(99), -0.45, 1.0, -12], [L(99) + 0.8, 0, 0.3, -9.2], [c.dur, 0, 0.3, -9.2]], {shake: t > L(98) ? 0.012 : 0.004});
    const o = kfe(t, [L(98) - 0.2, L(98) + 0.8], [1, 0]);
    const hop = kfe(t, [L(99), L(100) + 1.5], [1, 0.12]);
    return {bg: mixC(sky), fog: [mixC(sky), 25, 80], ...r, world: <ParkPeople t={t} sky={sky} o={o} />,
      hands: t > L(99) + 0.4 ? (<>{hand(r, [0.2, -0.3, -0.5], {op: hop, curl: 0.4})}{hand(r, [-0.2, -0.3, -0.5], {op: hop, curl: 0.4, side: -1})}</>) : null,
      ov: {vignette: 0.5 + sky * 0.25, grain: 0.1, tint: sky > 0.4 ? '#ff8a8a' : undefined}};
  },

  livesOne: (c) => {
    const {t} = c; const L = c.L; const d = c.dur;
    const kn: V3 = [-0.4, 0.97, -0.1];
    const r = rig(t, [[0, 0, 1.62, -9.6], [0.7, 0, 1.62, -9.6], [L(103), 0, 1.6, -2.3], [L(105), 0, 1.58, -2.1], [L(109), 0, 1.6, -2.0], [L(111), 0, 1.6, -1.9], [L(112), 0, 1.6, -1.7], [L(112) + 1.6, -0.3, 1.6, 1.2], [d, -0.3, 1.6, 2.0]],
      [[0, -0.45, 1, -12], [0.35, 6, 1.5, -9.6], [0.8, 0, 1.5, 0], [L(103), 0, 2.2, 0], [L(105), 0, 2.4, 0], [L(111) - 1, 0, 1.2, 0], [L(111), -0.4, 0.97, -0.1], [L(112) + 1.0, -0.3, 1.4, 3], [d, -0.3, 1.4, 4]],
      {bob: 2, bs: kf(t, [0.6, 1.2, L(103) - 0.5, L(103)], [0, 1, 1, 0]), shake: kfe(t, [L(105), L(108)], [0, 0.006]), fk: [[0, 72], [L(105), 72], [L(108), 58], [d, 66]]});
    const open = kfe(t, [L(112), L(112) + 1.0], [0, 1.3]);
    const knob = kfe(t, [L(111) + 0.2, L(111) + 0.6], [0, -0.7]);
    const reach = kfe(t, [L(110) + 0.8, L(111) + 0.2], [0, 1]);
    return {bg: '#7a0c0c', fog: ['#7a0c0c', 25, 80], ...r,
      world: <Park t={t} sky={1} doorProps={{sign: t > L(103) - 0.3 ? 'LIVES LEFT: 1' : undefined, open, knobTurn: knob, behind: open > 0.02 ? '#f4f8ff' : DK}} />,
      hands: t > L(110) + 0.6 && t < L(112) + 1.4 ? hand(r, HR, {to: kn, k: reach, curl: 0.2 + reach * 0.6}) : null,
      ov: {vignette: 0.6, grain: 0.12, tint: '#ff8a8a', flash: kf(t, [d - 1.0, d - 0.05], [0, 1])}};
  },
};

/** Bankta oturan yaşlı sen + çocuk (bank z=-12). */
export const ParkPeople: React.FC<{t: number; sky?: number; o?: number}> = ({t, sky = 0, o = 1}) => (
  <>
    <Park t={t} sky={sky} doorProps={{open: 1.2, behind: DK}} />
    {o > 0.01 && <>
      <Person3D t={t} pose="sit" pos={[-0.45, 0, -12]} scale={1.08} jacket="#2f3a4f" hair="#3a2a1e" beard o={o} />
      <Person3D t={t + 1} pose="sit" pos={[0.45, 0, -12]} scale={0.55} jacket="#e0b020" hair="#4a2a14" o={o} />
    </>}
  </>
);
