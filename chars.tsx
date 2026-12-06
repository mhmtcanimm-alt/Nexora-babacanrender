import React from 'react';
import {Bone, V3} from './rig';

const Mat: React.FC<{c: string; o?: number; r?: number}> = ({c, o = 1, r = 0.9}) => <meshStandardMaterial color={c} flatShading roughness={r} transparent={o < 1} opacity={o} />;
const add = (a: V3, d: V3, l: number): V3 => { const n = Math.hypot(...d) || 1; return [a[0] + (d[0] / n) * l, a[1] + (d[1] / n) * l, a[2] + (d[2] / n) * l]; };

/** Düşük poligon köpek (+z'ye bakar). */
export type DogPose = 'stand' | 'walk' | 'run' | 'sit' | 'lick';
export const Dog3D: React.FC<{t: number; pose?: DogPose; ph?: number; pos?: V3; rotY?: number; scale?: number; o?: number; headY?: number}> =
  ({t, pose = 'stand', ph = 0, pos = [0, 0, 0], rotY = 0, scale = 1, o = 1, headY = 0}) => {
    const F = '#d9a24c', F2 = '#f0c880', D = '#2a1a10';
    const sw = pose === 'run' ? 0.3 : pose === 'walk' ? 0.13 : 0;
    const sit = pose === 'sit';
    const wag = Math.sin(t * (pose === 'stand' ? 3 : 11)) * (pose === 'lick' || sit ? 0.5 : 0.25);
    const bodyY = (pose === 'run' ? Math.abs(Math.sin(ph)) * 0.06 : 0) + (sit ? -0.12 : 0);
    const leg = (x: number, z: number, p: number, front: boolean): V3[] => {
      const s = Math.sin(ph + p) * sw;
      if (sit && !front) return [[x, 0.3 + bodyY, z], [x * 1.3, 0.03, z + 0.18]];
      return [[x, 0.36 + bodyY, z], [x, 0.02 + Math.max(0, Math.cos(ph + p)) * sw * 0.4, z + s]];
    };
    const legs: V3[][] = [leg(-0.1, 0.24, 0, true), leg(0.1, 0.24, Math.PI, true), leg(-0.1, -0.24, Math.PI, false), leg(0.1, -0.24, 0, false)];
    const lickJ = pose === 'lick' ? Math.sin(t * 16) * 0.04 : 0;
    return (
      <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
        <group rotation={[sit ? -0.5 : 0, 0, 0]} position={[0, sit ? 0.05 : 0, sit ? -0.1 : 0]}>
          <mesh position={[0, 0.44 + bodyY, 0]} scale={[0.17, 0.18, 0.4]}><sphereGeometry args={[1, 8, 6]} /><Mat c={F} o={o} /></mesh>
          <mesh position={[0, 0.47 + bodyY, 0.22]} scale={[0.19, 0.2, 0.2]}><sphereGeometry args={[1, 8, 6]} /><Mat c={F2} o={o} /></mesh>
        </group>
        {legs.map(([a, b], i) => <Bone key={i} a={a} b={b} r={0.045} r2={0.03} color={i < 2 ? F2 : F} seg={5} o={o} />)}
        <Bone a={[0, 0.52 + bodyY, 0.3]} b={[0, 0.66 + headY, 0.45]} r={0.07} r2={0.06} color={F} seg={6} o={o} />
        <group position={[lickJ, 0.7 + bodyY + headY, 0.5]} rotation={[pose === 'lick' ? -0.3 + Math.sin(t * 16) * 0.12 : 0, Math.sin(t * 0.9) * 0.15 * (pose === 'stand' ? 1 : 0), 0]}>
          <mesh scale={[0.13, 0.12, 0.13]}><sphereGeometry args={[1, 8, 6]} /><Mat c={F} o={o} /></mesh>
          <mesh position={[0, -0.03, 0.13]} scale={[0.07, 0.06, 0.09]}><boxGeometry args={[1, 1, 1]} /><Mat c={F2} o={o} /></mesh>
          <mesh position={[0, -0.0, 0.215]} scale={[0.035, 0.03, 0.03]}><sphereGeometry args={[1, 6, 4]} /><Mat c={D} o={o} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.055, 0.04, 0.1]} scale={[0.018, 0.018, 0.018]}><sphereGeometry args={[1, 6, 4]} /><meshBasicMaterial color="#0a0604" transparent opacity={o} /></mesh>)}
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.1, 0.07, -0.01]} rotation={[0.2, 0, s * 0.8]} scale={[0.04, 0.1, 0.08]}><boxGeometry args={[1, 1, 1]} /><Mat c="#a9742f" o={o} /></mesh>)}
          {pose === 'lick' && <mesh position={[0, -0.075, 0.16]} scale={[0.03, 0.01, 0.07]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#e86b7a" /></mesh>}
        </group>
        <Bone a={[0, 0.52 + bodyY, -0.34]} b={[wag * 0.3, 0.74 + bodyY, -0.5]} r={0.035} r2={0.02} color={F} seg={5} o={o} />
      </group>
    );
  };

/** Basit insan (+z'ye bakar). pose: sit (bankta), stand, kneel */
export const Person3D: React.FC<{t?: number; pose?: 'sit' | 'stand' | 'kneel'; pos?: V3; rotY?: number; scale?: number; o?: number; jacket?: string; hair?: string; skin?: string; beard?: boolean}> =
  ({t = 0, pose = 'stand', pos = [0, 0, 0], rotY = 0, scale = 1, o = 1, jacket = '#2f3a4f', hair = '#2a1d14', skin = '#d9a98c', beard = false}) => {
    const sit = pose === 'sit', kneel = pose === 'kneel';
    const hipY = sit ? 0.5 : kneel ? 0.45 : 0.95;
    const hip: V3 = [0, hipY, 0];
    const sh: V3 = [0, hipY + 0.58, kneel ? 0.1 : 0];
    const sway = Math.sin(t * 1.1) * 0.02;
    const headP: V3 = [0, sh[1] + 0.27, sh[2] + 0.02];
    const knee: V3 = sit ? [0.0, hipY + 0.02, 0.42] : kneel ? [0, 0.04, 0.36] : [0, 0.5, 0.05];
    return (
      <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
        <mesh position={[0, (hip[1] + sh[1]) / 2, sh[2] / 2]} rotation={[kneel ? 0.2 : 0, 0, sway]} scale={[0.26, 0.34, 0.14]}><boxGeometry args={[1, 1, 1]} /><Mat c={jacket} o={o} /></mesh>
        <mesh position={[0, hip[1], 0]} scale={[0.22, 0.12, 0.14]}><boxGeometry args={[1, 1, 1]} /><Mat c="#1d2230" o={o} /></mesh>
        {[-1, 1].map((s) => {
          const h: V3 = [s * 0.1, hip[1], 0]; const k: V3 = [s * 0.1, knee[1], knee[2]]; const foot: V3 = sit ? [s * 0.1, 0.05, knee[2] + 0.02] : kneel ? [s * 0.1, 0.04, -0.15] : [s * 0.1, 0.05, 0.08];
          const arm0: V3 = [s * 0.2, sh[1] - 0.06, sh[2]]; const arm1: V3 = sit ? [s * 0.2, hip[1] + 0.05, 0.22] : kneel ? [s * 0.22, hip[1] + 0.1, 0.4] : [s * 0.22, sh[1] - 0.55, 0.04];
          return (<React.Fragment key={s}>
            <Bone a={h} b={k} r={0.065} r2={0.055} color="#1d2230" o={o} /><Bone a={k} b={foot} r={0.055} r2={0.045} color="#1d2230" o={o} />
            <mesh position={[foot[0], 0.03, foot[2] + 0.06]} scale={[0.06, 0.04, 0.11]}><boxGeometry args={[1, 1, 1]} /><Mat c="#111" o={o} /></mesh>
            <Bone a={arm0} b={arm1} r={0.05} r2={0.042} color={jacket} o={o} />
            <mesh position={arm1}><sphereGeometry args={[0.045, 6, 5]} /><Mat c={skin} o={o} /></mesh>
          </React.Fragment>);
        })}
        <Bone a={[0, sh[1], sh[2]]} b={headP} r={0.05} color={skin} o={o} />
        <group position={[0, headP[1] + 0.07, headP[2]]} rotation={[0, Math.sin(t * 0.7) * 0.05, 0]}>
          <mesh scale={[0.1, 0.125, 0.11]}><sphereGeometry args={[1, 9, 7]} /><Mat c={skin} o={o} /></mesh>
          <mesh position={[0, 0.05, -0.015]} scale={[0.105, 0.09, 0.11]}><sphereGeometry args={[1, 9, 7]} /><Mat c={hair} o={o} /></mesh>
          {beard && <mesh position={[0, -0.07, 0.05]} scale={[0.085, 0.055, 0.06]}><sphereGeometry args={[1, 7, 5]} /><Mat c={hair} o={o} /></mesh>}
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.04, 0.01, 0.1]} scale={[0.012, 0.012, 0.012]}><sphereGeometry args={[1, 6, 4]} /><meshBasicMaterial color="#111" transparent opacity={o} /></mesh>)}
        </group>
      </group>
    );
  };

/** Orman kurdu: siluet + parlayan gözler. howl: 0..1 */
export const Wolf3D: React.FC<{pos: V3; rotY?: number; howl?: number; scale?: number}> = ({pos, rotY = 0, howl = 0, scale = 1}) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
    <mesh position={[0, 0.7, 0]} scale={[0.22, 0.28, 0.7]}><sphereGeometry args={[1, 7, 5]} /><meshBasicMaterial color="#020305" /></mesh>
    {[[-0.12, 0.4], [0.12, 0.4], [-0.12, -0.45], [0.12, -0.45]].map(([x, z], i) => <Bone key={i} a={[x, 0.6, z]} b={[x, 0, z]} r={0.04} color="#020305" seg={4} />)}
    <Bone a={[0, 0.8, 0.5]} b={[0, 1.0 + howl * 0.5, 0.75 + howl * 0.1]} r={0.1} r2={0.08} color="#020305" seg={5} />
    <group position={[0, 1.05 + howl * 0.55, 0.85 + howl * 0.12]} rotation={[-howl * 0.9, 0, 0]}>
      <mesh scale={[0.12, 0.12, 0.17]}><sphereGeometry args={[1, 7, 5]} /><meshBasicMaterial color="#020305" /></mesh>
      <mesh position={[0, -0.03, 0.2]} scale={[0.06, 0.05, 0.14]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#020305" /></mesh>
      {howl < 0.5 && [-1, 1].map((s) => <mesh key={s} position={[s * 0.06, 0.03, 0.12]} scale={[0.018, 0.012, 0.01]}><sphereGeometry args={[1, 5, 4]} /><meshBasicMaterial color="#ffd23a" /></mesh>)}
    </group>
    <Bone a={[0, 0.75, -0.65]} b={[0, 0.5, -1.15]} r={0.07} r2={0.02} color="#020305" seg={5} />
  </group>
);

/** Karanlıkta parlayan göz çifti. */
export const EyesPair: React.FC<{pos: V3; color?: string; size?: number; gap?: number}> = ({pos, color = '#ff4a30', size = 0.06, gap = 0.18}) => (
  <group position={pos}>{[-1, 1].map((s) => <mesh key={s} position={[s * gap / 2, 0, 0]} scale={[size, size * 0.55, size * 0.3]}><sphereGeometry args={[1, 6, 4]} /><meshBasicMaterial color={color} /></mesh>)}</group>
);
