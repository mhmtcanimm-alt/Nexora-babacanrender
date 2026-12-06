import React from 'react';
import * as THREE from 'three';
import {Bone, V3, jit} from './rig';

/**
 * SCP tarzı kar canavarı (3D, düşük poligon).
 * - 3.3 m boyunda, aşırı zayıf, kaburgaları görünen, çok uzun kollu/parmaklı soluk bir yaratık
 * - gözsüz: sadece simsiyah çukur yuvalar + içlerinde belli belirsiz soğuk parıltı
 * - dikey uzamış kafatası, çenesi açıldıkça ortaya çıkan 2 sıra düzensiz diş
 * - hareketi "takılan" (12 fps'e kilitli) + kafada seğirme => ürkütücü, doğal olmayan SCP hissi
 */
export type CreaturePose = 'stand' | 'scream' | 'run' | 'rise' | 'reach' | 'crawl';
export type Creature3DProps = {
  t: number; frame: number; pose?: CreaturePose; mouth?: number; crouch?: number; ph?: number;
  pos?: V3; rotY?: number; scale?: number; opacity?: number; jerky?: boolean;
};

const SKIN = '#f1f5fa', SKIN2 = '#b9c6d6', DARK = '#030406', TOOTH = '#efe6c8', GUM = '#3a0a0c';
const add = (a: V3, d: V3, l: number): V3 => { const n = Math.hypot(...d) || 1; return [a[0] + (d[0] / n) * l, a[1] + (d[1] / n) * l, a[2] + (d[2] / n) * l]; };
const dir = (pitch: number, splay: number): V3 => [Math.sin(splay), -Math.cos(pitch), Math.sin(pitch)];

const Hand: React.FC<{w: V3; pitch: number; side: number; spread: number; curl: number}> = ({w, pitch, side, spread, curl}) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => {
      const f = i - 2; const len = [0.5, 0.62, 0.7, 0.62, 0.44][i];
      const d0 = dir(pitch + curl * 0.3, side * (0.12 + f * spread * 0.16));
      const j1 = add(w, d0, len * 0.5);
      const d1 = dir(pitch + curl, side * (0.12 + f * spread * 0.2));
      const j2 = add(j1, d1, len * 0.5);
      const d2 = dir(pitch + curl * 1.8, side * (0.1 + f * spread * 0.22));
      const tip = add(j2, d2, 0.12);
      return (<React.Fragment key={i}>
        <Bone a={w} b={j1} r={0.026} r2={0.02} color={SKIN2} seg={5} />
        <Bone a={j1} b={j2} r={0.02} r2={0.014} color={SKIN2} seg={5} />
        <Bone a={j2} b={tip} r={0.014} r2={0.002} color="#2a2f38" seg={4} />
      </React.Fragment>);
    })}
  </>
);

const Arm: React.FC<{side: number; shoulder: V3; p1: number; p2: number; splay: number; spread: number; curl: number}> = ({side, shoulder, p1, p2, splay, spread, curl}) => {
  const e = add(shoulder, dir(p1, side * splay), 1.25);
  const w = add(e, dir(p1 + p2, side * splay * 0.8), 1.45);
  return (<>
    <mesh position={shoulder}><sphereGeometry args={[0.14, 6, 5]} /><meshStandardMaterial color={SKIN2} flatShading roughness={1} /></mesh>
    <Bone a={shoulder} b={e} r={0.085} r2={0.06} color={SKIN} />
    <mesh position={e}><sphereGeometry args={[0.07, 6, 5]} /><meshStandardMaterial color={SKIN2} flatShading /></mesh>
    <Bone a={e} b={w} r={0.06} r2={0.04} color={SKIN} />
    <Hand w={w} pitch={p1 + p2} side={side} spread={spread} curl={curl} />
  </>);
};

const Head: React.FC<{mouth: number; frame: number; twitch: number}> = ({mouth, frame, twitch}) => {
  const open = 0.03 + mouth * 0.34;
  const teeth = 15;
  return (
    <group>
      {/* uzamış kafatası */}
      <mesh scale={[0.25, 0.52, 0.27]} position={[0, 0.2, 0]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={SKIN} flatShading roughness={0.95} /></mesh>
      {/* çene */}
      <mesh scale={[0.19, 0.3 + mouth * 0.18, 0.2]} position={[0, -0.28 - mouth * 0.17, 0.02]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={SKIN2} flatShading roughness={1} /></mesh>
      {/* göz yuvaları: simsiyah çukurlar + soğuk parıltı */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.115, 0.3, 0.2]} rotation={[0, 0, s * -0.25]}>
          <mesh scale={[0.075, 0.13, 0.07]}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color={DARK} /></mesh>
          <mesh position={[0, 0.01, 0.045]} scale={[0.012, 0.012, 0.012]}><sphereGeometry args={[1, 6, 4]} /><meshBasicMaterial color="#bfe9ff" transparent opacity={0.55 + 0.35 * Math.sin(frame * 0.3 + s)} /></mesh>
        </group>
      ))}
      {/* ağız boşluğu */}
      <mesh position={[0, -0.12 - mouth * 0.06, 0.2]} scale={[0.17, open, 0.08]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color={GUM} /></mesh>
      <mesh position={[0, -0.12 - mouth * 0.06, 0.215]} scale={[0.14, open * 0.8, 0.05]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color={DARK} /></mesh>
      {/* dişler: üst ve alt sıra, düzensiz */}
      {Array.from({length: teeth}).map((_, i) => {
        const k = i / (teeth - 1) - 0.5; const x = k * 0.32;
        const h = 0.05 + ((i * 7) % 5) * 0.018 + mouth * 0.04;
        const yTop = -0.12 - mouth * 0.06 + open * 0.95 - Math.abs(k) * 0.02;
        const yBot = -0.12 - mouth * 0.06 - open * 0.95 + Math.abs(k) * 0.02;
        const z = 0.255 - Math.abs(k) * 0.12;
        return (<React.Fragment key={i}>
          <mesh position={[x, yTop - h * 0.4, z]} rotation={[Math.PI, 0, ((i * 13) % 7 - 3) * 0.05]}><coneGeometry args={[0.014 + (i % 3) * 0.004, h, 4]} /><meshStandardMaterial color={TOOTH} flatShading roughness={0.6} /></mesh>
          <mesh position={[x + 0.01, yBot + h * 0.4, z]} rotation={[0, 0, ((i * 11) % 7 - 3) * 0.06]}><coneGeometry args={[0.013 + (i % 4) * 0.004, h * 1.1, 4]} /><meshStandardMaterial color={TOOTH} flatShading roughness={0.6} /></mesh>
        </React.Fragment>);
      })}
      {/* yüz çatlakları / donmuş damarlar */}
      <mesh position={[0, 0.52, 0.12]} rotation={[0.3, 0, 0]} scale={[0.01, 0.25, 0.01]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#5b6b80" /></mesh>
    </group>
  );
};

export const Creature3D: React.FC<Creature3DProps> = ({t, frame, pose = 'stand', mouth, crouch = 0, ph = 0, pos = [0, 0, 0], rotY = 0, scale = 1, jerky = true}) => {
  // takılan hareket: zamanı 12 fps'e kilitle
  const tt = jerky ? Math.floor(t * 12) / 12 : t;
  const sw = Math.sin(jerky ? Math.floor(ph * 3) / 3 : ph);
  const breathe = Math.sin(tt * 1.6);
  let lean = 0.32, headTilt = 0.35, p1 = 0.08, p2 = 0.18, splay = 0.3, spread = 0.9, curl = 0.55, m = mouth ?? 0.12;
  let legA = 0, legB = 0, bodyY = 0;
  if (pose === 'stand') { p1 = 0.05 + breathe * 0.04; p2 = 0.2; headTilt = 0.35 + breathe * 0.04; }
  if (pose === 'scream') { lean = -0.12; headTilt = -0.55; p1 = 1.15 + Math.sin(tt * 18) * 0.06; p2 = 0.35; splay = 0.95; spread = 1.4; curl = 0.2; m = mouth ?? 1; }
  if (pose === 'run') { lean = 0.62; headTilt = 0.15; p1 = -0.95 * sw + 0.4; p2 = 0.5; splay = 0.2; legA = 0.9 * sw; legB = -0.9 * sw; bodyY = -Math.abs(Math.cos(ph)) * 0.22; m = mouth ?? 0.75; }
  if (pose === 'reach') { lean = 0.5; p1 = 1.5; p2 = 0.05; splay = 0.12; spread = 1.2; curl = 0.35; m = mouth ?? 0.5; }
  if (pose === 'rise' || pose === 'crawl') { lean = 0.5 + crouch * 0.75; p1 = 0.55 + crouch * 0.55; p2 = -0.1; splay = 0.25; headTilt = 0.1; m = mouth ?? 0.4; }
  const pelvisY = 1.5 - crouch * 0.78 + bodyY;
  const sh = 1.2; // omuz yüksekliği (pelvise göre)
  const shL: V3 = [-0.55, sh, 0], shR: V3 = [0.55, sh, 0];
  const hipsL: V3 = [-0.22, 0, 0], hipsR: V3 = [0.22, 0, 0];
  const leg = (hip: V3, a: number, side: number) => {
    const knee = add(hip, [side * 0.05, -Math.cos(0.5 + a * 0.7), Math.sin(0.5 + a * 0.7)], 0.95);
    const ankle = add(knee, [0, -Math.cos(0.3 - a * 0.6 - 0.9), Math.sin(0.3 - a * 0.6 - 0.9)], 0.95);
    const toe = add(ankle, [0, -0.25, 1], 0.5);
    return (<>
      <Bone a={hip} b={knee} r={0.12} r2={0.08} color={SKIN} />
      <Bone a={knee} b={ankle} r={0.07} r2={0.045} color={SKIN2} />
      <Bone a={ankle} b={toe} r={0.045} r2={0.02} color={SKIN2} />
    </>);
  };
  const hx = jerky ? jit(frame, 'hx', 0.05, 3) : 0, hz = jerky ? jit(frame, 'hz', 0.06, 4) : 0;
  const twitch = Math.abs(jit(frame, 'tw', 1, 5)) > 0.93 ? 1 : 0;
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
      <group position={[0, pelvisY, 0]}>
        {/* bacaklar */}
        <group>{leg(hipsL, legA, -1)}{leg(hipsR, legB, 1)}</group>
        <mesh position={[0, 0.02, 0]} scale={[0.34, 0.2, 0.22]}><sphereGeometry args={[1, 7, 5]} /><meshStandardMaterial color={SKIN2} flatShading /></mesh>
        <group rotation={[lean, 0, 0]}>
          {/* gövde: aşırı zayıf, kaburgalı */}
          <mesh position={[0, 0.65, 0]} scale={[0.38, 0.72, 0.26]}><sphereGeometry args={[1, 9, 7]} /><meshStandardMaterial color={SKIN} flatShading roughness={1} /></mesh>
          {Array.from({length: 6}).map((_, i) => (
            <mesh key={i} position={[0, 0.5 + i * 0.12, 0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]}>
              <torusGeometry args={[0.285 - Math.abs(i - 2.4) * 0.018, 0.016, 4, 12]} /><meshStandardMaterial color="#7d8ba0" flatShading />
            </mesh>
          ))}
          {/* omurga dikenleri / buz sivri uçları */}
          {Array.from({length: 11}).map((_, i) => (
            <mesh key={i} position={[((i * 5) % 3 - 1) * 0.04, 0.2 + i * 0.12, -0.24 - (i % 2) * 0.02]} rotation={[-1.1 - (i % 3) * 0.12, 0, 0]}>
              <coneGeometry args={[0.035, 0.22 + (i % 4) * 0.05, 4]} /><meshStandardMaterial color="#c9d6e6" flatShading roughness={0.4} />
            </mesh>
          ))}
          <Arm side={-1} shoulder={shL} p1={p1 - lean * 0.9} p2={p2} splay={splay} spread={spread} curl={curl} />
          <Arm side={1} shoulder={shR} p1={(pose === 'run' ? -p1 + 0.8 : p1) - lean * 0.9} p2={p2} splay={splay} spread={spread} curl={curl} />
          {/* uzun, ince boyun + kafa */}
          <Bone a={[0, 1.3, 0.02]} b={[hx * 0.5, 1.72, 0.2]} r={0.09} r2={0.06} color={SKIN2} />
          <group position={[hx, 1.78, 0.24]} rotation={[headTilt - lean * 0.5 + twitch * 0.25, hx * 2, hz]}>
            <Head mouth={m} frame={frame} twitch={twitch} />
          </group>
        </group>
      </group>
    </group>
  );
};
