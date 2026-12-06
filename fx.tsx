import React from 'react';
import {W, H, rnd, noise1, clamp} from './lib';

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Kar taneleri: deterministik (seed + zaman). wind: px/sn yatay hız çarpanı (negatif = sola). */
export const Snow: React.FC<{t: number; n?: number; wind?: number; speed?: number; size?: number; seed?: string; opacity?: number; depthMin?: number; depthMax?: number}> =
  ({t, n = 120, wind = 1, speed = 1, size = 1, seed = 's', opacity = 0.9, depthMin = 0, depthMax = 1}) => {
    const items = [];
    for (let i = 0; i < n; i++) {
      const dep = depthMin + rnd(seed + 'd' + i) * (depthMax - depthMin);
      const x0 = rnd(seed + 'x' + i) * (W + 200); const y0 = rnd(seed + 'y' + i) * H;
      const vx = wind * (60 + dep * 380) ; const vy = speed * (70 + dep * 260);
      const x = mod(x0 + vx * t + Math.sin(t * 1.4 + i) * 18 * (1 - dep * 0.5), W + 200) - 100;
      const y = mod(y0 + vy * t, H + 40) - 20;
      const r = (1.4 + dep * 4.8) * size;
      items.push(<circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={opacity * (0.45 + dep * 0.55)} />);
    }
    return <g>{items}</g>;
  };

export const Vignette: React.FC<{strength?: number; color?: string}> = ({strength = 0.55, color = '#000'}) => (
  <g pointerEvents="none">
    <defs>
      <radialGradient id="vgn" cx="50%" cy="50%" r="75%">
        <stop offset="0.55" stopColor={color} stopOpacity={0} />
        <stop offset="1" stopColor={color} stopOpacity={strength} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#vgn)" />
  </g>
);

export const Flash: React.FC<{a: number; color?: string}> = ({a, color = '#fff'}) =>
  a > 0.001 ? <rect width={W} height={H} fill={color} opacity={clamp(a)} /> : null;

/** Sis bantları */
export const Fog: React.FC<{t: number; color?: string; opacity?: number; y?: number; h?: number; seed?: string}> =
  ({t, color = '#cfd9e8', opacity = 0.25, y = 640, h = 300, seed = 'fog'}) => (
    <g>
      <defs>
        <linearGradient id={'fg' + seed} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0} />
          <stop offset="0.5" stopColor={color} stopOpacity={opacity} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-300 + mod(t * (20 + i * 14) + i * 500, 600) - 300} y={y + i * h * 0.25} width={W + 1200} height={h} fill={`url(#fg${seed})`} />
      ))}
    </g>
  );

/** Kamera: yakınlaşma + kaydırma + sarsıntı. u: 0..1 sahne ilerlemesi. */
export const Cam: React.FC<{u: number; t: number; z0?: number; z1?: number; px0?: number; px1?: number; py0?: number; py1?: number; shake?: number; ox?: number; oy?: number; roll?: number; children: React.ReactNode}> =
  ({u, t, z0 = 1, z1 = 1.06, px0 = 0, px1 = 0, py0 = 0, py1 = 0, shake = 0, ox = W / 2, oy = H / 2, roll = 0, children}) => {
    const z = z0 + (z1 - z0) * u;
    const px = px0 + (px1 - px0) * u + noise1(t * 9, 1) * shake;
    const py = py0 + (py1 - py0) * u + noise1(t * 11, 5) * shake;
    const r = roll + noise1(t * 7, 3) * shake * 0.05;
    return (
      <g transform={`translate(${ox + px} ${oy + py}) rotate(${r}) scale(${z}) translate(${-ox} ${-oy})`}>{children}</g>
    );
  };

export const Eyes: React.FC<{x: number; y: number; s?: number; blink?: number; color?: string}> = ({x, y, s = 1, blink = 1, color = '#ffe14d'}) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${Math.max(0.05, blink) * s})`}>
    <ellipse cx={-14} cy={0} rx={7} ry={5} fill={color} /><ellipse cx={14} cy={0} rx={7} ry={5} fill={color} />
    <ellipse cx={-14} cy={0} rx={30} ry={22} fill={color} opacity={0.12} /><ellipse cx={14} cy={0} rx={30} ry={22} fill={color} opacity={0.12} />
  </g>
);
