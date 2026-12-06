import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, random} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {W, H, noise1, clamp} from '../lib';

export type V3 = [number, number, number];

/** Birinci şahıs kamera: gözün konumu + baktığı nokta + FOV + roll. Her kare yeniden hesaplanır (useFrame yok). */
export const CameraRig: React.FC<{pos: V3; look: V3; fov?: number; roll?: number}> = ({pos, look, fov = 70, roll = 0}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(look[0], look[1], look[2]);
  if (roll) camera.rotateZ(roll);
  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld();
  return null;
};

/** Kameraya göre yerel konum -> dünya konumu (eller için). */
export const camSpace = (pos: V3, look: V3, local: V3, roll = 0) => {
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...pos), new THREE.Vector3(...look), new THREE.Vector3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  if (roll) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll));
  const p = new THREE.Vector3(...local).applyQuaternion(q).add(new THREE.Vector3(...pos));
  return {p: p.toArray() as V3, q};
};

/** Yürürken baş sallanması (sin) + nefes salınımı. speed: 0..1 */
export const headBob = (t: number, speed: number, run = false): V3 => {
  const f = run ? 3.1 : 1.85;
  const a = (run ? 0.085 : 0.04) * speed;
  return [Math.cos(t * f * Math.PI) * a * 0.55 + noise1(t, 3) * 0.004, Math.abs(Math.sin(t * f * Math.PI)) * a - a * 0.5 + Math.sin(t * 1.3) * 0.004, 0];
};

export const PovCanvas: React.FC<{children: React.ReactNode; bg?: string; fog?: [string, number, number]; fovKick?: number}> = ({children, bg = '#000', fog}) => (
  <ThreeCanvas width={W} height={H} style={{width: W, height: H}} gl={{antialias: true}} camera={{fov: 70, near: 0.05, far: 200, position: [0, 1.6, 0]}}>
    <color attach="background" args={[bg]} />
    {fog && <fog attach="fog" args={fog} />}
    {children}
  </ThreeCanvas>
);

/** Ekran üstü katman: vinyet + film greni + göz kapağı. */
export const Overlay: React.FC<{frame: number; vignette?: number; grain?: number; eyelid?: number; flash?: number; flashColor?: string; tint?: string}> =
  ({frame, vignette = 0.65, grain = 0.12, eyelid = 0, flash = 0, flashColor = '#fff6dc', tint}) => (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,${vignette}) 100%)`}} />
      {tint && <AbsoluteFill style={{background: tint, mixBlendMode: 'multiply'}} />}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: grain * 3}}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 9} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter="url(#gr)" />
      </svg>
      {eyelid > 0.001 && (<>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: `${eyelid * 52}%`, background: '#000', borderRadius: '0 0 60% 60% / 0 0 14% 14%'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${eyelid * 52}%`, background: '#000', borderRadius: '60% 60% 0 0 / 14% 14% 0 0'}} />
      </>)}
      {flash > 0.001 && <AbsoluteFill style={{background: flashColor, opacity: clamp(flash)}} />}
    </AbsoluteFill>
  );

/** Yazıyı doku olarak üret (saat 03:17, LIVES LEFT vb.) */
export const useTextTexture = (text: string, color = '#ff2a2a', bg = '#140000', w = 256, h = 128, font = 'bold 92px monospace') =>
  useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d')!;
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = color; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = color; g.shadowBlur = 14;
    g.fillText(text, w / 2, h / 2 + 4);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
  }, [text, color, bg, w, h, font]);

/** İki nokta arasında silindir (kemik / uzuv). */
export const Bone: React.FC<{a: V3; b: V3; r?: number; r2?: number; color?: string; seg?: number; rough?: number; emissive?: string; o?: number}> = ({a, b, r = 0.05, r2, color = '#e9eff6', seg = 6, rough = 0.9, emissive, o = 1}) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va); const len = d.length() || 0.001;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return (
    <mesh position={mid.toArray()} quaternion={q}>
      <cylinderGeometry args={[r2 ?? r, r, len, seg]} />
      <meshStandardMaterial color={color} roughness={rough} flatShading emissive={emissive ?? '#000'} transparent={o < 1} opacity={o} />
    </mesh>
  );
};

export const jit = (frame: number, seed: string, amp: number, hold = 2) => (random(seed + Math.floor(frame / hold)) - 0.5) * 2 * amp;
