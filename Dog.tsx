import React from 'react';

export type DogPose = 'stand' | 'walk' | 'run' | 'sit' | 'lie' | 'leap' | 'bark';
export type DogProps = {
  x: number; y: number; s?: number; flip?: boolean; pose?: DogPose; ph?: number; t?: number; rot?: number; opacity?: number; happy?: boolean;
};

const CREAM = '#ead7ad'; const LIGHT = '#f6ead0'; const BROWN = '#8a5a34'; const DARK = '#2b1d16';

const Leg: React.FC<{a1: number; a2: number}> = ({a1, a2}) => (
  <g transform={`rotate(${-a1})`}>
    <line x1={0} y1={0} x2={0} y2={34} stroke={CREAM} strokeWidth={16} strokeLinecap="round" />
    <g transform={`translate(0 34) rotate(${a2})`}>
      <line x1={0} y1={0} x2={0} y2={34} stroke={CREAM} strokeWidth={14} strokeLinecap="round" />
      <ellipse cx={5} cy={36} rx={13} ry={7} fill={LIGHT} />
    </g>
  </g>
);

export const Dog: React.FC<DogProps> = ({x, y, s = 1.2, flip = false, pose = 'stand', ph = 0, t = 0, rot = 0, opacity = 1, happy = false}) => {
  const sw = Math.sin(ph);
  const g = pose === 'run' || pose === 'leap' ? 1 : 0;
  let fA = 0, fB = 0, bA = 0, bB = 0, f2A = 0, b2A = 0, bodyY = 0, bodyRot = 0, headRot = 0;
  if (pose === 'walk') { fA = 26 * sw; b2A = 26 * sw; f2A = -26 * sw; bA = -26 * sw; fB = 14 * Math.max(0, -sw); bB = 14 * Math.max(0, sw); bodyY = -Math.abs(Math.cos(ph)) * 3; }
  if (pose === 'run') { fA = 52 * sw; f2A = 46 * Math.sin(ph + 0.4); bA = -48 * sw; b2A = -44 * Math.sin(ph + 0.4); fB = 30 * Math.max(0, -sw); bB = 36 * Math.max(0, sw); bodyY = -Math.abs(Math.cos(ph)) * 10; bodyRot = -3 * sw; }
  if (pose === 'leap') { fA = 70; f2A = 55; bA = -60; b2A = -48; bodyRot = -8; }
  if (pose === 'bark') { headRot = -10 - Math.max(0, Math.sin(t * 14)) * 8; bodyRot = -2; }
  const sit = pose === 'sit';
  const lie = pose === 'lie';
  const tailWag = Math.sin(t * (happy ? 20 : 11)) * (happy ? 34 : 18) + (pose === 'run' ? -20 : 0);
  const earFlap = pose === 'run' ? 22 + 14 * Math.sin(ph * 1.0) : 8 + Math.sin(t * 3) * 3;
  const hY = lie ? 30 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})`} opacity={opacity}>
      <ellipse cx={0} cy={2} rx={92} ry={9} fill="#00000030" />
      <g transform={`translate(0 ${bodyY + hY}) rotate(${sit ? -34 : bodyRot} ${sit ? -60 : 0} ${sit ? -30 : -70})`}>
        {/* tail */}
        <g transform={`translate(-72 -96) rotate(${tailWag})`}>
          <path d="M0 0 q-34 -6 -44 -42 q-2 -10 6 -6 q22 14 46 36z" fill={BROWN} />
        </g>
        {/* back legs */}
        {!sit && !lie && <g transform="translate(-50 -66)"><Leg a1={bA} a2={bB} /></g>}
        {!sit && !lie && <g transform="translate(-34 -66)"><Leg a1={b2A} a2={bB} /></g>}
        {!sit && !lie && <g transform="translate(46 -66)"><Leg a1={f2A} a2={fB} /></g>}
        {sit && <g><ellipse cx={-52} cy={-30} rx={36} ry={30} fill={CREAM} /><ellipse cx={-26} cy={-8} rx={22} ry={8} fill={LIGHT} /></g>}
        {lie && <g><ellipse cx={-30} cy={-14} rx={52} ry={16} fill={CREAM} /><ellipse cx={46} cy={-10} rx={32} ry={10} fill={LIGHT} /></g>}
        <ellipse cx={0} cy={-78} rx={80} ry={40} fill={CREAM} />
        <ellipse cx={4} cy={-60} rx={62} ry={20} fill={LIGHT} />
        <ellipse cx={-14} cy={-100} rx={46} ry={20} fill={BROWN} transform="rotate(-8 -14 -100)" />
        {!sit && !lie && <g transform="translate(58 -66)"><Leg a1={fA} a2={fB} /></g>}
        {(sit || lie) && <g transform={`translate(${sit ? 56 : 54} ${sit ? -52 : -18})`}><line x1={0} y1={0} x2={sit ? 0 : 26} y2={sit ? 52 : 4} stroke={CREAM} strokeWidth={16} strokeLinecap="round" /><ellipse cx={sit ? 4 : 30} cy={sit ? 52 : 6} rx={13} ry={7} fill={LIGHT} /></g>}
        {/* collar */}
        <g transform="translate(66 -100) rotate(-18)"><rect x={-7} y={-26} width={14} height={50} rx={6} fill="#d62f2f" /><circle cx={4} cy={26} r={7} fill="#f6c93a" /></g>
        {/* head */}
        <g transform={`translate(88 ${lie ? -64 : -118}) rotate(${headRot})`}>
          <circle r={34} fill={CREAM} />
          <ellipse cx={30} cy={10} rx={26} ry={17} fill={LIGHT} />
          <path d={`M24 ${pose === 'bark' ? 20 : 15} q12 ${pose === 'bark' ? 16 : 6} 30 ${pose === 'bark' ? 6 : 0}`} stroke={DARK} strokeWidth={3} fill={pose === 'bark' ? '#5b1d1d' : 'none'} strokeLinecap="round" />
          <circle cx={52} cy={2} r={8} fill={DARK} />
          <circle cx={12} cy={-8} r={6} fill={DARK} /><circle cx={14} cy={-10} r={2} fill="#fff" />
          <g transform={`translate(-6 -22) rotate(${earFlap})`}><path d="M0 0 q-26 8 -24 44 q2 12 18 4 q14 -16 12 -44z" fill={BROWN} /></g>
          <path d="M-14 -22 q-4 -14 8 -16" stroke={BROWN} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.0} />
        </g>
      </g>
    </g>
  );
};
