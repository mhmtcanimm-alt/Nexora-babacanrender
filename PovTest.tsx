import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {lineAt} from '../timeline';
import {Subtitles} from '../Subtitles';
import {kfe, kf, clamp, noise1} from '../lib';
import {CameraRig, PovCanvas, Overlay, camSpace, headBob, V3} from './rig';
import {Bedroom3D, FutureHouse3D, SnowWorld, SnowFall} from './worlds3d';
import {Creature3D} from './Creature3D';
import {HandPOV} from './hands';
import {PovAudio} from './audio';

const FPS = 30;
export const POV_TEST_FRAMES = 15 * FPS;

const T_FUTURE = lineAt('On the other side…').start; // 12.7 s: sahne 4 başlar
const T_DOOR = lineAt('There’s a door in your house that you’ve never seen before.').start;
const T_OPEN = T_FUTURE - 1.4;

/** Sahne 1-3: yatak odası (yataktan uyan → kapı belirir → yürü → kolu çevir). */
const posAt = (t: number): V3 => [
  kfe(t, [0, 1.6, 3.2, 5.2, 7.5, 9.5, 11.0, 12.4], [-1.35, -1.35, -1.35, -1.0, -0.4, 0.0, 0.15, 0.2]),
  kfe(t, [0, 1.6, 3.2, 5.2, 7.5, 9.5, 11.0, 12.4], [0.78, 0.8, 1.2, 1.2, 1.62, 1.62, 1.62, 1.62]),
  kfe(t, [0, 1.6, 3.2, 5.2, 7.5, 9.5, 11.0, 12.4], [0.3, 0.3, 0.45, 0.5, 0.4, -0.5, -1.0, -1.25]),
];
const lookAt = (t: number): V3 => [
  kfe(t, [0, 1.6, 2.4, 3.4, 4.4, 6.0, 9.5, 11.0, 12.4], [-1.35, -1.2, -1.75, -1.75, 0.2, 0.2, 0.2, 0.45, 0.45]),
  kfe(t, [0, 1.6, 2.4, 3.4, 4.4, 6.0, 9.5, 11.0, 12.4], [2.6, 1.5, 0.7, 0.7, 1.1, 1.2, 1.25, 1.05, 1.05]),
  kfe(t, [0, 1.6, 2.4, 3.4, 4.4, 6.0, 9.5, 11.0, 12.4], [-0.4, -1.0, -0.85, -0.85, -2.45, -2.45, -2.45, -2.4, -2.4]),
];

/** Sahne 1-3 parçaları (global zaman t): kamera + dünya + eller. MainPov da kullanır. */
export const bedroomIntro = (t: number, frame: number) => {
  const p0 = posAt(t);
  const spd = Math.hypot(...posAt(t + 0.04).map((v, i) => v - posAt(t - 0.04)[i]) as V3) / 0.08;
  const walk = clamp(spd / 0.9) * (t > 5.4 ? 1 : 0);
  const bob = headBob(t, walk);
  const breathe = Math.sin(t * 1.4) * 0.006;
  const pos: V3 = [p0[0] + bob[0], p0[1] + bob[1] + breathe, p0[2]];
  const look = lookAt(t);
  const roll = noise1(t * 0.8, 2) * 0.012 + bob[0] * 0.5;
  const doorA = kfe(t, [T_DOOR + 0.8, T_DOOR + 2.2], [0, 1]);
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  const open = kfe(t, [T_OPEN, T_FUTURE - 0.1], [0, 1.35]);
  const knob = kfe(t, [T_OPEN - 0.3, T_OPEN + 0.15], [0, -0.7]);
  const r = kfe(t, [T_OPEN - 1.2, T_OPEN - 0.3], [0, 1]);
  const handle: V3 = [0.6, 0.97, -2.33];
  const rest = camSpace(pos, look, [0.17, -0.2, -0.5], roll);
  const hx = rest.p.map((v, i) => v + (handle[i] - v) * r) as V3;
  const curl = kfe(t, [T_OPEN - 0.8, T_OPEN - 0.2], [0.15, 0.85]);
  return {
    pos, look, roll, fov: 70 - doorA * 3,
    world: <Bedroom3D t={t} frame={frame} doorA={doorA} doorGlow={doorA * pulse * (1 - open / 1.35)} doorOpen={open} knobTurn={knob} />,
    hands: t > T_OPEN - 1.3 ? <HandPOV p={hx} q={rest.q} curl={curl} side={1} scale={1.5} /> : null,
  };
};

const BedroomScene: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const b = bedroomIntro(t, frame);
  return (
    <PovCanvas bg="#05070f" fog={['#05070f', 4, 14]}>
      <CameraRig pos={b.pos} look={b.look} fov={b.fov} roll={b.roll} />
      {b.world}{b.hands}
    </PovCanvas>
  );
};

/** Sahne 4: gelecekteki ev. */
const FutureScene: React.FC<{t: number}> = ({t}) => {
  const s = t - T_FUTURE;
  const pos: V3 = [kfe(s, [0, 2.4], [2.55, 1.2]), 1.62, kfe(s, [0, 2.4], [1.4, 0.9])];
  const bob = headBob(s, kf(s, [0, 0.4, 2.2, 2.4], [0.2, 1, 1, 0.5]));
  const look: V3 = [kfe(s, [0, 1.4, 2.4], [0.0, -0.6, -1.8]), 1.3, kfe(s, [0, 2.4], [-0.8, -0.6])];
  return (
    <PovCanvas bg="#e9e4dc" fog={['#e9e4dc', 8, 20]}>
      <CameraRig pos={[pos[0] + bob[0], pos[1] + bob[1], pos[2]]} look={look} fov={72} roll={bob[0] * 0.6} />
      <FutureHouse3D t={s} />
    </PovCanvas>
  );
};

export const PovTest: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const inFuture = t >= T_FUTURE;
  const eyelid = kfe(t, [0.2, 1.5], [1, 0]) + (t > 6.4 && t < 6.62 ? Math.sin((t - 6.4) / 0.22 * Math.PI) * 0.9 : 0);
  const flash = t < T_FUTURE ? kf(t, [T_FUTURE - 0.9, T_FUTURE - 0.05], [0, 1]) : kf(t, [T_FUTURE, T_FUTURE + 0.6], [1, 0]);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {inFuture ? <FutureScene t={t} /> : <BedroomScene t={t} frame={frame} />}
      <Overlay frame={frame} vignette={inFuture ? 0.35 : 0.7} grain={inFuture ? 0.06 : 0.13} eyelid={Math.min(1, Math.max(0, eyelid))} flash={flash} tint={inFuture ? undefined : '#c9d4ff'} />
      <Subtitles />
      <PovAudio untilSec={15} />
    </AbsoluteFill>
  );
};

/** Canavar testi: kar fırtınasında POV, SCP kar canavarı yaklaşır, kalkar, çığlık atar, koşar. */
export const CREATURE_TEST_FRAMES = 8 * FPS;
export const CreatureTest: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const rise = kfe(t, [1.6, 3.0], [1, 0]);
  const pose = t < 3.0 ? 'rise' : t < 5.0 ? 'scream' : 'run';
  const z = t < 3.0 ? -17 : t < 5.0 ? kfe(t, [3.0, 5.0], [-17, -11]) : kfe(t, [5.0, 7.6], [-11, -4.2]);
  const x = t < 5 ? 1.5 : kfe(t, [5, 7.6], [1.5, 0.15]);
  const shake = t > 3 ? 0.012 + (t > 5 ? 0.03 : 0) : 0.004;
  const pos: V3 = [noise1(t * 9, 1) * shake, 1.65 + noise1(t * 11, 4) * shake, 0];
  const look: V3 = [kfe(t, [0, 2, 5], [-1.0, -0.4, 0.2]), kfe(t, [0, 5, 7.6], [1.6, 2.4, 3.2]), -10];
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <PovCanvas bg="#161f2c" fog={['#161f2c', 2, 27]}>
        <CameraRig pos={pos} look={look} fov={t > 5 ? 78 : 68} />
        <SnowWorld t={t} light={0.42} />
        <SnowFall t={t} center={pos} />
        <pointLight position={[x, 3.2, z + 3.5]} color="#d6ecff" intensity={28} distance={14} decay={1.5} />
        <pointLight position={[x + 2, 1.4, z - 1.5]} color="#7fa6ff" intensity={10} distance={9} decay={1.6} />
        <Creature3D t={t} frame={frame} pose={pose as any} crouch={rise} ph={t * 9} pos={[x, 0, z]} rotY={0} scale={1} />
      </PovCanvas>
      <Overlay frame={frame} vignette={0.75} grain={0.16} tint="#9fb4d6" flash={t > 4.95 && t < 5.1 ? 0.4 : 0} flashColor="#ffffff" />
    </AbsoluteFill>
  );
};
