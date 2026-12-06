import React from 'react';
import {W, H, rnd, lerp, clamp} from './lib';
import {Fog, Vignette} from './fx';

const mod = (a: number, n: number) => ((a % n) + n) % n;
export const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))).toString(16).padStart(2, '0')).join('');
};

const Tiled: React.FC<{scroll: number; f: number; tile?: number; y?: number; children: React.ReactNode}> = ({scroll, f, tile = 2400, y = 0, children}) => {
  const off = -mod(scroll * f, tile);
  return (
    <g transform={`translate(0 ${y})`}>
      <g transform={`translate(${off} 0)`}>{children}</g>
      {off + tile < W + 300 && <g transform={`translate(${off + tile} 0)`}>{children}</g>}
    </g>
  );
};

const Pine: React.FC<{x: number; y: number; h: number; c: string; c2?: string; snow?: boolean}> = ({x, y, h, c, c2, snow = true}) => {
  const w = h * 0.42;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-h * 0.03} y={-h * 0.12} width={h * 0.06} height={h * 0.12} fill={c2 ?? c} />
      <path d={`M0 ${-h} L${w * 0.5} ${-h * 0.62} L${w * 0.28} ${-h * 0.62} L${w * 0.72} ${-h * 0.28} L${w * 0.4} ${-h * 0.28} L${w} ${-h * 0.1} L${-w} ${-h * 0.1} L${-w * 0.4} ${-h * 0.28} L${-w * 0.72} ${-h * 0.28} L${-w * 0.28} ${-h * 0.62} L${-w * 0.5} ${-h * 0.62}z`} fill={c} />
      {snow && <path d={`M0 ${-h} L${w * 0.2} ${-h * 0.82} L${-w * 0.2} ${-h * 0.82}z`} fill="#fff" opacity={0.55} />}
      {snow && <path d={`M${-w * 0.5} ${-h * 0.62} L${w * 0.5} ${-h * 0.62} L${w * 0.42} ${-h * 0.67} L${-w * 0.42} ${-h * 0.67}z`} fill="#fff" opacity={0.55} />}
    </g>
  );
};

const pines = (seed: string, n: number, tile: number, hMin: number, hMax: number) =>
  Array.from({length: n}).map((_, i) => ({x: (i + rnd(seed + 'x' + i) * 0.9) * (tile / n), h: hMin + rnd(seed + 'h' + i) * (hMax - hMin)}));

const PINES_FAR = pines('pf', 14, 2400, 200, 300);
const PINES_MID = pines('pm', 9, 2400, 330, 470);
const PINES_NEAR = pines('pn', 4, 2400, 640, 820);

export const SnowBG: React.FC<{scroll?: number; t?: number; dark?: number; whiteout?: number; children?: React.ReactNode; front?: React.ReactNode}> = ({scroll = 0, t = 0, dark = 0, whiteout = 0, children, front}) => {
  const top = mix('#4a6483', '#1d2a3d', dark), mid = mix('#b3c3d6', '#52667f', dark), gnd1 = mix('#e3ecf7', '#8fa3ba', dark), gnd2 = mix('#b9c9dc', '#5b6f87', dark);
  const m1 = mix('#8da3bd', '#3f536c', dark), p1 = mix('#7890ad', '#35485f', dark), p2 = mix('#566f8c', '#2a3b50', dark), p3 = mix('#2f4560', '#16212f', dark);
  return (
    <g>
      <defs>
        <linearGradient id="snsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="0.8" stopColor={mid} /></linearGradient>
        <linearGradient id="sngnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={gnd1} /><stop offset="1" stopColor={gnd2} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#snsky)" />
      <Tiled scroll={scroll} f={0.06}>
        <path d="M0 640 L180 470 L330 580 L520 400 L760 600 L980 450 L1200 590 L1480 430 L1720 580 L1960 480 L2200 600 L2400 640 L2400 700 L0 700z" fill={m1} />
      </Tiled>
      <Tiled scroll={scroll} f={0.18}>{PINES_FAR.map((p, i) => <Pine key={i} x={p.x} y={740} h={p.h} c={p1} />)}</Tiled>
      <rect x={0} y={735} width={W} height={H - 735} fill="url(#sngnd)" />
      <Tiled scroll={scroll} f={0.4}>{PINES_MID.map((p, i) => <Pine key={i} x={p.x} y={800} h={p.h} c={p2} />)}</Tiled>
      <rect x={0} y={790} width={W} height={H - 790} fill="url(#sngnd)" />
      <Fog t={t} color={mix('#e8f0fa', '#7d90a8', dark)} opacity={0.22} y={560} h={260} seed="sn" />
      <Tiled scroll={scroll} f={1.2}>{PINES_NEAR.slice(0, 2).map((p, i) => <Pine key={i} x={p.x + i * 900 + 300} y={1160} h={p.h} c={p3} snow />)}</Tiled>
      {children}
      {front}
      {whiteout > 0 && <rect width={W} height={H} fill="#eaf1fa" opacity={whiteout * 0.7} />}
    </g>
  );
};

const FOREST_FAR = pines('ff', 16, 2400, 280, 420);
const FOREST_MID = pines('fm', 10, 2400, 420, 600);
const TRUNKS = Array.from({length: 7}).map((_, i) => ({x: i * 360 + rnd('tk' + i) * 140, w: 46 + rnd('tw' + i) * 40}));

export const ForestBG: React.FC<{scroll?: number; t?: number; children?: React.ReactNode; front?: React.ReactNode; moon?: boolean}> = ({scroll = 0, t = 0, children, front, moon = true}) => (
  <g>
    <defs>
      <linearGradient id="fosky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#03060c" /><stop offset="1" stopColor="#14263a" /></linearGradient>
      <radialGradient id="fomoon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#dfe9ff" stopOpacity={0.55} /><stop offset="1" stopColor="#dfe9ff" stopOpacity={0} /></radialGradient>
      <linearGradient id="fogd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b141f" /><stop offset="1" stopColor="#04080d" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#fosky)" />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd('st' + i) * W} cy={rnd('sy' + i) * 420} r={1 + rnd('sr' + i) * 1.6} fill="#fff" opacity={0.3 + 0.5 * rnd('so' + i) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />)}
    {moon && <g><circle cx={1480} cy={190} r={230} fill="url(#fomoon)" /><circle cx={1480} cy={190} r={70} fill="#e8f0ff" /><circle cx={1460} cy={175} r={14} fill="#cfd9ee" /><circle cx={1500} cy={210} r={9} fill="#cfd9ee" /></g>}
    <Tiled scroll={scroll} f={0.1}>{FOREST_FAR.map((p, i) => <Pine key={i} x={p.x} y={760} h={p.h} c="#0d1a29" snow={false} />)}</Tiled>
    <Tiled scroll={scroll} f={0.3}>{FOREST_MID.map((p, i) => <Pine key={i} x={p.x} y={820} h={p.h} c="#08121d" snow={false} />)}</Tiled>
    <rect x={0} y={800} width={W} height={H - 800} fill="url(#fogd)" />
    <Fog t={t} color="#2c4a68" opacity={0.28} y={560} h={280} seed="fo" />
    {children}
    <Tiled scroll={scroll} f={0.9}>{TRUNKS.map((p, i) => <g key={i}><rect x={p.x} y={-40} width={p.w} height={1200} fill="#020407" /><rect x={p.x + p.w * 0.7} y={-40} width={p.w * 0.12} height={1200} fill="#0a1522" opacity={0.7} /></g>)}</Tiled>
    {front}
  </g>
);

type RoomTheme = 'old' | 'future' | 'empty';
export const Room: React.FC<{theme: RoomTheme; t?: number; children?: React.ReactNode; front?: React.ReactNode; dim?: number; skyKind?: 'night' | 'void' | 'day'; flicker?: number}> = ({theme, t = 0, children, front, dim = 0, skyKind = 'night', flicker = 0}) => {
  const P = {
    old: {wall1: '#5a5478', wall2: '#463f63', floor: '#3b2b2d', base: '#2c2023', stripe: '#00000014'},
    future: {wall1: '#eef6fa', wall2: '#d3e4ec', floor: '#b9c9d2', base: '#a2b4bd', stripe: '#ffffff40'},
    empty: {wall1: '#2c2e33', wall2: '#202226', floor: '#17171a', base: '#101012', stripe: '#00000030'},
  }[theme];
  const FL = 800;
  return (
    <g>
      <defs>
        <linearGradient id={'rw' + theme} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.wall1} /><stop offset="1" stopColor={P.wall2} /></linearGradient>
        <linearGradient id={'rf' + theme} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.floor} /><stop offset="1" stopColor={P.base} /></linearGradient>
        <linearGradient id="winsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1530" /><stop offset="1" stopColor="#2a3e66" /></linearGradient>
      </defs>
      <rect width={W} height={FL + 4} fill={`url(#rw${theme})`} />
      {theme === 'old' && Array.from({length: 40}).map((_, i) => <rect key={i} x={i * 50} y={0} width={20} height={FL} fill={P.stripe} />)}
      <rect y={FL} width={W} height={H - FL} fill={`url(#rf${theme})`} />
      <rect y={FL - 22} width={W} height={26} fill={P.base} />
      {theme === 'empty' && Array.from({length: 14}).map((_, i) => <line key={i} x1={i * 150 - 200} y1={H} x2={i * 70 + 300} y2={FL + 10} stroke="#000" strokeOpacity={0.5} strokeWidth={3} />)}
      {theme === 'old' && (
        <g>
          <rect x={1330} y={190} width={300} height={340} rx={8} fill="#2a2030" />
          <rect x={1346} y={206} width={268} height={308} fill={skyKind === 'day' ? '#9fd0f0' : 'url(#winsky)'} />
          {skyKind === 'night' && <><circle cx={1550} cy={290} r={26} fill="#e8f0ff" /><circle cx={1400} cy={260} r={2.4} fill="#fff" /><circle cx={1450} cy={330} r={2} fill="#fff" /></>}
          <rect x={1478} y={206} width={8} height={308} fill="#2a2030" /><rect x={1346} y={356} width={268} height={8} fill="#2a2030" />
          <path d="M1300 180 h70 v360 q-36 -60 -70 0z" fill="#7d4a5a" opacity={0.9} /><path d="M1660 180 h-70 v360 q36 -60 70 0z" fill="#7d4a5a" opacity={0.9} />
          <rect x={200} y={230} width={170} height={120} fill="#2a2030" /><rect x={212} y={242} width={146} height={96} fill="#6d7da3" /><path d="M212 338 l50 -50 l30 30 l30 -40 l36 60z" fill="#40507a" />
          <rect x={440} y={290} width={110} height={90} fill="#2a2030" /><rect x={450} y={300} width={90} height={70} fill="#8a6f87" />
          <ellipse cx={960} cy={FL + 120} rx={420} ry={60} fill="#7a3d4d" opacity={0.55} />
        </g>
      )}
      {theme === 'future' && (
        <g>
          <rect x={470} y={170} width={620} height={340} rx={14} fill="#10161d" />
          <rect x={484} y={184} width={592} height={312} rx={8} fill="#7b5cff" /><circle cx={720} cy={340} r={130} fill="#31d4ff" opacity={0.65} /><circle cx={900} cy={280} r={90} fill="#ff6fc1" opacity={0.55} />
          <path d="M484 496 q150 -120 300 -40 t292 -120 v160z" fill="#0d1a3a" opacity={0.45} />
          <rect x={1280} y={210} width={150} height={190} rx={10} fill="#fff" stroke="#bcd0da" strokeWidth={6} /><circle cx={1355} cy={305} r={52} fill="#31d4ff" opacity={0.7} />
          <rect x={1480} y={250} width={150} height={190} rx={10} fill="#fff" stroke="#bcd0da" strokeWidth={6} /><rect x={1510} y={290} width={90} height={110} fill="#ff9d6c" opacity={0.7} />
          <rect y={FL - 8} width={W} height={8} fill="#31d4ff" opacity={0.9} />
          <rect x={560} y={600} width={520} height={190} rx={40} fill="#ffffff" stroke="#b7c9d3" strokeWidth={5} /><rect x={560} y={570} width={520} height={110} rx={40} fill="#f6fbfe" stroke="#b7c9d3" strokeWidth={5} />
          <g transform={`translate(1700 ${FL})`}><rect x={-34} y={-100} width={68} height={100} rx={12} fill="#f5f9fb" stroke="#b7c9d3" strokeWidth={4} />{[-60, -30, 0, 30, 60].map((a, i) => <path key={i} d={`M0 -100 q${a} -80 ${a * 1.4} -${120 + i * 14}`} stroke="#3aa35c" strokeWidth={18} strokeLinecap="round" fill="none" />)}</g>
        </g>
      )}
      {theme === 'empty' && (
        <g>
          <rect x={1160} y={170} width={330} height={400} fill="#0a0a0a" stroke="#4a4c52" strokeWidth={16} />
          <rect x={1160} y={170} width={330} height={400} fill="#000" />
          <line x1={1325} y1={170} x2={1325} y2={570} stroke="#4a4c52" strokeWidth={10} /><line x1={1160} y1={370} x2={1490} y2={370} stroke="#4a4c52" strokeWidth={10} />
          <path d="M1170 570 h310 l60 230 h-430z" fill="#cfd8ff" opacity={0.05} />
        </g>
      )}
      {children}
      {dim > 0 && <rect width={W} height={H} fill="#050816" opacity={dim} />}
      {flicker > 0 && <rect width={W} height={H} fill="#000" opacity={flicker} />}
      {front}
    </g>
  );
};

export const VoidBG: React.FC<{t?: number}> = ({t = 0}) => (
  <g>
    <rect width={W} height={H} fill="#000" />
    {Array.from({length: 26}).map((_, i) => <circle key={i} cx={rnd('vx' + i) * W} cy={rnd('vy' + i) * H} r={1 + rnd('vr' + i) * 1.4} fill="#fff" opacity={0.06 + 0.06 * Math.sin(t * 0.8 + i)} />)}
  </g>
);

const TREES_PARK = Array.from({length: 7}).map((_, i) => ({x: 120 + i * 330 + rnd('pt' + i) * 80, h: 330 + rnd('ph' + i) * 140}));
export const ParkBG: React.FC<{red?: number; t?: number; children?: React.ReactNode}> = ({red = 0, t = 0, children}) => {
  const sky1 = mix('#8ec9f3', '#2a0204', red), sky2 = mix('#ffeccc', '#d8341d', red), grass = mix('#7dbb5c', '#5a1d17', red), grass2 = mix('#5f9d45', '#3c100d', red), tree = mix('#3f8a3f', '#2c0b0a', red), trunk = mix('#6b4a2c', '#1c0807', red), path = mix('#e6d6b0', '#8a3a26', red);
  return (
    <g>
      <defs>
        <linearGradient id="pksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky1} /><stop offset="1" stopColor={sky2} /></linearGradient>
        <linearGradient id="pkgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={grass} /><stop offset="1" stopColor={grass2} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#pksky)" />
      <circle cx={1500} cy={260} r={red > 0.3 ? 170 : 90} fill={mix('#fff6c9', '#ff7a2a', red)} opacity={0.9} />
      {red < 0.5 && [0, 1, 2].map((i) => <ellipse key={i} cx={300 + i * 620 + Math.sin(t * 0.2 + i) * 40} cy={190 + i * 40} rx={130} ry={34} fill="#fff" opacity={0.75 * (1 - red)} />)}
      <path d="M0 640 q300 -120 620 -30 t640 -20 t660 20 v300 h-1920z" fill={mix('#6fae52', '#4a1612', red)} />
      {TREES_PARK.map((p, i) => <g key={i}><rect x={p.x - 16} y={700 - p.h * 0.5} width={32} height={p.h * 0.5} fill={trunk} /><circle cx={p.x} cy={700 - p.h * 0.55} r={p.h * 0.38} fill={tree} /><circle cx={p.x - p.h * 0.22} cy={700 - p.h * 0.42} r={p.h * 0.26} fill={tree} /><circle cx={p.x + p.h * 0.24} cy={700 - p.h * 0.44} r={p.h * 0.27} fill={tree} /></g>)}
      <rect y={700} width={W} height={H - 700} fill="url(#pkgr)" />
      <path d="M520 1080 L900 760 L1020 760 L1300 1080z" fill={path} opacity={0.9} />
      {children}
    </g>
  );
};

export const StreetBG: React.FC<{t?: number; scroll?: number; children?: React.ReactNode}> = ({t = 0, scroll = 0, children}) => (
  <g>
    <defs>
      <linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8ac8f2" /><stop offset="1" stopColor="#fff1d0" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#stsky)" />
    <circle cx={1560} cy={210} r={95} fill="#fff7c8" /><circle cx={1560} cy={210} r={170} fill="#fff7c8" opacity={0.25} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={260 + i * 700 + Math.sin(t * 0.15 + i) * 50} cy={170 + i * 50} rx={150} ry={36} fill="#fff" opacity={0.8} />)}
    <Tiled scroll={scroll} f={0.3}>
      {Array.from({length: 8}).map((_, i) => { const x = i * 300 + 20; const h = 280 + rnd('bh' + i) * 140; const c = ['#e2a79a', '#a9c9e0', '#e9d7a0', '#b7d3a8'][i % 4];
        return <g key={i}><rect x={x} y={760 - h} width={250} height={h} fill={c} /><path d={`M${x - 14} ${760 - h} L${x + 125} ${760 - h - 90} L${x + 264} ${760 - h}z`} fill="#8c4f48" />
          {[0, 1].map((r) => [0, 1].map((cc) => <rect key={r + '' + cc} x={x + 40 + cc * 110} y={760 - h + 50 + r * 100} width={60} height={64} fill="#6e8fb0" stroke="#fff" strokeWidth={5} />))}</g>; })}
    </Tiled>
    <rect y={760} width={W} height={40} fill="#9ad07a" />
    <rect y={800} width={W} height={110} fill="#cfcfd6" />
    <rect y={900} width={W} height={H - 900} fill="#6f7279" />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 220 + 40} y={985} width={120} height={12} fill="#f4f1d6" />)}
    <rect y={896} width={W} height={10} fill="#a9a9b2" />
    {children}
  </g>
);
