import React from 'react';
import {rnd} from '../lib';

export type DoorState = 'normal' | 'frozen' | 'cardboard' | 'glow' | 'weird';
export type DoorProps = {
  x: number; y: number; w?: number; h?: number; open?: number; state?: DoorState; sign?: string; signColor?: string;
  knob?: number; behind?: 'warm' | 'dark' | 'void' | 'forest' | 'snow' | 'park' | 'white' | 'cool'; opacity?: number; rot?: number; glow?: number; shake?: number; color?: string; frameColor?: string; flip?: boolean;
};

export const Door: React.FC<DoorProps> = ({
  x, y, w = 190, h = 320, open = 0, state = 'normal', sign, signColor = '#e8e1c8', knob = 0, behind = 'dark', opacity = 1, rot = 0, glow = 0, shake = 0,
  color, frameColor = '#3b2616', flip = false,
}) => {
  const leaf = state === 'cardboard' ? '#c9a06b' : state === 'frozen' ? '#8ea6bd' : state === 'weird' ? '#4a4f5c' : color ?? '#74492b';
  const ang = Math.min(open, 1) * 72 * Math.PI / 180;
  const sx = Math.cos(ang);
  const bg: Record<string, [string, string]> = {
    warm: ['#ffe2a8', '#e58f3a'], dark: ['#0a0c12', '#050608'], void: ['#000', '#000'], forest: ['#0a1722', '#030609'],
    snow: ['#e6eef8', '#9fb3cb'], park: ['#9fd0f0', '#7ab86a'], white: ['#ffffff', '#f2f4ff'], cool: ['#bfe3ff', '#4d7fb5'],
  };
  const [b1, b2] = bg[behind];
  const id = `dg${Math.round(x)}${Math.round(y)}${behind}`;
  const shx = shake ? Math.sin(shake * 53) * 4 : 0;
  return (
    <g transform={`translate(${x + shx} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`} opacity={opacity}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={b1} /><stop offset="1" stopColor={b2} /></linearGradient>
      </defs>
      {glow > 0 && <ellipse cx={0} cy={-h / 2} rx={w * 1.5} ry={h * 0.8} fill="#ffe9a8" opacity={0.28 * glow} />}
      {glow > 0 && <ellipse cx={0} cy={-h / 2} rx={w * 0.95} ry={h * 0.62} fill="#fff3c4" opacity={0.3 * glow} />}
      {sign && (
        <g transform={`translate(0 ${-h - 70})`}>
          <rect x={-w * 0.95} y={-34} width={w * 1.9} height={68} rx={8} fill="#1a1a1a" stroke="#8b8b8b" strokeWidth={4} />
          <text x={0} y={16} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={sign.length > 8 ? 42 : 52} fill={signColor} letterSpacing={3}>{sign}</text>
        </g>
      )}
      <rect x={-w / 2 - 16} y={-h - 16} width={w + 32} height={h + 16} rx={6} fill={frameColor} />
      <rect x={-w / 2} y={-h} width={w} height={h} fill={`url(#${id})`} />
      {/* door leaf, hinged on the left edge */}
      <g transform={`translate(${-w / 2} 0) scale(${sx} 1)`}>
        <rect x={0} y={-h} width={w} height={h} fill={leaf} stroke="#00000055" strokeWidth={3} />
        {state !== 'cardboard' && <>
          <rect x={w * 0.12} y={-h + 28} width={w * 0.76} height={h * 0.38} rx={4} fill="#00000022" stroke="#00000033" strokeWidth={3} />
          <rect x={w * 0.12} y={-h * 0.5} width={w * 0.76} height={h * 0.42} rx={4} fill="#00000022" stroke="#00000033" strokeWidth={3} />
        </>}
        {state === 'cardboard' && <g opacity={0.55}>
          {Array.from({length: 14}).map((_, i) => <line key={i} x1={0} y1={-h + i * (h / 14) + 8} x2={w} y2={-h + i * (h / 14) + 8} stroke="#8d6a3d" strokeWidth={3} />)}
          <rect x={w * 0.35} y={-h * 0.7} width={w * 0.3} height={52} fill="#e8dcc3" opacity={0.85} />
        </g>}
        {state === 'frozen' && <g>
          <rect x={0} y={-h} width={w} height={h} fill="#cfe9ff" opacity={0.42} />
          {Array.from({length: 11}).map((_, i) => <path key={i} d={`M${(i + 0.5) * (w / 11)} ${-h} l${(rnd('ic' + i) - 0.5) * 8} ${40 + rnd('icl' + i) * 70}`} stroke="#eaf6ff" strokeWidth={9} strokeLinecap="round" />)}
          {Array.from({length: 8}).map((_, i) => <path key={'f' + i} d={`M${rnd('fx' + i) * w} ${-h * 0.9 + rnd('fy' + i) * h * 0.8} l12 -9 m-12 9 l-12 -9 m12 9 v16`} stroke="#fff" strokeWidth={3} opacity={0.8} />)}
        </g>}
        {state === 'weird' && <ellipse cx={w * 0.5} cy={-h * 0.5} rx={w * 0.25} ry={h * 0.3} fill="#9aa2b8" opacity={0.15} />}
        <g transform={`translate(${w - 28} ${-h * 0.46}) rotate(${knob})`}>
          <circle r={13} fill={state === 'frozen' ? '#dff1ff' : '#d8b24a'} stroke="#00000066" strokeWidth={2} />
          <rect x={-22} y={-4} width={22} height={8} rx={4} fill={state === 'frozen' ? '#dff1ff' : '#d8b24a'} />
        </g>
      </g>
    </g>
  );
};
