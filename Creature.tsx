import React from 'react';
import {rnd} from '../lib';

export type CreaturePose = 'stand' | 'run' | 'scream' | 'throw' | 'rise' | 'reach';
export type CreatureProps = {
  x: number; y: number; s?: number; flip?: boolean; pose?: CreaturePose; ph?: number; t?: number; mouth?: number; opacity?: number;
  /** 0..1 throw progress when pose=throw: 0 = ball in hand overhead, 1 = released */
  throwP?: number; crouch?: number; rot?: number;
};

const FUR = '#eef3fa'; const FUR2 = '#d3dfee'; const OUT = '#7f93ae';

const tufts = (() => {
  // deterministic fur spikes around the body ellipse
  const pts: string[] = [];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r1 = 1.0; const r2 = 1.0 + 0.14 + rnd('tuft' + i) * 0.1;
    const aa = a + 0.12;
    const cx = 128; const cy = 150;
    const p = (r: number, ang: number) => `${(Math.cos(ang) * cx * r).toFixed(1)},${(Math.sin(ang) * cy * r).toFixed(1)}`;
    pts.push(`M${p(r1, a)} L${p(r2, aa)} L${p(r1, a + 0.24)}z`);
  }
  return pts.join(' ');
})();

const Arm: React.FC<{a1: number; a2: number; flipHand?: boolean}> = ({a1, a2}) => (
  <g transform={`rotate(${-a1})`}>
    <line x1={0} y1={0} x2={0} y2={170} stroke={OUT} strokeWidth={64} strokeLinecap="round" />
    <line x1={0} y1={0} x2={0} y2={170} stroke={FUR} strokeWidth={54} strokeLinecap="round" />
    <g transform={`translate(0 170) rotate(${-a2})`}>
      <line x1={0} y1={0} x2={0} y2={180} stroke={OUT} strokeWidth={58} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={180} stroke={FUR2} strokeWidth={48} strokeLinecap="round" />
      <ellipse cx={0} cy={196} rx={34} ry={44} fill={FUR} stroke={OUT} strokeWidth={5} />
    </g>
  </g>
);

export const Creature: React.FC<CreatureProps> = ({x, y, s = 1, flip = false, pose = 'stand', ph = 0, t = 0, mouth = 0, opacity = 1, throwP = 0, crouch = 0, rot = 0}) => {
  const sw = Math.sin(ph);
  let legF = 0, legB = 0, kneeF = 0, kneeB = 0, armF = 8, armB = -4, elF = 12, elB = 10, lean = 0, bodyY = Math.sin(t * 2) * 3 + crouch;
  if (pose === 'run') {
    legF = 40 * sw; legB = -40 * sw; kneeF = 50 * Math.max(0, -sw); kneeB = 50 * Math.max(0, sw);
    armF = -48 * sw; armB = 48 * sw; elF = 30; elB = 30; lean = 14; bodyY = -Math.abs(Math.cos(ph)) * 16;
  }
  if (pose === 'scream') { armF = 70 + Math.sin(t * 20) * 6; armB = 60 - Math.sin(t * 20) * 6; elF = 40; elB = 40; lean = -10; }
  if (pose === 'reach') { armF = 100; armB = 90; elF = 10; elB = 10; lean = 14; }
  if (pose === 'throw') {
    // wind-up (arm back & up) -> release forward
    const p = throwP;
    armF = p < 0.55 ? 160 - p * 40 : 138 - (p - 0.55) / 0.45 * 220;
    elF = 20; armB = 30; lean = p < 0.55 ? -12 : 18; legF = 8; legB = -8;
  }
  const mo = pose === 'scream' ? 1 : mouth;
  const hipY = -112 + bodyY;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})`} opacity={opacity}>
      <ellipse cx={0} cy={4} rx={190} ry={22} fill="#0000002e" />
      {/* back arm */}
      <g transform={`translate(-16 ${hipY - 190})`} opacity={0.9}><Arm a1={armB} a2={elB} /></g>
      {/* legs */}
      <g transform={`translate(-34 ${hipY})`}>
        <g transform={`rotate(${-legB})`}>
          <line x1={0} y1={0} x2={0} y2={58} stroke={OUT} strokeWidth={70} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={58} stroke={FUR2} strokeWidth={60} strokeLinecap="round" />
          <g transform={`translate(0 58) rotate(${kneeB})`}><line x1={0} y1={0} x2={0} y2={46} stroke={FUR2} strokeWidth={56} strokeLinecap="round" /><ellipse cx={14} cy={52} rx={44} ry={16} fill={FUR} stroke={OUT} strokeWidth={4} /></g>
        </g>
      </g>
      <g transform={`rotate(${-lean} 0 ${hipY})`}>
        {/* body */}
        <g transform={`translate(0 ${hipY - 116})`}>
          <g transform="translate(0 0)">
            <path d={tufts} fill={FUR} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
            <ellipse cx={0} cy={0} rx={128} ry={150} fill={FUR} stroke={OUT} strokeWidth={5} />
            <ellipse cx={-30} cy={30} rx={80} ry={108} fill={FUR2} opacity={0.55} />
          </g>
        </g>
        {/* head: tall, oddly shaped */}
        <g transform={`translate(58 ${hipY - 330}) rotate(${-8 + (pose === 'scream' ? -14 : 0)})`}>
          <path d="M-48 70 C-70 -10 -52 -110 -6 -128 C46 -144 78 -80 70 -6 C66 40 40 74 -48 70z" fill={FUR} stroke={OUT} strokeWidth={5} />
          <path d="M-30 -118 q10 -26 28 -10 q14 -22 30 -2" fill="none" stroke={OUT} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={22} cy={-14} rx={44} ry={56} fill="#2a3547" opacity={0.92} />
          <ellipse cx={14} cy={-26} rx={7} ry={11} fill="#cfe6ff" opacity={0.9} />
          <ellipse cx={38} cy={-24} rx={6} ry={10} fill="#cfe6ff" opacity={0.8} />
          <ellipse cx={26} cy={22} rx={20 + mo * 8} ry={4 + mo * 34} fill="#0d121b" />
          {mo > 0.3 && <path d="M8 18 l5 12 l5 -12 M30 18 l5 12 l5 -12" stroke="#eef3fa" strokeWidth={4} fill="none" />}
        </g>
        {/* front arm */}
        <g transform={`translate(16 ${hipY - 196})`}>
          <Arm a1={armF} a2={elF} />
          {pose === 'throw' && throwP < 0.6 && (
            <g transform={`rotate(${-armF}) translate(0 190) rotate(${armF})`}>
              <circle cx={0} cy={0} r={72} fill="#fff" stroke={OUT} strokeWidth={5} />
              <circle cx={-20} cy={-20} r={20} fill="#e3ecf8" />
            </g>
          )}
        </g>
      </g>
      <g transform={`translate(34 ${hipY})`}>
        <g transform={`rotate(${-legF})`}>
          <line x1={0} y1={0} x2={0} y2={58} stroke={OUT} strokeWidth={74} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={58} stroke={FUR} strokeWidth={64} strokeLinecap="round" />
          <g transform={`translate(0 58) rotate(${kneeF})`}><line x1={0} y1={0} x2={0} y2={46} stroke={FUR} strokeWidth={60} strokeLinecap="round" /><ellipse cx={14} cy={52} rx={48} ry={17} fill={FUR} stroke={OUT} strokeWidth={4} /></g>
        </g>
      </g>
    </g>
  );
};
