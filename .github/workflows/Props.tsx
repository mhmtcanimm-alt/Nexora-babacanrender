import React from 'react';
import {rnd} from '../lib';

export const Bed: React.FC<{x: number; y: number; children?: React.ReactNode; blanket?: boolean; blanketFrom?: number}> = ({x, y, children, blanket = true, blanketFrom = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-300} y={-300} width={34} height={300} rx={8} fill="#5a3a2a" />
    <rect x={-300} y={-120} width={600} height={60} rx={8} fill="#5a3a2a" />
    <rect x={-280} y={-60} width={20} height={60} fill="#4a2f22" /><rect x={266} y={-60} width={20} height={60} fill="#4a2f22" />
    <rect x={-270} y={-190} width={570} height={76} rx={14} fill="#e8e0d4" />
    <ellipse cx={-190} cy={-200} rx={80} ry={30} fill="#f6f1ea" stroke="#d6cdbf" strokeWidth={3} />
    {children}
    {blanket && (
      <g>
        <path d={`M${-100 + blanketFrom} -196 q60 -22 150 -8 t170 6 q40 6 40 30 v70 h-360z`} fill="#3f6fb0" />
        <path d={`M${-100 + blanketFrom} -196 q60 -22 150 -8 t170 6 q40 6 40 30 v14 h-360z`} fill="#5a8bd0" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-60 + i * 90 + blanketFrom * 0.4} -178 q14 20 0 50`} stroke="#2f548a" strokeWidth={4} fill="none" opacity={0.6} />)}
      </g>
    )}
  </g>
);

export const Clock: React.FC<{x: number; y: number; time?: string; glow?: number; s?: number}> = ({x, y, time = '03:17', glow = 1, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={-20} width={160} height={190} rx={10} fill="#4a3427" />
    <rect x={-70} y={64} width={140} height={4} fill="#00000040" /><circle cx={0} cy={110} r={7} fill="#2c1e16" />
    <rect x={-72} y={-92} width={144} height={74} rx={10} fill="#12090a" stroke="#2c2c2c" strokeWidth={4} />
    <rect x={-72} y={-92} width={144} height={74} rx={10} fill="#ff2a2a" opacity={0.08 * glow} />
    <text x={0} y={-36} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={54} fill="#ff3b30" opacity={0.65 + 0.35 * glow} letterSpacing={3}>{time}</text>
  </g>
);

export const Calendar: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <rect x={-130} y={-110} width={260} height={300} fill="#ffd9a0" opacity={0.12 * glow} />}
    <rect x={-100} y={-90} width={200} height={250} fill="#e9e1c9" stroke="#8c7f5c" strokeWidth={4} />
    <rect x={-100} y={-90} width={200} height={90} fill="#a32a2a" />
    <text x={0} y={-18} textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={74} fill="#fff4dc" letterSpacing={2}>1971</text>
    {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => <rect key={r + '_' + c} x={-88 + c * 25.5} y={14 + r * 28} width={20} height={20} fill="#00000014" />))}
    <circle cx={0} cy={-98} r={7} fill="#444" />
  </g>
);

export const Bench: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 420}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={4} rx={w / 2 + 20} ry={12} fill="#00000030" />
    <rect x={-w / 2 + 20} y={-90} width={16} height={92} fill="#33281f" /><rect x={w / 2 - 36} y={-90} width={16} height={92} fill="#33281f" />
    <rect x={-w / 2} y={-96} width={w} height={22} rx={5} fill="#8a5a34" /><rect x={-w / 2} y={-72} width={w} height={14} fill="#6f4627" />
    <rect x={-w / 2} y={-190} width={w} height={20} rx={5} fill="#8a5a34" /><rect x={-w / 2} y={-158} width={w} height={20} rx={5} fill="#8a5a34" />
    <rect x={-w / 2 + 14} y={-190} width={14} height={100} fill="#33281f" /><rect x={w / 2 - 28} y={-190} width={14} height={100} fill="#33281f" />
  </g>
);

export const Snowball: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 70, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#fff" stroke="#8fa3bd" strokeWidth={5} />
    <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.3} fill="#e3ecf8" />
    <circle cx={r * 0.35} cy={r * 0.2} r={r * 0.16} fill="#dbe6f4" />
  </g>
);

/** Ayak/pati izleri. from..to arası, belirli aralıkta; fade: 0..1 (kar örter). */
export const Prints: React.FC<{from: number; to: number; y: number; every?: number; paw?: boolean; fade?: number; seed?: string}> = ({from, to, y, every = 60, paw = false, fade = 0, seed = 'pr'}) => {
  const n = Math.max(0, Math.floor(Math.abs(to - from) / every));
  const dir = Math.sign(to - from) || 1;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x = from + dir * i * every; const a = Math.max(0, 1 - fade - (i % 3) * 0.05);
        return paw ? (
          <g key={i} transform={`translate(${x} ${y + (i % 2 ? 8 : -8)})`} opacity={a}>
            <ellipse cx={0} cy={0} rx={9} ry={7} fill="#6e86a3" /><circle cx={-8} cy={-9} r={3.2} fill="#6e86a3" /><circle cx={0} cy={-12} r={3.2} fill="#6e86a3" /><circle cx={8} cy={-9} r={3.2} fill="#6e86a3" />
          </g>
        ) : (
          <ellipse key={i} cx={x} cy={y + (i % 2 ? 12 : -4)} rx={20} ry={7} fill="#7d93ad" opacity={a * (0.7 + rnd(seed + i) * 0.2)} />
        );
      })}
    </g>
  );
};

export const Shade: React.FC<{x: number; y: number; s?: number; t?: number; opacity?: number}> = ({x, y, s = 1, t = 0, opacity = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <path d={`M-40 0 C-60 -140 -46 -260 -20 -340 C-6 -380 22 -380 34 -340 C60 -250 62 -140 44 0 q-20 ${14 + Math.sin(t * 6) * 6} -40 0z`} fill="#02040a" />
    <path d="M-30 -230 L-120 -140 L-100 -130 L-24 -190z M34 -230 L124 -150 L106 -138 L28 -190z" fill="#02040a" />
    <ellipse cx={-10} cy={-334} rx={7} ry={4} fill="#ff4d3a" /><ellipse cx={20} cy={-334} rx={7} ry={4} fill="#ff4d3a" />
    <ellipse cx={5} cy={-334} rx={46} ry={18} fill="#ff4d3a" opacity={0.14} />
  </g>
);

export const Wolf: React.FC<{x: number; y: number; s?: number; howl?: number}> = ({x, y, s = 1, howl = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M-70 0 C-80 -50 -50 -80 0 -84 C40 -86 70 -70 ${60 + howl * 6} -${96 + howl * 30} L${80 + howl * 14} -${130 + howl * 38} L${96 + howl * 16} -${118 + howl * 36} L${86 + howl * 6} -${86 + howl * 14} C86 -60 74 -30 56 0 L36 0 L30 -30 L-30 -30 L-40 0z`} fill="#03060b" />
    <path d="M-70 -30 q-40 20 -60 70 q40 -20 62 -36z" fill="#03060b" />
  </g>
);
