import React from 'react';
import * as THREE from 'three';
import {Bone, V3} from './rig';

const SKIN = '#d9a98c', SLEEVE = '#2d3f66';

/** Birinci şahıs el + kol. Yerel eksen: -z ileri. curl: 0 açık .. 1 sıkı yumruk. */
export const HandPOV: React.FC<{p: V3; q: THREE.Quaternion; curl?: number; side?: 1 | -1; scale?: number; o?: number}> = ({p, q, curl = 0.3, side = 1, scale = 1, o = 1}) => {
  const fingers = [-0.036, -0.012, 0.012, 0.034];
  const c = curl * 1.15;
  return (
    <group position={p} quaternion={q} scale={scale}>
      {/* kol (kaşkorse kol) */}
      <Bone a={[side * 0.16, -0.34, 0.62]} b={[0, 0, 0.1]} r={0.05} r2={0.036} color={SLEEVE} seg={8} rough={1} o={o} />
      <mesh position={[0, 0, 0.09]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.037, 0.01, 5, 10]} /><meshStandardMaterial color="#1f2c4a" flatShading /></mesh>
      {/* avuç */}
      <mesh position={[0, 0, 0.02]} scale={[0.046, 0.018, 0.056]}><boxGeometry args={[2, 2, 2]} /><meshStandardMaterial color={SKIN} flatShading roughness={0.9} transparent={o < 1} opacity={o} /></mesh>
      {/* parmaklar */}
      {fingers.map((x, i) => {
        const len = [0.04, 0.05, 0.052, 0.04][i];
        const a: V3 = [x, 0, -0.045];
        const b: V3 = [x, -Math.sin(c * 0.9) * len * 1.2, -0.045 - Math.cos(c * 0.9) * len * 1.7];
        const d: V3 = [x, b[1] - Math.sin(c * 1.9) * len, b[2] + Math.cos(c * 1.9) * len * 0.3 - len * 0.4];
        return (<React.Fragment key={i}><Bone a={a} b={b} r={0.0125} color={SKIN} seg={5} o={o} /><Bone a={b} b={d} r={0.011} r2={0.009} color={SKIN} seg={5} o={o} /></React.Fragment>);
      })}
      {/* başparmak */}
      <Bone a={[side * -0.05, -0.005, 0.0]} b={[side * -0.07, -0.01 - curl * 0.02, -0.05 + curl * 0.01]} r={0.014} color={SKIN} seg={5} o={o} />
      <Bone a={[side * -0.07, -0.01 - curl * 0.02, -0.05 + curl * 0.01]} b={[side * -0.06 + curl * side * 0.03, -0.015 - curl * 0.03, -0.09 + curl * 0.03]} r={0.012} r2={0.009} color={SKIN} seg={5} o={o} />
    </group>
  );
};
