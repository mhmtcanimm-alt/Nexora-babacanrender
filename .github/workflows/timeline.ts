import raw from './timeline.json';

export type Line = {text: string; start: number; end: number; shout: boolean; wordStarts: number[]};
export type Timeline = {fps: number; total: number; voice: {src: string; from: number; dur: number}[]; lines: Line[]};
export const TL = raw as Timeline;
export const TOTAL_FRAMES = Math.ceil(TL.total * TL.fps);

export type Anchor = string | [string, number];
export const lineAt = (a: Anchor): Line => {
  const [text, nth] = typeof a === 'string' ? [a, 0] : a;
  const m = TL.lines.filter((l) => l.text === text);
  const l = m[nth];
  if (!l) throw new Error(`Satır bulunamadı: "${text}" (#${nth})`);
  return l;
};
