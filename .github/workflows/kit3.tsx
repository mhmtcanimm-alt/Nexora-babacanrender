import React from 'react';
import {Ctx, kfe, kf, clamp, noise1} from '../lib';
import {camSpace, headBob, V3} from './rig';
import {HandPOV} from './hands';
import {SnowWorld, SnowFall} from './worlds3d';
import {Creature3D, CreaturePose} from './Creature3D';

export type SCtx = Ctx & {L: (i: number) => number; g: number; gf: number};
export type Ov = {eyelid?: number; flash?: number; flashColor?: string; tint?: string; vignette?: number; grain?: number};
export type PF = {bg: string; fog?: [string, number, number]; pos: V3; look: V3; fov?: number; roll?: number; world: React.ReactNode; hands?: React.ReactNode; ov?: Ov; text?: React.ReactNode};

export const kk = (t: number, k: number[][], j: number) => kfe(t, k.map((r) => r[0]), k.map((r) => r[j]));
export const P3 = (t: number, k: number[][]): V3 => [kk(t, k, 1), kk(t, k, 2), kk(t, k, 3)];

export type RigOpt = {bob?: 0 | 1 | 2; bs?: number; fov?: number; fk?: number[][]; shake?: number; roll?: number};
/** Birinci şahıs kamera: konum anahtarları [t,x,y,z], bakış anahtarları [t,x,y,z]. */
export const rig = (t: number, pk: number[][], lk: number[][], o: RigOpt = {}) => {
  const p = P3(t, pk), p2 = P3(t + 0.05, pk), p1 = P3(t - 0.05, pk);
  const sp = Math.hypot(p2[0] - p1[0], p2[2] - p1[2]) / 0.1;
  const run = o.bob === 2;
  const bs = o.bs ?? clamp(sp / (run ? 5 : 1.4));
  const bob: V3 = o.bob ? headBob(t, bs, run) : [0, 0, 0];
  const sh = o.shake ?? 0;
  const s = (k: number) => noise1(t * 13 + k, k) * sh;
  const pos: V3 = [p[0] + bob[0] + s(1) * 0.5, p[1] + bob[1] + Math.sin(t * 1.4) * 0.004 + s(2), p[2] + s(3) * 0.5];
  const fov = o.fk ? kf(t, o.fk.map((r) => r[0]), o.fk.map((r) => r[1])) : o.fov ?? 72;
  return {pos, look: P3(t, lk), fov, roll: (o.roll ?? 0) + bob[0] * 0.6 + s(4) * 0.15};
};
type R = {pos: V3; look: V3; roll?: number};

/** Birinci şahıs el. local: kameraya göre konum; to: dünya hedefi, k: hedefe yaklaşma 0..1. */
export const hand = (r: R, local: V3, o: {to?: V3; k?: number; curl?: number; side?: 1 | -1; sc?: number; op?: number} = {}) => {
  const rest = camSpace(r.pos, r.look, local, r.roll ?? 0);
  const p = o.to ? (rest.p.map((v, i) => v + (o.to![i] - v) * (o.k ?? 1)) as V3) : rest.p;
  return <HandPOV p={p} q={rest.q} curl={o.curl ?? 0.3} side={o.side ?? 1} scale={o.sc ?? 1.5} o={o.op ?? 1} />;
};
export const HR: V3 = [0.2, -0.24, -0.5];
export const HL: V3 = [-0.2, -0.24, -0.5];

export const blink = (t: number, times: number[]) => times.reduce((m, b) => (t > b && t < b + 0.22 ? Math.max(m, Math.sin(((t - b) / 0.22) * Math.PI)) : m), 0);

/** Kar fırtınası: bg + sis + kar + zemin; world ek nesneleri taşır. */
export const SNOWBG = '#7e8da3';
export const snow = (r: ReturnType<typeof rig>, t: number, world: React.ReactNode, o: {far?: number; near?: number; wind?: number; n?: number; light?: number; bg?: string; hands?: React.ReactNode; ov?: Ov} = {}): PF => ({
  bg: o.bg ?? SNOWBG, fog: [o.bg ?? SNOWBG, o.near ?? 1.2, o.far ?? 24], ...r,
  world: (<><SnowWorld t={t} light={o.light ?? 0.9} cam={r.pos} /><SnowFall t={t} center={r.pos} n={o.n ?? 1200} wind={o.wind ?? 9} size={0.085} />{world}</>),
  hands: o.hands, ov: {vignette: 0.6, grain: 0.14, tint: '#bccbe6', ...o.ov},
});

/** Canavara soğuk ışık + canavar. */
export const Beast: React.FC<{t: number; frame: number; pos: V3; rotY?: number; scale?: number; pose?: CreaturePose; crouch?: number; ph?: number; mouth?: number; light?: number}> =
  ({t, frame, pos, rotY = Math.PI, scale = 1, pose = 'stand', crouch = 0, ph = 0, mouth, light = 1}) => (
    <>
      <pointLight position={[pos[0], 3.4 * scale, pos[2] - Math.cos(rotY) * 4 * scale * -1]} color="#d6ecff" intensity={26 * light * Math.min(scale, 3)} distance={16 * scale} decay={1.5} />
      <Creature3D t={t} frame={frame} pose={pose} crouch={crouch} ph={ph} pos={pos} rotY={rotY} scale={scale} mouth={mouth} />
    </>
  );
