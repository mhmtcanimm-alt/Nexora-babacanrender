import React from 'react';

export type PoseName =
  | 'stand' | 'walk' | 'run' | 'sit' | 'cry' | 'kneel' | 'hug' | 'reach' | 'scared' | 'pet' | 'fall' | 'lie' | 'slump' | 'bang' | 'wave';

type Limbs = {
  legF: number; kneeF: number; legB: number; kneeB: number;
  armF: number; elbowF: number; armB: number; elbowB: number;
  lean: number; bodyY: number; headTilt: number;
};

const d2r = Math.PI / 180;

export const poseLimbs = (pose: PoseName, ph: number, t: number): Limbs => {
  const sw = Math.sin(ph);
  const br = Math.sin(t * 2.2) * 1.5;
  const base: Limbs = {legF: 0, kneeF: 0, legB: 0, kneeB: 0, armF: 4, elbowF: 6, armB: -4, elbowB: 6, lean: 0, bodyY: br * 0.4, headTilt: 0};
  switch (pose) {
    case 'walk':
      return {...base, legF: 30 * sw, kneeF: 24 * Math.max(0, -sw), legB: -30 * sw, kneeB: 24 * Math.max(0, sw),
        armF: -34 * sw, elbowF: 18, armB: 34 * sw, elbowB: 18, lean: 3, bodyY: -Math.abs(Math.cos(ph)) * 5};
    case 'run':
      return {...base, legF: 58 * sw, kneeF: 80 * Math.max(0, -sw), legB: -58 * sw, kneeB: 80 * Math.max(0, sw),
        armF: -62 * sw, elbowF: 85, armB: 62 * sw, elbowB: 85, lean: 16, bodyY: -Math.abs(Math.cos(ph)) * 14, headTilt: -6};
    case 'sit':
      return {...base, legF: 90, kneeF: 90, legB: 86, kneeB: 92, armF: 24, elbowF: 70, armB: 18, elbowB: 70, bodyY: 0};
    case 'cry':
      return {...base, legF: 90, kneeF: 90, legB: 86, kneeB: 92, armF: 150 + Math.sin(t * 9) * 3, elbowF: 150, armB: 140, elbowB: 150,
        lean: 14 + Math.sin(t * 8) * 1.8, headTilt: 16, bodyY: Math.sin(t * 8) * 1.5};
    case 'kneel':
      return {...base, legF: 8, kneeF: 90, legB: 0, kneeB: 90, armF: 30, elbowF: 40, armB: 10, elbowB: 40, bodyY: 58};
    case 'hug':
      return {...base, legF: 8, kneeF: 90, legB: 0, kneeB: 90, armF: 78, elbowF: 40, armB: 70, elbowB: 52, lean: 18, headTilt: 12, bodyY: 58};
    case 'pet':
      return {...base, legF: 8, kneeF: 90, legB: 0, kneeB: 90, armF: 62 + Math.sin(t * 7) * 8, elbowF: 18, armB: 12, elbowB: 40, lean: 12, bodyY: 58};
    case 'reach':
      return {...base, legF: 14, kneeF: 6, legB: -16, kneeB: 6, armF: 105, elbowF: 6, armB: 20, elbowB: 20, lean: 8};
    case 'bang':
      return {...base, legF: 10, kneeF: 8, legB: -10, kneeB: 8, armF: 80 + Math.sin(t * 16) * 24, elbowF: 40, armB: 70 - Math.sin(t * 16) * 24, elbowB: 40, lean: 10};
    case 'scared':
      return {...base, legF: 8, kneeF: 18, legB: -8, kneeB: 24, armF: 70, elbowF: 100, armB: 50, elbowB: 110, lean: -8, headTilt: -4};
    case 'fall':
      return {...base, legF: -20, kneeF: 20, legB: -35, kneeB: 10, armF: 120, elbowF: 6, armB: 110, elbowB: 6, lean: 20};
    case 'lie':
      return {...base, armF: 10, elbowF: 8, armB: -8, bodyY: br * 0.3};
    case 'slump':
      return {...base, legF: 6, kneeF: 8, legB: -4, kneeB: 8, armF: 2, elbowF: 6, armB: -2, elbowB: 6, lean: 12, headTilt: 14};
    case 'wave':
      return {...base, armF: 150 + Math.sin(t * 8) * 18, elbowF: 40, armB: 6, elbowB: 6};
    default:
      return base;
  }
};

export type PersonProps = {
  x: number; y: number; s?: number; flip?: boolean; pose?: PoseName; ph?: number; t?: number;
  mouth?: 'none' | 'o' | 'sad' | 'smile' | 'shout'; look?: number; rot?: number; opacity?: number;
  hoodie?: string; pants?: string; hair?: string; headScale?: number; elder?: boolean; limbs?: Partial<Limbs>;
  eyesClosed?: boolean; tilt?: number;
};

const SKIN = '#f2c9a0';
const Limb: React.FC<{a1: number; a2: number; l1: number; l2: number; w1: number; w2: number; c1: string; c2: string; end?: React.ReactNode; kind: 'leg' | 'arm'}> =
  ({a1, a2, l1, l2, w1, w2, c1, c2, end, kind}) => {
    // forward angle positive = forward (+x). leg knee bends backward, elbow bends forward.
    const r1 = -a1;
    const r2 = kind === 'leg' ? a2 : -a2;
    return (
      <g transform={`rotate(${r1})`}>
        <line x1={0} y1={0} x2={0} y2={l1} stroke={c1} strokeWidth={w1} strokeLinecap="round" />
        <g transform={`translate(0 ${l1}) rotate(${r2})`}>
          <line x1={0} y1={0} x2={0} y2={l2} stroke={c2} strokeWidth={w2} strokeLinecap="round" />
          {end ? <g transform={`translate(0 ${l2})`}>{end}</g> : null}
        </g>
      </g>
    );
  };

export const Person: React.FC<PersonProps> = ({
  x, y, s = 1.3, flip = false, pose = 'stand', ph = 0, t = 0, mouth = 'none', look = 0.6, rot = 0, opacity = 1,
  hoodie = '#f08a3c', pants = '#2f3a54', hair = '#3a2a22', headScale = 1, elder = false, limbs, eyesClosed = false, tilt = 0,
}) => {
  const L = {...poseLimbs(pose, ph, t), ...limbs};
  const hipY = -116 + L.bodyY;
  const shade = '#00000026';
  const head = (
    <g transform={`translate(2 -258) rotate(${L.headTilt + tilt}) scale(${headScale})`}>
      <circle cx={-3} cy={-3} r={37} fill={hair} />
      <circle cx={3} cy={2} r={32} fill={SKIN} />
      <ellipse cx={4} cy={-25} rx={31} ry={13} fill={hair} />
      {elder && <path d="M-6 -4 q-6 14 0 26" stroke="#9a9a9a" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {elder && <path d="M12 22 q12 8 20 -2 q-8 14 -20 8z" fill="#5a4a40" opacity={0.7} />}
      <circle cx={-6} cy={4} r={6} fill="#e3b58c" />
      {eyesClosed ? (
        <path d="M8 0 q7 5 14 0" stroke="#2a1b16" strokeWidth={3} fill="none" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx={15} cy={-1} rx={7.5} ry={8.5} fill="#fff" />
          <circle cx={15 + look * 3} cy={-1} r={3.8} fill="#1f1713" />
        </>
      )}
      <path d={mouth === 'shout' || mouth === 'o' ? '' : 'M0 0'} />
      {mouth === 'o' && <ellipse cx={20} cy={18} rx={5} ry={6.5} fill="#5b1d1d" />}
      {mouth === 'shout' && <ellipse cx={20} cy={19} rx={8} ry={10} fill="#5b1d1d" />}
      {mouth === 'sad' && <path d="M12 21 q8 -7 16 0" stroke="#5b1d1d" strokeWidth={3} fill="none" strokeLinecap="round" />}
      {mouth === 'smile' && <path d="M12 17 q8 9 17 0" stroke="#5b1d1d" strokeWidth={3} fill="none" strokeLinecap="round" />}
      {mouth === 'none' && <path d="M13 19 h12" stroke="#5b1d1d" strokeWidth={3} fill="none" strokeLinecap="round" />}
      <path d={mouth === 'sad' || mouth === 'shout' ? 'M8 -14 l14 -3' : 'M8 -15 l14 1'} stroke="#2a1b16" strokeWidth={3.4} strokeLinecap="round" />
    </g>
  );
  const sleeve = hoodie;
  const hand = <circle r={11} fill={SKIN} />;
  const shoe = <ellipse cx={9} cy={4} rx={19} ry={9} fill="#1b1f2a" />;
  const back = (
    <>
      <g transform={`translate(0 ${hipY})`} opacity={0.82}>
        <Limb a1={L.legB} a2={L.kneeB} l1={58} l2={58} w1={26} w2={24} c1={pants} c2={pants} end={shoe} kind="leg" />
      </g>
      <g transform={`translate(0 ${hipY - 90 + 0})`} opacity={0.85}>
        <Limb a1={L.armB} a2={L.elbowB} l1={52} l2={50} w1={21} w2={19} c1={sleeve} c2={sleeve} end={hand} kind="arm" />
      </g>
    </>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot}) `} opacity={opacity}>
      <ellipse cx={0} cy={2} rx={62} ry={10} fill="#00000030" />
      {back}
      <g transform={`rotate(${-L.lean} 0 ${hipY})`}>
        <rect x={-31} y={hipY - 106} width={62} height={112} rx={24} fill={hoodie} />
        <rect x={-31} y={hipY - 106} width={62} height={112} rx={24} fill={shade} opacity={0.0} />
        <path d={`M-18 ${hipY - 100} q18 24 36 0`} fill={SKIN} />
        <path d={`M-30 ${hipY - 100} q30 -14 60 0 q-6 -12 -30 -12 q-24 0 -30 12z`} fill={hoodie} />
        <rect x={-14} y={hipY - 34} width={28} height={20} rx={8} fill="#00000018" />
        {head}
        <g transform={`translate(0 ${hipY - 90})`}>
          <Limb a1={L.armF} a2={L.elbowF} l1={52} l2={50} w1={22} w2={20} c1={sleeve} c2={sleeve} end={hand} kind="arm" />
        </g>
      </g>
      <g transform={`translate(0 ${hipY})`}>
        <Limb a1={L.legF} a2={L.kneeF} l1={58} l2={58} w1={27} w2={25} c1={pants} c2={pants} end={shoe} kind="leg" />
      </g>
    </g>
  );
};

export const YOU = {hoodie: '#f08a3c', pants: '#2f3a54', hair: '#3a2a22'};
export const OLDER = {hoodie: '#6f7f95', pants: '#2c3138', hair: '#3a2a22', elder: true};
export const KID = {hoodie: '#ffd23f', pants: '#3d6fb6', hair: '#6b3f26', headScale: 1.28};
