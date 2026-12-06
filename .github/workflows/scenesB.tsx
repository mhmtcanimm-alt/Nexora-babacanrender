import React from 'react';
import * as THREE from 'three';
import {kf, kfe, clamp} from '../lib';
import {V3} from './rig';
import {Door3D} from './worlds3d';
import {Bedroom3D} from './worlds3d';
import {Street} from './worlds2';
import {Dog3D, Person3D} from './chars';
import {SCtx, PF, rig, hand, HR, HL, blink, snow, Beast, kk} from './kit3';

const DK = '#0a0e18';
const knobAt = (x: number, z: number): V3 => [x, 0.97, z];
const Ball: React.FC<{p: V3; r: number}> = ({p, r}) => <mesh position={p}><sphereGeometry args={[r, 12, 9]} /><meshStandardMaterial color="#f2f6fb" flatShading roughness={1} /></mesh>;
const bed = (c: SCtx, r: ReturnType<typeof rig>, o: {doorA?: number; light?: number; ov?: PF['ov']; hands?: React.ReactNode; dogBed?: boolean} = {}): PF => ({
  bg: '#05070f', fog: ['#05070f', 4, 14], ...r, hands: o.hands,
  world: <Bedroom3D t={c.t} frame={c.gf} doorA={o.doorA ?? 0} doorGlow={0} doorOpen={0} knobTurn={0} light={o.light ?? 1} dogBed={o.dogBed ?? true} />,
  ov: {vignette: 0.7, grain: 0.13, tint: '#c9d4ff', ...o.ov},
});
const DOORZ = (x: number, z: number, props: Partial<React.ComponentProps<typeof Door3D>> = {}) => <group position={[x, 0, z]} rotation={[0, -Math.PI / 2, 0]}><Door3D p={[0, 0, 0]} {...props} /></group>;

export const B: Record<string, (c: SCtx) => PF> = {
  snowBack: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0.2, 1.62, 1.9], [c.dur, 0.2, 1.62, 1.9]], [[0, 0, 1.5, 10], [L(115), 0, 2.6, 40], [L(116), 0, 1.5, 12], [c.dur, 0, 1.5, 12]], {shake: 0.02});
    return snow(r, t, <><Door3D p={[0, 0, 0]} open={1.2} behind="#f4f8ff" /><Beast t={t} frame={c.gf} pos={[0, 0, 42]} rotY={Math.PI} /></>, {far: 50, near: 5, wind: 12, ov: {eyelid: 0.15, flash: kf(t, [0, 0.8], [0.9, 0])}});
  },
  livesZero: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0.2, 1.62, 2.0], [c.dur, 0.2, 1.62, 1.8]], [[0, 0, 1.5, 8], [0.5, 4, 1.5, 3], [1.0, 0, 2.4, 0.1], [L(120), 0, 2.4, 0.1], [L(121), 0, 1.6, 0.1], [c.dur, 0, 1.6, 0.1]], {shake: kfe(t, [L(120), L(121)], [0.01, 0.05])});
    const flick = t > L(119) && t < L(119) + 0.6 && Math.sin(t * 60) > 0;
    return snow(r, t, <Door3D p={[0, 0, 0]} sign={t > L(119) && !flick ? 'LIVES LEFT: 0' : 'LIVES LEFT: 1'} behind={DK} />, {far: 14, ov: {eyelid: 0.12}});
  },
  handleFail: (c) => {
    const {t} = c;
    const r = rig(t, [[0, 0.35, 1.6, 1.1], [c.dur, 0.35, 1.6, 1.1]], [[0, 0.4, 1.0, 0.1], [c.dur, 0.4, 1.0, 0.1]], {shake: 0.03});
    const kn = knobAt(0.4, 0.1);
    return snow(r, t, <Door3D p={[0, 0, 0]} knobTurn={Math.sin(t * 14) * 0.5} behind={DK} />, {far: 14,
      hands: <>{hand(r, HR, {to: kn, curl: 0.7 + Math.sin(t * 14) * 0.2})}{hand(r, HL, {to: [0.3, 1.0, 0.1], curl: 0.7, side: -1})}</>});
  },
  banging: (c) => {
    const {t} = c; const s = Math.sin(t * 10);
    const r = rig(t, [[0, 0.35, 1.6, 1.4], [c.dur, 0.35, 1.6, 1.4]], [[0, 0.3, 1.3, 0.1], [c.dur, 0.3, 1.3, 0.1]], {shake: 0.01 + Math.abs(s) * 0.03});
    return snow(r, t, <Door3D p={[0, 0, 0]} open={-0.01 * Math.abs(s)} behind={DK} />, {far: 14,
      hands: <>{hand(r, HR, {to: [0.15, 1.35, 0.13 + 0.3 * (0.5 - 0.5 * s)], curl: 1})}{hand(r, HL, {to: [-0.05, 1.3, 0.13 + 0.3 * (0.5 + 0.5 * s)], curl: 1, side: -1})}</>});
  },
  cardboard: (c) => {
    const {t} = c; const L = c.L;
    const k = clamp((t - L(129)) / 2.5);
    const r = rig(t, [[0, 0.35, 1.6, 1.2], [0.6, 0.35, 1.6, 1.2], [L(128), 0.35, 1.6, 1.6], [c.dur, 0.5, 1.6, 2.4]], [[0, 0.4, 1.2, 0.1], [L(129), 0.4, 1.2, 0.1], [L(129) + 1.5, 6, 2, -8], [c.dur, 0, 1.4, 0]], {shake: t < 0.8 ? 0.03 : 0.012});
    const card = t > L(128);
    return snow(r, t, <group position={[k * k * 14, k * 3, -k * 6]} rotation={[k * 5, k * 7, k * 4]}><Door3D p={[0, 0, 0]} color={card ? '#b8905a' : '#5a3a24'} frame={card ? '#9a7442' : '#1a1210'} behind={card ? '#b8905a' : DK} /></group>, {far: 16, wind: 14});
  },
  alone: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0.5, 1.62, 2.4], [c.dur, 0.5, 1.62, 2.4]], [[0, 0, 1.4, 8], [L(131), -4, 1.5, 6], [L(132), 0.3, 0.9, 3.4], [L(133), 0.3, 0.9, 3.4], [c.dur, 0, 1.4, 8]], {shake: 0.01});
    const tr = (s: number) => Math.sin(t * 25 + s) * 0.012;
    return snow(r, t, null, {far: 12, hands: t > L(132) - 0.5 ? <>{hand(r, [0.18 + tr(0), -0.2 + tr(1), -0.45], {curl: 0.5})}{hand(r, [-0.18 + tr(2), -0.2 + tr(3), -0.45], {curl: 0.5, side: -1})}</> : null});
  },
  dogBarkHear: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0.5, 1.62, 2.4], [L(138), 0.5, 1.62, 2.4], [c.dur, 10, 1.62, -3]], [[0, 0, 1.5, 8], [L(135), 0, 1.5, 8], [L(135) + 0.8, 10, 1.4, 2], [L(138), 10, 1.4, 2], [c.dur, 18, 1.2, -6]], {bob: 1, shake: 0.02});
    return snow(r, t, null, {far: 9, near: 1, wind: 14, n: 1700, ov: {eyelid: 0.2}});
  },
  reunion: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 10, 1.62, -3], [L(144), 10.3, 1.6, -3.2], [L(144) + 2.2, 15.6, 0.7, -4.6], [c.dur, 15.8, 0.62, -4.7]], [[0, 17, 0.55, -5], [c.dur, 17, 0.55, -5]], {bob: 1, bs: kf(t, [L(144), L(144) + 2], [0, 1]), shake: 0.01});
    const pet = kfe(t, [L(144) + 1.8, L(145)], [0, 1]);
    const far = kfe(t, [L(146), c.dur], [10, 22]);
    return snow(r, t, <Dog3D t={t} pose="stand" ph={t * 4} pos={[17, 0, -5]} rotY={-Math.PI / 2} scale={1.1} o={kfe(t, [0, 1.2], [0, 1])} />,
      {far, wind: 9, hands: t > L(144) + 1.6 ? hand(r, HR, {to: [16.7 + Math.sin(t * 4) * 0.04, 0.78, -4.9], k: pet, curl: 0.3}) : null, ov: {flash: 0}});
  },
  follow2: (c) => {
    const {t} = c; const dx = kk(t, [[0, 0, 0, 33.5], [c.dur, 0, 0, 43]], 3);
    const r = rig(t, [[0, 30, 1.62, 30], [c.dur, 38, 1.62, 30]], [[0, 33.5, 0.7, 30], [c.dur, 43, 0.8, 30]], {bob: 1});
    return snow(r, t, <Dog3D t={t} pose="walk" ph={t * 6} pos={[dx, 0, 30]} rotY={Math.PI / 2} scale={1.1} />, {far: 14});
  },
  dogStops: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 40, 1.62, 30], [c.dur, 40, 1.62, 30]], [[0, 44, 0.7, 30], [L(152), 38, 1.4, 24], [L(153), 50, 1.4, 36], [c.dur, 54, 1.4, 30]], {shake: 0.008});
    return snow(r, t, <Dog3D t={t} pose="stand" pos={[44, 0, 30]} rotY={Math.PI / 2} scale={1.1} />, {far: 9, near: 1, n: 1700, wind: 12});
  },
  scream2: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 40, 1.62, 30], [c.dur, 40, 1.62, 30]], [[0, 44, 0.7, 30], [1.0, 20, 1.5, 40], [L(155), 10, 2.3, 30], [L(156), 44, 0.7, 30], [c.dur, 48, 0.7, 30]], {shake: kk(t, [[0, 0, 0, 0], [0.4, 0.06, 0, 0], [2.5, 0.03, 0, 0], [c.dur, 0.02, 0, 0]], 1)});
    const run = t > L(156);
    return snow(r, t, <Dog3D t={t} pose={run ? 'run' : 'stand'} ph={t * 14} pos={[run ? kfe(t, [L(156), c.dur], [44, 52]) : 44, 0, 30]} rotY={Math.PI / 2} scale={1.1} />, {far: 9, near: 1, n: 1700});
  },
  chaseDog: (c) => {
    const {t} = c; const L = c.L;
    const px = kk(t, [[0, 40, 0, 0], [c.dur, 70, 0, 0]], 1) as number;
    const r = rig(t, [[0, 40, 1.62, 30], [c.dur, 70, 1.62, 30]], [[0, 46, 0.6, 30], [c.dur, 76, 0.6, 30]], {bob: 2, bs: 1, shake: kfe(t, [L(158), c.dur], [0.01, 0.07]), fov: 78});
    return snow(r, t, <Dog3D t={t} pose="run" ph={t * 14} pos={[px + 6, 0, 30]} rotY={Math.PI / 2} scale={1.1} />, {far: 14, wind: 14});
  },
  giant: (c) => {
    const {t} = c;
    const r = rig(t, [[0, 70, 1.62, 30], [c.dur, 100, 1.62, 30]], [[0, 76, 0.7, 30], [1.0, 76, 0.7, 30], [2.0, 30, 25, 30], [5.6, 30, 25, 30], [c.dur, 110, 0.7, 30]], {bob: 2, bs: 0.9, shake: 0.05, fov: 74});
    return snow(r, t, <Beast t={t} frame={c.gf} pos={[15 + t * 8, 0, 30]} rotY={Math.PI / 2} scale={15} pose="run" ph={t * 3} light={2} />, {far: 95, near: 8, wind: 14});
  },
  snowball: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 100, 1.62, 30], [c.dur, 130, 1.62, 30]], [[0, 140, 0.7, 30], [L(165), 140, 0.7, 30], [L(165) + 0.6, 90, 2, 34], [L(165) + 1.5, 125, 2, 34], [L(166), 135, 0.8, 30], [L(167), 60, 22, 30], [L(167) + 1.2, 60, 22, 30], [c.dur, 150, 0.7, 30]], {bob: 2, bs: 1, shake: 0.04, fov: 78});
    const bx = kfe(t, [L(165) + 0.2, L(165) + 1.6], [75, 150]);
    const bx2 = kfe(t, [L(167) + 0.8, L(167) + 2.6], [60, 180]);
    return snow(r, t, <><Beast t={t} frame={c.gf} pos={[40, 0, 30]} rotY={Math.PI / 2} scale={15} pose={t > L(167) ? 'reach' : 'run'} ph={t * 3} light={2} /><Ball p={[bx, 2.5, 34]} r={3} /><Ball p={[bx2, 3, 28]} r={3} /></>, {far: 95, near: 8, wind: 14});
  },
  runFaster: (c) => {
    const {t} = c; const px = kk(t, [[0, 0, 0, 128], [c.dur, 0, 0, 150]], 3);
    const r = rig(t, [[0, 128, 1.62, 30], [c.dur, 150, 1.62, 30]], [[0, 134, 0.6, 30], [c.dur, 156, 0.6, 30]], {bob: 2, bs: 1, shake: 0.04, fov: 84});
    return snow(r, t, <Dog3D t={t} pose="run" ph={t * 14} pos={[px + 6, 0, 30]} rotY={Math.PI / 2} scale={1.1} />, {far: 16, wind: 16});
  },
  homeDoor: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 152, 1.62, 30], [L(174), 160, 1.62, 30], [c.dur, 172.5, 1.62, 30.2]], [[0, 175, 1.6, 30.2], [c.dur, 175, 1.2, 30.4]], {bob: 2, bs: kf(t, [L(174), L(175)], [0.4, 1]), shake: 0.02, fov: 74});
    const dx = kfe(t, [0, L(173)], [158, 171]);
    return snow(r, t, <><pointLight position={[173, 2.2, 30]} color="#ffd596" intensity={18} distance={14} decay={1.5} />
      {DOORZ(175, 30, {sign: 'HOME', signColor: '#ffffff', signBg: '#1a3a22', behind: '#ffe0a0', behindGlow: 1})}
      <Dog3D t={t} pose={t > L(173) ? 'stand' : 'run'} ph={t * 14} pos={[dx, 0, 29.2]} rotY={Math.PI / 2} scale={1.1} /></>, {far: 22, wind: 13});
  },
  openHome: (c) => {
    const {t} = c;
    const r = rig(t, [[0, 173.6, 1.62, 30.4], [c.dur, 173.6, 1.62, 30.4]], [[0, 175, 1.0, 30.4], [c.dur, 175, 1.2, 30.2]], {shake: 0.01});
    const k = kfe(t, [0.2, 0.8], [0, 1]); const open = kfe(t, [1.4, 3.0], [0, 1.3]);
    return snow(r, t, <><pointLight position={[173.2, 2.2, 30.4]} color="#ffd596" intensity={20} distance={14} decay={1.5} />
      {DOORZ(175, 30, {sign: 'HOME', signColor: '#ffffff', signBg: '#1a3a22', open, knobTurn: kfe(t, [0.9, 1.3], [0, -0.7]), behind: '#ffe0a0', behindGlow: 1})}
      <Dog3D t={t} pose="sit" pos={[173.4, 0, 28.6]} rotY={Math.PI / 2} scale={1.1} /></>,
      {far: 20, hands: t < 3.2 ? hand(r, HR, {to: [174.9, 0.97, 30.4], k, curl: 0.2 + k * 0.6}) : null});
  },
  pullDog: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 173.6, 1.62, 30.4], [c.dur, 173.4, 1.6, 30.4]], [[0, 175, 1.2, 30.4], [0.5, 150, 1.0, 30.8], [L(180), 170.5, 0.6, 30.8], [L(182) + 0.4, 172.5, 0.6, 30.8], [c.dur, 176, 1.4, 30.4]], {shake: kfe(t, [L(180), L(182)], [0.01, 0.04])});
    const dx = t < L(182) ? 170 : kfe(t, [L(182), L(182) + 0.5], [170, 172.9]);
    const bx = kfe(t, [L(180), L(182) + 0.4], [120, 170]) + (t > L(182) + 0.4 ? (t - L(182) - 0.4) * 30 : 0);
    return snow(r, t, <><pointLight position={[173.2, 2.2, 30.4]} color="#ffd596" intensity={20} distance={14} decay={1.5} />
      {DOORZ(175, 30, {sign: 'HOME', signColor: '#ffffff', signBg: '#1a3a22', open: 1.3, behind: '#ffe0a0', behindGlow: 1})}
      <Dog3D t={t} pose="stand" pos={[dx, 0, 30.8]} rotY={Math.PI / 2} scale={1.1} /><Ball p={[bx, 1.6, 31]} r={2.2} /></>,
      {far: 28, hands: t > 0.6 ? hand(r, HL, {to: [dx + 0.2, 0.5, 30.8], k: kfe(t, [0.6, L(182)], [0, 1]), curl: t > L(182) ? 0.9 : 0.2, side: -1}) : null});
  },
  behindYou: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 173.4, 1.6, 30.4], [c.dur, 173.4, 1.6, 30.4]], [[0, 175, 1.2, 30.4], [L(184), 150, 5, 30.4], [L(185), 163, 11, 30.4], [c.dur, 164, 11, 30.4]], {shake: 0.035, fk: [[0, 72], [L(185), 88], [c.dur, 92]]});
    return snow(r, t, <Beast t={t} frame={c.gf} pos={[kfe(t, [L(184), c.dur], [150, 163]), 0, 30.4]} rotY={Math.PI / 2} scale={4} pose="reach" mouth={0.9} light={2} />, {far: 40, near: 3});
  },
  throwDog: (c) => {
    const {t} = c; const L = c.L; const d = c.dur;
    const fly = kfe(t, [L(188), L(188) + 1.2], [0, 1]);
    const dogP: V3 = t < L(188) ? [174.4, 0, 30.4] : [174.4 - fly * 26, 1 + Math.sin(fly * Math.PI) * 4, 30.4];
    const r = rig(t, [[0, 173.6, 1.62, 30.4], [L(189), 173.6, 1.62, 30.4], [L(190), 174.3, 1.62, 30.4], [d, 176.5, 1.62, 30.4]],
      [[0, 175, 0.7, 30.4], [L(188) - 0.3, 175, 0.7, 30.4], [L(188) + 0.5, 160, 6, 30.4], [L(189), 164, 8, 30.4], [L(190), 175, 1.2, 30.4], [d, 178, 1.2, 30.4]], {shake: kfe(t, [L(188), L(189)], [0.01, 0.05]), bob: 0});
    return snow(r, t, <><pointLight position={[173.2, 2.2, 30.4]} color="#ffd596" intensity={20} distance={14} decay={1.5} />
      {DOORZ(175, 30, {sign: 'HOME', signColor: '#ffffff', signBg: '#1a3a22', open: 1.3, behind: '#ffe0a0', behindGlow: 1})}
      <Dog3D t={t} pose="stand" pos={dogP} rotY={t < L(188) ? Math.PI / 2 : Math.PI / 2 + fly * 6} scale={1.1} />
      <Beast t={t} frame={c.gf} pos={[166, 0, 30.4]} rotY={Math.PI / 2} scale={4} pose="reach" mouth={0.8} light={2} /></>,
      {far: 40, near: 3, hands: t < L(188) ? <>{hand(r, HR, {to: [174.9, 0.5, 30.2], k: 1, curl: 0.5})}{hand(r, HL, {to: [174.9, 0.5, 30.7], k: 1, curl: 0.5, side: -1})}</> : null,
        ov: {flash: kf(t, [d - 0.9, d - 0.05], [0, 1])}});
  },

  wakeBed: (c) => {
    const {t} = c;
    const r = rig(t, [[0, -1.35, 0.78, 0.3], [c.dur, -1.35, 0.8, 0.3]], [[0, -1.35, 2.6, -0.4], [c.dur, -1.3, 2.4, -0.2]], {});
    r.pos = [r.pos[0], r.pos[1] + Math.sin(t * 7) * 0.02, r.pos[2]];
    return bed(c, r, {ov: {eyelid: kfe(t, [0.2, 1.4], [1, 0]), flash: kf(t, [0, 0.7], [1, 0])}});
  },
  clockCheck: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, -1.35, 0.9, 0.3], [L(194), -1.3, 1.1, 0.4], [c.dur, -1.3, 1.1, 0.4]], [[0, -1.35, 2.4, -0.2], [L(194), -1.75, 0.68, -0.85], [c.dur, -1.75, 0.68, -0.85]], {fk: [[0, 72], [L(194), 70], [c.dur, 46]]});
    return bed(c, r);
  },
  doorGone: (c) => {
    const {t} = c;
    const r = rig(t, [[0, -1.3, 1.15, 0.4], [c.dur, -1.2, 1.2, 0.4]], [[0, -1.75, 0.68, -0.85], [1.6, 0.2, 1.0, -2.5], [c.dur, 0.2, 1.0, -2.5]]);
    return bed(c, r, {doorA: kfe(t, [0.8, 3.4], [0.35, 0])});
  },
  noDog: (c) => {
    const {t} = c;
    const r = rig(t, [[0, -1.2, 1.2, 0.4], [c.dur, -1.1, 1.2, 0.6]], [[0, 0.2, 1.0, -2.5], [1.2, -0.55, 0.1, 1.1], [c.dur, -0.55, 0.1, 1.1]], {fov: 66});
    return bed(c, r, {ov: {vignette: 0.8}});
  },
  crying: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, -1.1, 1.2, 0.6], [c.dur, -1.1, 1.0, 0.6]], [[0, -0.55, 0.1, 1.1], [L(204), -0.6, 0.3, 1.0], [c.dur, -0.6, 0.0, 1.0]], {});
    r.pos = [r.pos[0], r.pos[1] + Math.sin(t * 5) * 0.012, r.pos[2]];
    return bed(c, r, {hands: t > L(204) ? <>{hand(r, [0.1, -0.08, -0.3], {curl: 0.9})}{hand(r, [-0.1, -0.08, -0.3], {curl: 0.9, side: -1})}</> : null, ov: {eyelid: kfe(t, [L(204), L(205)], [0, 0.55]), vignette: 0.85}});
  },
  daysPass: (c) => {
    const {t} = c;
    const r = rig(t, [[0, -1.2, 1.15, 0.5], [c.dur, -1.2, 1.15, 0.5]], [[0, 1.97, 1.5, -0.6], [c.dur, 1.97, 1.5, -0.6]]);
    const l = 0.5 + 0.5 * Math.sin(t * 3.5);
    return {...bed(c, r, {light: 0.4 + l * 1.6, ov: {vignette: 0.5, tint: undefined, eyelid: blink(t, [1.4, 3.3]) * 0.6}}), };
  },
  walkOut: (c) => {
    const {t} = c;
    const r = rig(t, [[0, 0, 1.62, 10], [c.dur, 0.5, 1.62, 6]], [[0, -4, 1.6, -5], [1.1, 5, 1.6, -8], [2.2, -6, 1.8, -12], [c.dur, 2, 1.5, -14]], {bob: 1, fov: 70});
    return {bg: '#9fd0f5', fog: ['#9fd0f5', 60, 160], ...r, world: <Street t={t} />, ov: {vignette: 0.35, grain: 0.05}};
  },
  dogDistance: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0, 1.62, 6], [L(212), 0, 1.62, 2], [c.dur, 0, 1.62, 2]], [[0, -4, 1.6, -5], [L(211), 0.5, 0.7, -18], [c.dur, 0.5, 0.7, -18]], {bob: 1, shake: t > L(215) ? 0.006 : 0, fk: [[0, 70], [L(213), 62], [L(216), 25], [c.dur, 25]]});
    return {bg: '#9fd0f5', fog: ['#9fd0f5', 60, 160], ...r, world: <><Street t={t} /><Dog3D t={t} pose="stand" pos={[0.5, 0, -18]} rotY={0} scale={1.3} /></>, ov: {vignette: 0.35, grain: 0.05}};
  },
  recognize: (c) => {
    const {t} = c; const L = c.L;
    const dz = t < L(219) ? -18 : kfe(t, [L(219), c.dur], [-18, -6]);
    const r = rig(t, [[0, 0, 1.62, 2], [L(220), 0, 1.62, 2], [c.dur, 0, 1.55, -4.5]], [[0, 0.5, 0.7, -18], [L(220), 0.5, 0.6, dz], [c.dur, 0, 0.6, dz]], {bob: 2, bs: kf(t, [L(220), L(220) + 0.6], [0, 1]), fk: [[0, 25], [L(219), 25], [c.dur, 62]]});
    return {bg: '#9fd0f5', fog: ['#9fd0f5', 60, 160], ...r, world: <><Street t={t} /><Dog3D t={t} pose={t < L(219) ? 'stand' : 'run'} ph={t * 14} pos={[0.5 * (1 - clamp((t - L(219)) / 2)), 0, dz]} rotY={t < L(219) ? Math.PI : Math.PI} scale={1.3} /></>, ov: {vignette: 0.35, grain: 0.05}};
  },
  hug: (c) => {
    const {t} = c; const L = c.L;
    const r = rig(t, [[0, 0, 1.55, -4.5], [1.3, 0, 0.62, -4.9], [c.dur, 0, 0.6, -4.9]], [[0, 0, 0.6, -5.9], [c.dur, 0, 0.62, -5.4]], {shake: 0.006});
    const sob = 0;
    return {bg: '#9fd0f5', fog: ['#9fd0f5', 60, 160], ...r,
      world: <><Street t={t} /><Dog3D t={t} pose="lick" pos={[0, 0, -5.9]} rotY={0} scale={1.3} /></>,
      hands: t > 1.2 ? <>{hand(r, HR, {to: [0.28, 0.5, -5.7], k: kfe(t, [1.2, 2.2], [0, 1]), curl: 0.8})}{hand(r, HL, {to: [-0.28, 0.5, -5.7], k: kfe(t, [1.2, 2.2], [0, 1]), curl: 0.8, side: -1})}</> : null,
      ov: {vignette: 0.35, grain: 0.05, eyelid: kfe(t, [L(223), L(223) + 1.2], [0, 0.9]) + sob}};
  },
  outro: (c) => {
    const {t} = c; const L = c.L; const a = t * 0.25;
    const r = rig(t, [[0, Math.sin(a) * 3.4, 1.1, Math.cos(a) * 3.4], [c.dur, Math.sin(a) * 3.4, 1.1, Math.cos(a) * 3.4]], [[0, 0, 0.5, 0], [c.dur, 0, 0.5, 0]], {fov: 50});
    const tL = L(228); const press = t > tL + 1.2; const pulse = 1 + 0.05 * Math.sin(t * 5);
    const ff = "Anton, Impact, sans-serif";
    return {bg: '#0b1020', fog: ['#0b1020', 6, 18], ...r,
      world: <><ambientLight intensity={1.1} color="#a9bce8" /><directionalLight position={[3, 5, 3]} intensity={1.6} color="#ffd9b0" />
        <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[6, 24]} /><meshStandardMaterial color="#1d2a4a" /></mesh>
        <Person3D t={t} pose="kneel" pos={[-0.35, 0, 0]} rotY={0.6} jacket="#2f3a4f" /><Dog3D t={t} pose="sit" pos={[0.4, 0, 0.2]} rotY={-0.6} scale={1.1} /></>,
      ov: {vignette: 0.5, grain: 0.06},
      text: (<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 110}}>
        <div style={{fontFamily: ff, fontSize: 190, color: '#fff', letterSpacing: 14, opacity: clamp(t / 1)}}>NEXORA</div>
        <div style={{display: 'flex', gap: 40, marginTop: 40}}>
          <div style={{transform: `scale(${press ? 1.1 : 1})`, opacity: clamp((t - tL + 0.5) / 0.6), background: '#fff', color: '#0b1020', fontFamily: ff, fontSize: 54, padding: '28px 40px', borderRadius: 22}}>LIKE</div>
          <div style={{transform: `scale(${pulse})`, opacity: clamp((t - tL - 1) / 0.6), background: '#e62117', color: '#fff', fontFamily: ff, fontSize: 54, padding: '28px 50px', borderRadius: 22}}>SUBSCRIBE</div>
        </div></div>)};
  },
};
void THREE;
