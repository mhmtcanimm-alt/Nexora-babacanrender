import {interpolate, random} from 'remotion';

export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 2);
/** keyframe interpolation (clamped): kf(t,[0,1,2],[0,100,50]) */
export const kf = (x: number, xs: number[], ys: number[]) =>
  interpolate(x, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
/** eased keyframes */
export const kfe = (x: number, xs: number[], ys: number[]) =>
  interpolate(x, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
export const rnd = (seed: string | number) => random(seed);
export const noise1 = (t: number, seed = 0) =>
  Math.sin(t * 1.7 + seed) * 0.5 + Math.sin(t * 2.9 + seed * 1.7) * 0.3 + Math.sin(t * 5.3 + seed * 0.7) * 0.2;
/** 0..1 window: 1 between a and b, ramps of length r */
export const win = (t: number, a: number, b: number, r = 0.3) => clamp((t - a) / r) * clamp((b - t) / r);

/** Her sahne fonksiyonunun aldığı bağlam. t: sahne içi saniye, cue(): bir satırın sahne içi başlangıç saniyesi. */
export type Ctx = {
  t: number;
  dur: number;
  u: number;
  frame: number;
  cue: (text: string, nth?: number) => number;
  lineEnd: (text: string, nth?: number) => number;
};
