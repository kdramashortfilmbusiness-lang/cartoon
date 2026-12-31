// Foundations for building NEW locations at the same quality: textured, layered, animated.
// Use these under story-specific buildings and props that you write yourself.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {NOINK} from '../../look/ink';

type V = [number, number, number];
export const rng = (seed: number) => { let s = (seed * 9301 + 49297) % 2147483647; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; };
export const toon = (color: string, o: THREE.MeshToonMaterialParameters = {}) => new THREE.MeshToonMaterial({color, ...o});
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, repeat?: [number, number], seed = 3) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!, rng(seed));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
export const Block: React.FC<{p: V; s: V; m: THREE.Material; r?: V}> = ({p, s, m, r}) => <mesh position={p} rotation={r} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>;

/** gradient sky with drifting clouds */
export const Sky: React.FC<{f: number; top: string; mid: string; low: string}> = ({f, top, mid, low}) => {
  const sky = useMemo(() => new THREE.MeshBasicMaterial({side: THREE.BackSide, fog: false, map: canvasTex(8, 512, (g) => {
    const k = g.createLinearGradient(0, 0, 0, 512); k.addColorStop(0.25, top); k.addColorStop(0.55, mid); k.addColorStop(0.72, low);
    g.fillStyle = k; g.fillRect(0, 0, 8, 512); })}), [top, mid, low]);
  const cloud = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffffff', fog: false}), []);
  return (
    <group>
      <mesh position={[0, 32, -10]} material={sky} layers={NOINK}><cylinderGeometry args={[175, 175, 120, 36, 1, true]} /></mesh>
      {Array.from({length: 7}, (_, i) => (
        <group key={i} position={[((i * 37 + f * 0.02) % 180) - 90, 24 + (i % 3) * 8, -110]}>
          {[[0, 0, 5], [5, -1, 3.4], [-5, -1, 3], [2, 1.6, 3.6]].map(([x, y, rad], j) => <mesh key={j} position={[x, y, 0]} scale={[1, 0.55, 0.5]} material={cloud} layers={NOINK}><sphereGeometry args={[rad, 14, 10]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

/** speckled ground patch: dirt, grass, sand, stone */
export const Ground: React.FC<{p: V; size: [number, number]; base: string; speck: [string, string]}> = ({p, size, base, speck}) => {
  const m = useMemo(() => toon('#ffffff', {map: canvasTex(256, 256, (g, r) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 700; i++) { g.fillStyle = speck[i % 2]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 2.4, r() * 3, 0, 7); g.fill(); }
  }, [size[0] / 3, size[1] / 3])}), [base, speck[0], speck[1]]);
  return <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} material={m} receiveShadow><planeGeometry args={size} /></mesh>;
};

/** river or lake with moving glints */
export const Water: React.FC<{f: number; p: V; size: [number, number]; color?: string}> = ({f, p, size, color = '#3f97b5'}) => {
  const m = useMemo(() => ({w: toon(color), g: new THREE.MeshBasicMaterial({color: '#d9f4f7'})}), [color]);
  const r = rng(11);
  return (
    <group position={p}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.w} receiveShadow><planeGeometry args={size} /></mesh>
      {Array.from({length: 90}, (_, i) => {
        const x = (r() - 0.5) * size[0], z = (r() - 0.5) * size[1], w = 0.3 + r() * 1.2;
        return <mesh key={i} position={[x + Math.sin(f * 0.03 + i) * 0.25, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]} material={m.g} layers={NOINK}><planeGeometry args={[w * (0.6 + 0.4 * Math.sin(f * 0.07 + i)), 0.035]} /></mesh>;
      })}
    </group>
  );
};

/** sugar palm: trunk and a round crown of stiff fan leaves */
const fan = (() => { const s = new THREE.Shape(); s.moveTo(0, 0);
  for (let i = 0; i <= 18; i++) { const a = -0.15 + (i / 18) * (Math.PI + 0.3), r = i % 2 ? 1.25 : 0.72; s.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  return new THREE.ShapeGeometry(s); })();
export const Palm: React.FC<{f: number; p: V; h?: number; seed?: number}> = ({f, p, h = 9, seed = 1}) => {
  const m = useMemo(() => ({t: toon('#6b5142'), a: toon('#2f6a2c', {side: THREE.DoubleSide}), b: toon('#5b9438', {side: THREE.DoubleSide})}), []);
  return (
    <group position={p}>
      <mesh position={[0, h / 2, 0]} material={m.t} castShadow><cylinderGeometry args={[0.16, 0.26, h, 9]} /></mesh>
      <group position={[0, h, 0]} rotation={[0, 0, Math.sin(f * 0.03 + seed) * 0.04]}>
        {Array.from({length: 20}, (_, i) => {
          const y = 1 - (i / 19) * 1.55, rad = Math.sqrt(1 - y * y), a = i * 2.39996 + seed;
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad));
          return <group key={i} quaternion={q}><mesh geometry={fan} position={[0, 0.8, 0]} rotation={[0, i * 1.3, 0]} material={i % 2 ? m.b : m.a} castShadow /></group>;
        })}
      </group>
    </group>
  );
};
