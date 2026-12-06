import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {V3, useTextTexture} from './rig';
import {Door3D} from './worlds3d';

const Box: React.FC<{p: V3; s: V3; c: string; e?: string; ei?: number; ry?: number; o?: number}> = ({p, s, c, e, ei = 1, ry = 0, o = 1}) => (
  <mesh position={p} scale={s} rotation={[0, ry, 0]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={c} flatShading roughness={0.9} emissive={e ?? '#000'} emissiveIntensity={ei} transparent={o < 1} opacity={o} /></mesh>
);

const Pine: React.FC<{p: V3; h: number; c?: string; snow?: boolean}> = ({p, h, c = '#0d1a17', snow}) => (
  <group position={p}>
    <mesh position={[0, h * 0.12, 0]}><cylinderGeometry args={[h * 0.025, h * 0.04, h * 0.25, 5]} /><meshStandardMaterial color="#1c1410" flatShading /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, h * (0.32 + i * 0.22), 0]}><coneGeometry args={[h * (0.26 - i * 0.065), h * 0.42, 7]} /><meshStandardMaterial color={snow ? '#cdd9e6' : c} flatShading roughness={1} /></mesh>)}
  </group>
);

/** Karanlık orman: kapı (0,0,0) merkezinde, +z yönünde orman. */
export const ForestNight: React.FC<{t: number; doorOpen?: number}> = ({t, doorOpen = 1}) => {
  const trees = useMemo(() => Array.from({length: 70}, (_, i) => {
    const a = random('f' + i) * Math.PI * 2; const r = 4 + random('fr' + i) * 36;
    return {x: Math.cos(a) * r, z: Math.sin(a) * r * 1.2 + 4, h: 6 + random('fh' + i) * 9};
  }), []);
  return (
    <group>
      <ambientLight color="#3d5276" intensity={0.9} />
      <directionalLight position={[-8, 14, 6]} color="#9bb6ff" intensity={1.3} />
      <pointLight position={[0, 1.6, 1.6]} color="#ffcf80" intensity={doorOpen * 16} distance={14} decay={1.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#17261f" roughness={1} /></mesh>
      <mesh position={[0, 0.01, 2.4]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[3.2, 18]} /><meshBasicMaterial color="#ffcf80" transparent opacity={0.16 * doorOpen} /></mesh>
      {trees.map((tr, i) => <Pine key={i} p={[tr.x, 0, tr.z]} h={tr.h} />)}
      {/* ay */}
      <mesh position={[-30, 38, 50]}><sphereGeometry args={[3.2, 12, 8]} /><meshBasicMaterial color="#dfe8ff" fog={false} /></mesh>
      <group><Door3D p={[0, 0, 0]} open={1.2 * doorOpen} behind="#ffe0a0" behindGlow={doorOpen} /></group>
    </group>
  );
};

/** Eşyasız 1971 evi. Oda x ±3, z ±3.2. Geldiğin kapı z=+3.2 duvarında, pencere z=-3.2'de, ikinci kapı x=+3 duvarında. */
export const EmptyHouse: React.FC<{t: number; light?: number; doorOpen?: number; arrive?: number}> = ({t, light = 1, doorOpen = 0, arrive = 1}) => {
  const cal = useTextTexture('1971', '#222', '#e9e2cf', 256, 256, 'bold 80px serif');
  return (
    <group>
      <ambientLight color="#8a90a4" intensity={1.3 * light} />
      <pointLight position={[0, 2.2, -2.7]} color="#5b6a90" intensity={2.5 * light} distance={8} />
      <mesh position={[0, 1.4, 0]} scale={[6, 2.8, 6.4]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#5a564e" roughness={1} side={THREE.BackSide} flatShading /></mesh>
      <Box p={[0, 0.01, 0]} s={[6, 0.02, 6.4]} c="#3c3128" />
      {/* pencere = sonsuz siyah boşluk */}
      <Box p={[0, 1.5, -3.18]} s={[1.6, 1.2, 0.05]} c="#000" e="#000" />
      <Box p={[0, 2.12, -3.14]} s={[1.75, 0.07, 0.09]} c="#7a6f5f" /><Box p={[0, 0.9, -3.14]} s={[1.75, 0.07, 0.12]} c="#7a6f5f" />
      <Box p={[-0.85, 1.5, -3.14]} s={[0.07, 1.2, 0.09]} c="#7a6f5f" /><Box p={[0.85, 1.5, -3.14]} s={[0.07, 1.2, 0.09]} c="#7a6f5f" /><Box p={[0, 1.5, -3.14]} s={[0.05, 1.2, 0.09]} c="#7a6f5f" />
      {/* takvim */}
      <Box p={[-2.95, 1.5, 0.4]} s={[0.04, 0.5, 0.36]} c="#e9e2cf" />
      <mesh position={[-2.92, 1.52, 0.4]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.3, 0.3]} /><meshBasicMaterial map={cal} /></mesh>
      {/* geldiğin kapı */}
      <group position={[0, 0, 3.15]} rotation={[0, Math.PI, 0]}><Door3D p={[0, 0, 0]} open={arrive * 0} behind="#05070d" color="#5a3a24" /></group>
      {/* bulacağın kapı (sağ duvar) */}
      <group position={[2.97, 0, -1.0]} rotation={[0, -Math.PI / 2, 0]}><Door3D p={[0, 0, 0]} open={doorOpen} behind="#fffbe8" color="#4a3a2c" behindGlow={doorOpen > 0.1 ? 1 : 0} /></group>
    </group>
  );
};

/** Park: kapı (0,0,0)'da, bank z=-12'de. sky: 0 gündüz .. 1 kızıl */
export const Park: React.FC<{t: number; sky?: number; door?: boolean; doorProps?: Partial<React.ComponentProps<typeof Door3D>>}> = ({t, sky = 0, door = true, doorProps}) => {
  const mix = (a: string, b: string) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), sky).getHexString();
  const trees = useMemo(() => Array.from({length: 40}, (_, i) => {
    const a = random('pk' + i) * Math.PI * 2; const r = 10 + random('pr' + i) * 36;
    return {x: Math.cos(a) * r, z: Math.sin(a) * r - 6, h: 4 + random('ph' + i) * 4};
  }), []);
  return (
    <group>
      <ambientLight color={mix('#ffffff', '#ff5a4a')} intensity={1.0} />
      <directionalLight position={[10, 16, 6]} color={mix('#fff2d0', '#ff3a2a')} intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color={mix('#4d8b46', '#4a1a14')} roughness={1} /></mesh>
      <mesh position={[0, 0.02, -6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.4, 24]} /><meshStandardMaterial color={mix('#b9a98a', '#6a2a20')} roughness={1} /></mesh>
      {trees.map((tr, i) => (
        <group key={i} position={[tr.x, 0, tr.z]}>
          <mesh position={[0, tr.h * 0.25, 0]}><cylinderGeometry args={[0.2, 0.3, tr.h * 0.5, 6]} /><meshStandardMaterial color={mix('#5a3d26', '#2a0f0a')} flatShading /></mesh>
          <mesh position={[0, tr.h * 0.65, 0]}><sphereGeometry args={[tr.h * 0.35, 8, 6]} /><meshStandardMaterial color={mix('#2f7a38', '#5a1a14')} flatShading /></mesh>
        </group>
      ))}
      {/* bank */}
      <group position={[0, 0, -12]}>
        <Box p={[0, 0.45, 0]} s={[1.9, 0.07, 0.5]} c={mix('#8a5a30', '#4a1a10')} /><Box p={[0, 0.78, -0.24]} s={[1.9, 0.4, 0.06]} c={mix('#8a5a30', '#4a1a10')} />
        <Box p={[-0.85, 0.22, 0]} s={[0.07, 0.45, 0.5]} c="#222" /><Box p={[0.85, 0.22, 0]} s={[0.07, 0.45, 0.5]} c="#222" />
      </group>
      {door && <group rotation={[0, Math.PI, 0]}><Door3D p={[0, 0, 0]} open={0} behind="#0a0e18" {...doorProps} /></group>}
    </group>
  );
};

/** Sokak: yol z ekseninde (kamera -z'ye doğru yürür). */
export const Street: React.FC<{t: number; dusk?: number}> = ({t, dusk = 0}) => {
  const cols = ['#d9b38c', '#9fb7c9', '#c98f8f', '#b7c98f', '#d9d09a', '#a99fc9'];
  return (
    <group>
      <ambientLight color={dusk ? '#ffd9b0' : '#ffffff'} intensity={1.1} />
      <directionalLight position={[-8, 12, 6]} color={dusk ? '#ffb070' : '#fff4dc'} intensity={1.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#5a8a4a" roughness={1} /></mesh>
      <mesh position={[0, 0.01, -40]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[7, 200]} /><meshStandardMaterial color="#44474d" roughness={1} /></mesh>
      <mesh position={[0, 0.02, -40]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.14, 200]} /><meshBasicMaterial color="#e7d58a" /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 4.4, 0.04, -40]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.8, 200]} /><meshStandardMaterial color="#a8a8a0" roughness={1} /></mesh>)}
      {Array.from({length: 24}).map((_, i) => {
        const s = i % 2 ? 1 : -1; const z = 8 - Math.floor(i / 2) * 11; const h = 4 + (i % 3);
        return (<group key={i} position={[s * 11, 0, z]}>
          <Box p={[0, h / 2, 0]} s={[7, h, 8]} c={cols[i % cols.length]} />
          <Box p={[0, h + 0.8, 0]} s={[7.4, 1.6, 8.4]} c="#7a4a3a" ry={0} />
          <Box p={[-s * 3.52, 1.2, 0]} s={[0.05, 2.2, 1.0]} c="#4a3626" /><Box p={[-s * 3.52, 2.6, 2.2]} s={[0.05, 1.0, 1.1]} c="#bfe3ff" e="#8fb8d8" ei={0.4} />
        </group>);
      })}
      {Array.from({length: 18}).map((_, i) => { const s = i % 2 ? 1 : -1; const z = 4 - Math.floor(i / 2) * 14;
        return <group key={'t' + i} position={[s * 5.6, 0, z]}><mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.12, 0.16, 2.6, 5]} /><meshStandardMaterial color="#5a3d26" flatShading /></mesh><mesh position={[0, 3.2, 0]}><sphereGeometry args={[1.5, 7, 5]} /><meshStandardMaterial color="#3f8a45" flatShading /></mesh></group>; })}
    </group>
  );
};
