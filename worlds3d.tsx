import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {V3, useTextTexture} from './rig';
import {clamp} from '../lib';

const Box: React.FC<{p: V3; s: V3; c: string; r?: number; e?: string; ei?: number; o?: number; ry?: number}> = ({p, s, c, r = 0.9, e, ei = 1, o = 1, ry = 0}) => (
  <mesh position={p} scale={s} rotation={[0, ry, 0]}>
    <boxGeometry args={[1, 1, 1]} />
    <meshStandardMaterial color={c} roughness={r} flatShading emissive={e ?? '#000'} emissiveIntensity={ei} transparent={o < 1} opacity={o} />
  </mesh>
);

/** Kapı: menteşe sağ kenarda değil SOLDA (x - w/2). open: radyan (+ = duvarın arkasına doğru açılır) */
export const Door3D: React.FC<{p: V3; w?: number; h?: number; open?: number; opacity?: number; glow?: number; color?: string; frame?: string; knobTurn?: number; behind?: string; behindGlow?: number; sign?: string; signColor?: string; signBg?: string; ice?: number}> =
  ({p, w = 1, h = 2.1, open = 0, opacity = 1, glow = 0, color = '#5a3a24', frame = '#1a1210', knobTurn = 0, behind = '#ffe2a8', behindGlow = 0, sign, signColor = '#ff2a2a', signBg = '#100000', ice = 0}) => {
    const tex = useTextTexture(sign ?? ' ', signColor, signBg, 512, 128, 'bold 64px monospace');
    return (
      <group position={p}>
        {/* kasa */}
        <Box p={[0, h / 2 + 0.05, 0]} s={[w + 0.2, h + 0.1, 0.12]} c={frame} o={opacity} />
        {/* gizemli parıltı (yüzey etrafında) */}
        {glow > 0.01 && (
          <mesh position={[0, h / 2, 0.075]}>
            <planeGeometry args={[w + 0.55, h + 0.5]} />
            <meshBasicMaterial color="#9fd0ff" transparent opacity={0.28 * glow} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        )}
        {/* kapının arkası (açılınca görünen dünya) */}
        <mesh position={[0, h / 2, -0.06]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial color={behind} transparent opacity={opacity} />
        </mesh>
        {behindGlow > 0.01 && <pointLight position={[0, h * 0.55, -0.5]} color="#ffd596" intensity={behindGlow * 3} distance={7} decay={1.6} />}
        {/* kapı kanadı */}
        <group position={[-w / 2, 0, 0.03]} rotation={[0, open, 0]}>
          <Box p={[w / 2, h / 2, 0]} s={[w, h, 0.06]} c={color} o={opacity} />
          <Box p={[w / 2, h * 0.7, 0.035]} s={[w * 0.72, h * 0.32, 0.02]} c="#4a2e1c" o={opacity} />
          <Box p={[w / 2, h * 0.28, 0.035]} s={[w * 0.72, h * 0.4, 0.02]} c="#4a2e1c" o={opacity} />
          {sign && <mesh position={[w / 2, h + 0.3, 0.05]}><planeGeometry args={[1.6, 0.4]} /><meshBasicMaterial map={tex} /></mesh>}
          {ice > 0.01 && <mesh position={[w / 2, h / 2, 0.045]}><planeGeometry args={[w * 0.96, h * 0.96]} /><meshBasicMaterial color="#dff1ff" transparent opacity={0.35 * ice} /></mesh>}
          {/* kol */}
          <group position={[w - 0.1, h * 0.46, 0.07]} rotation={[0, 0, knobTurn]}>
            <mesh><sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color="#c9a45a" metalness={0.7} roughness={0.35} /></mesh>
            {ice > 0.01 && <mesh position={[-0.04, 0, 0.02]} scale={[1 + ice, 1 + ice * 0.6, 1 + ice]}><dodecahedronGeometry args={[0.07, 0]} /><meshStandardMaterial color="#e8f6ff" flatShading roughness={0.2} transparent opacity={0.85 * ice} /></mesh>}
            <mesh position={[-0.07, 0, 0.03]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.014, 0.014, 0.16, 6]} /><meshStandardMaterial color="#c9a45a" metalness={0.7} roughness={0.35} /></mesh>
          </group>
        </group>
      </group>
    );
  };

/** Eski yatak odası (03:17). Oda: x -2..2, z -2.5..2.5, y 0..2.6. Kapı arka duvarda (z=-2.5). */
export const Bedroom3D: React.FC<{t: number; frame: number; doorA: number; doorOpen: number; knobTurn: number; doorGlow: number; light?: number; dogBed?: boolean; window?: number}> = ({t, frame, doorA, doorOpen, knobTurn, doorGlow, light = 1, dogBed = false, window: win = 0.8}) => {
  const clockTex = useTextTexture('03:17', '#ff3030', '#120000', 256, 128, 'bold 96px monospace');
  const flick = 0.85 + 0.15 * Math.sin(t * 9) * (random('cf' + Math.floor(t * 6)) > 0.8 ? 0.2 : 1);
  return (
    <group>
      <ambientLight color="#5a6ea8" intensity={1.5 * light} />
      <hemisphereLight args={['#7f94d8', '#2a2030', 0.9 * light]} />
      <directionalLight position={[6, 5, 1]} color="#9db4ff" intensity={1.8 * light} />
      <pointLight position={[-1.6, 0.8, -0.4]} color="#ff2a2a" intensity={2.2 * flick} distance={4.5} decay={1.6} />
      {/* kabuk */}
      <mesh position={[0, 1.3, 0]} scale={[4, 2.6, 5]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#3a4256" roughness={1} side={THREE.BackSide} flatShading /></mesh>
      <Box p={[0, 0.02, 0]} s={[4, 0.04, 5]} c="#3b2a20" r={0.7} />
      {/* halı */}
      <Box p={[0.2, 0.05, 0.2]} s={[2.0, 0.02, 2.6]} c="#52364a" />
      {/* süpürgelik */}
      <Box p={[0, 0.08, -2.48]} s={[4, 0.16, 0.04]} c="#1e1a1a" />
      {/* YATAK (sol duvara bitişik) */}
      <Box p={[-1.35, 0.2, 0.7]} s={[1.1, 0.4, 2.1]} c="#2a1c14" />
      <Box p={[-1.35, 0.46, 0.7]} s={[1.0, 0.16, 2.0]} c="#c8d0e0" />
      <Box p={[-1.35, 0.56, 1.05]} s={[1.0, 0.1, 1.35]} c="#3f6fb0" r={1} />
      <Box p={[-1.35, 0.62, 1.12]} s={[1.0, 0.04, 1.2]} c="#4a7cc4" r={1} />
      <Box p={[-1.35, 0.6, -0.1]} s={[0.55, 0.14, 0.34]} c="#e8ecf5" r={1} />
      <Box p={[-1.35, 0.7, -0.5]} s={[1.1, 0.7, 0.08]} c="#2a1c14" />
      {/* komodin + saat */}
      <Box p={[-1.75, 0.3, -0.85]} s={[0.45, 0.6, 0.45]} c="#2c1e16" />
      <Box p={[-1.75, 0.68, -0.85]} s={[0.26, 0.14, 0.14]} c="#101018" />
      <mesh position={[-1.675, 0.68, -0.85]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.22, 0.1]} /><meshBasicMaterial map={clockTex} /></mesh>
      {dogBed && <group><Box p={[-0.55, 0.06, 1.1]} s={[0.7, 0.12, 0.9]} c="#6b3a2a" /><Box p={[-0.55, 0.13, 1.1]} s={[0.55, 0.05, 0.72]} c="#c9a070" r={1} /></group>}
      {/* gardırop */}
      <Box p={[1.55, 1.1, 1.6]} s={[0.6, 2.2, 1.3]} c="#2b2018" />
      <Box p={[1.24, 1.1, 1.6]} s={[0.02, 2.0, 0.02]} c="#0d0a08" />
      {/* pencere (sağ duvar) */}
      <Box p={[1.98, 1.5, -0.6]} s={[0.05, 1.1, 1.0]} c="#0b1226" e="#334a8a" ei={win} />
      <Box p={[1.96, 1.5, -0.6]} s={[0.04, 1.1, 0.04]} c="#1a1410" />
      <Box p={[1.96, 1.5, -0.6]} s={[0.04, 0.04, 1.0]} c="#1a1410" />
      {/* poster + çalışma masası */}
      <Box p={[-1.97, 1.6, -1.4]} s={[0.03, 0.7, 0.5]} c="#6a5070" />
      <Box p={[1.4, 0.4, -1.9]} s={[1.0, 0.04, 0.55]} c="#2a2018" />
      <Box p={[1.0, 0.2, -1.9]} s={[0.04, 0.4, 0.5]} c="#1a1410" /><Box p={[1.8, 0.2, -1.9]} s={[0.04, 0.4, 0.5]} c="#1a1410" />
      {/* GİZEMLİ KAPI (tarihte hiç yoktu) */}
      {doorA > 0.01 && <pointLight position={[0.2, 1.3, -1.9]} color="#8fc0ff" intensity={doorA * 9 * (1 - doorOpen / 1.35)} distance={6} decay={1.5} />}
      {doorA > 0.01 && <Door3D p={[0.2, 0, -2.44]} opacity={clamp(doorA)} glow={doorGlow} open={doorOpen} knobTurn={knobTurn} behindGlow={doorOpen * 1.4} behind={doorOpen > 0.02 ? '#fff0c8' : '#05070d'} />}
    </group>
  );
};

/** Gelecekteki ev: daha yeni, parlak ve sıcak mobilyalar. */
export const FutureHouse3D: React.FC<{t: number; knob?: number}> = ({t, knob = 0}) => (
  <group>
    <ambientLight color="#fff1dc" intensity={0.9} />
    <directionalLight position={[-3, 5, 4]} color="#ffe2b0" intensity={1.1} />
    <pointLight position={[0, 2.3, 0]} color="#ffd9a0" intensity={7} distance={9} decay={1.4} />
    <mesh position={[0, 1.4, 0]} scale={[6, 2.8, 7]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#e9e4dc" roughness={1} side={THREE.BackSide} flatShading /></mesh>
    <Box p={[0, 0.01, 0]} s={[6, 0.02, 7]} c="#b99b7a" r={0.5} />
    <Box p={[0, 0.03, -0.4]} s={[3.2, 0.02, 2.4]} c="#3a5a6a" />
    {/* kanepe */}
    <Box p={[0, 0.3, -1.9]} s={[2.4, 0.5, 0.95]} c="#4c6b7a" /><Box p={[0, 0.7, -2.25]} s={[2.4, 0.5, 0.25]} c="#44626f" />
    <Box p={[-1.3, 0.45, -1.9]} s={[0.22, 0.4, 0.95]} c="#44626f" /><Box p={[1.3, 0.45, -1.9]} s={[0.22, 0.4, 0.95]} c="#44626f" />
    {/* sehpa */}
    <Box p={[0, 0.22, -0.5]} s={[1.1, 0.04, 0.6]} c="#f3efe8" /><Box p={[0, 0.1, -0.5]} s={[0.9, 0.2, 0.4]} c="#cfc6b8" />
    {/* TV duvarı */}
    <Box p={[0, 1.5, 3.44]} s={[2.0, 1.1, 0.06]} c="#05070a" e="#1d2d44" ei={0.7} />
    <Box p={[0, 0.3, 3.3]} s={[2.4, 0.5, 0.4]} c="#e8e2d8" />
    {/* pencere + gün batımı */}
    <Box p={[-2.97, 1.6, -0.6]} s={[0.05, 1.4, 2.2]} c="#ffb070" e="#ff9040" ei={1.0} />
    <Box p={[-2.95, 1.6, -0.6]} s={[0.04, 1.4, 0.05]} c="#dcd6cc" />
    {/* duvardaki resimler */}
    <Box p={[2.95, 1.7, -1.0]} s={[0.04, 0.8, 1.1]} c="#2a2a2a" /><Box p={[2.93, 1.7, -1.0]} s={[0.04, 0.68, 0.98]} c="#d98a5a" />
    <Box p={[-2.95, 1.7, 1.8]} s={[0.04, 0.9, 0.7]} c="#2a2a2a" /><Box p={[-2.93, 1.7, 1.8]} s={[0.04, 0.78, 0.58]} c="#5a9ad9" />
    <Box p={[0.9, 1.8, -3.44]} s={[1.0, 0.7, 0.04]} c="#2a2a2a" /><Box p={[0.9, 1.8, -3.42]} s={[0.88, 0.58, 0.04]} c="#8ad96a" />
    {/* lamba + bitki */}
    <Box p={[2.0, 0.8, -2.8]} s={[0.04, 1.6, 0.04]} c="#222" /><mesh position={[2.0, 1.7, -2.8]}><sphereGeometry args={[0.22, 8, 6]} /><meshBasicMaterial color="#ffe8b0" /></mesh>
    <pointLight position={[2.0, 1.6, -2.7]} color="#ffdca0" intensity={4} distance={5} />
    <Box p={[-2.4, 0.25, -3.0]} s={[0.4, 0.5, 0.4]} c="#d8d0c4" />
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-2.4 + (i - 1.5) * 0.1, 0.8 + (i % 2) * 0.2, -3.0]}><sphereGeometry args={[0.28 - i * 0.02, 7, 5]} /><meshStandardMaterial color="#3f7a46" flatShading /></mesh>)}
    {/* geldiğin eski kapı: sağ duvarda, odaya bakar */}
    <group position={[2.97, 0, 1.4]} rotation={[0, -Math.PI / 2, 0]}><Door3D p={[0, 0, 0]} open={0.9} color="#5a3a24" behind="#05070d" /></group>
    {/* ön kapı (turkuaz): arka duvarda */}
    <group position={[-2.2, 0, 3.45]} rotation={[0, Math.PI, 0]}><Door3D p={[0, 0, 0]} color="#2e8fa6" frame="#1d3a44" behind="#0a1018" knobTurn={knob} /></group>
  </group>
);

/** Kar yağışı: deterministik parçacıklar, kamera çevresinde kutu içinde döner. */
export const SnowFall: React.FC<{t: number; center: V3; n?: number; wind?: number; size?: number; box?: number; seed?: string; opacity?: number}> = ({t, center, n = 900, wind = 3, size = 0.07, box = 24, seed = 's', opacity = 0.9}) => {
  const base = useMemo(() => Array.from({length: n}, (_, i) => [random(seed + 'x' + i), random(seed + 'y' + i), random(seed + 'z' + i), 0.6 + random(seed + 'v' + i)] as const), [n, seed]);
  const arr = new Float32Array(n * 3);
  const m = (a: number, b: number) => ((a % b) + b) % b;
  for (let i = 0; i < n; i++) {
    const [x, y, z, v] = base[i];
    arr[i * 3] = center[0] + m(x * box + t * wind * v + Math.sin(t * 1.3 + i) * 0.25, box) - box / 2;
    arr[i * 3 + 1] = center[1] + m(y * box - t * 1.6 * v, box) - box * 0.3;
    arr[i * 3 + 2] = center[2] + m(z * box + t * wind * 0.25, box) - box / 2;
  }
  return (
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[arr, 3]} count={n} itemSize={3} /></bufferGeometry>
      <pointsMaterial color="#ffffff" size={size} sizeAttenuation transparent opacity={opacity} depthWrite={false} />
    </points>
  );
};

/** Kar fırtınası dünyası: zemin, karanlık çam silüetleri, sis. */
export const SnowWorld: React.FC<{t: number; seed?: string; light?: number; cam?: V3}> = ({t, seed = 'tr', light = 1, cam}) => {
  const trees = useMemo(() => Array.from({length: 46}, (_, i) => {
    const a = random(seed + 'a' + i) * Math.PI * 2; const r = 14 + random(seed + 'r' + i) * 34;
    return {x: Math.cos(a) * r, z: Math.sin(a) * r, h: 5 + random(seed + 'h' + i) * 7};
  }), [seed]);
  return (
    <group>
      <ambientLight color="#9fb3d4" intensity={0.8 * light} />
      <directionalLight position={[-6, 9, 3]} color="#cfe0ff" intensity={1.0 * light} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[200, 200, 1, 1]} /><meshStandardMaterial color="#aab9cf" roughness={1} /></mesh>
      {/* kar yığınları */}
      {Array.from({length: 40}).map((_, i) => <mesh key={i} position={[(random(seed + 'mx' + i) - 0.5) * 60, 0, (random(seed + 'mz' + i) - 0.5) * 60 - 8]} scale={[1.8 + random(seed + 'ms' + i) * 3, 0.35 + random(seed + 'mh' + i) * 0.5, 1.6 + random(seed + 'mq' + i) * 2.5]}><sphereGeometry args={[1, 7, 4]} /><meshStandardMaterial color="#e8eff9" flatShading roughness={1} /></mesh>)}
      {trees.filter((tr) => !cam || Math.hypot(tr.x - cam[0], tr.z - cam[2]) > 14).map((tr, i) => (
        <group key={i} position={[tr.x, 0, tr.z]}>
          <mesh position={[0, tr.h * 0.5, 0]}><coneGeometry args={[tr.h * 0.28, tr.h, 6]} /><meshStandardMaterial color="#10202a" flatShading roughness={1} /></mesh>
          <mesh position={[0, tr.h * 0.78, 0]}><coneGeometry args={[tr.h * 0.2, tr.h * 0.5, 6]} /><meshStandardMaterial color="#c9d6e4" flatShading roughness={1} /></mesh>
        </group>
      ))}
    </group>
  );
};
