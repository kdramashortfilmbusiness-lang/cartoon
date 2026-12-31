import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Sky, Ground, Water, Palm, Block, toon, rng, canvasTex} from '../../engine/kits/khmer/toolkit';

const Boat: React.FC<{f: number; p: [number, number, number]; c: string; seed: number}> = ({f, p, c, seed}) => {
  const m = useMemo(() => ({h: toon(c), trim: toon('#f4d35e'), dark: toon('#5a3825')}), [c]);
  return (
    <group position={[p[0], p[1] + Math.sin(f * 0.06 + seed) * 0.05, p[2]]} rotation={[0, 0.25 * Math.sin(seed), Math.sin(f * 0.045 + seed) * 0.02]}>
      <Block p={[0, 0.2, 0]} s={[2.6, 0.35, 0.8]} m={m.h} />
      <Block p={[0, 0.42, 0]} s={[2.7, 0.08, 0.9]} m={m.trim} />
      {[-1.55, 1.55].map((x) => <Block key={x} p={[x, 0.42, 0]} s={[0.75, 0.14, 0.34]} r={[0, 0, x > 0 ? 0.45 : -0.45]} m={m.h} />)}
      {[-0.55, 0.55].map((x) => <Block key={x} p={[x, 0.85, 0]} s={[0.07, 0.85, 0.07]} m={m.dark} />)}
      <Block p={[0, 1.32, 0]} s={[1.5, 0.1, 0.95]} m={m.dark} />
    </group>
  );
};

const Stall: React.FC<{f: number; p: [number, number, number]; c: string; label: string}> = ({f, p, c, label}) => {
  const m = useMemo(() => ({wood: toon('#8a5a3b'), a: toon(c), b: toon('#fff3df'), fruit: ['#ffb02e', '#e4474a', '#7ab648'].map((x) => toon(x)),
    sign: new THREE.MeshBasicMaterial({map: canvasTex(512, 128, (g) => { g.fillStyle = '#fff3df'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#b32d22'; g.font = 'bold 64px "Noto Sans Khmer", "Khmer OS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 256, 66); })})}), [c, label]);
  const r = rng(label.length * 7);
  return (
    <group position={p}>
      <Block p={[0, 0.7, 0]} s={[1.8, 0.12, 0.9]} m={m.wood} />
      {[-0.8, 0.8].map((x) => <Block key={x} p={[x, 0.35, 0]} s={[0.1, 0.7, 0.7]} m={m.wood} />)}
      {[-0.85, 0.85].map((x) => <Block key={x} p={[x, 1.55, -0.35]} s={[0.07, 1.7, 0.07]} m={m.wood} />)}
      {Array.from({length: 8}, (_, i) => <Block key={i} p={[-0.875 + i * 0.25, 2.4 + Math.sin(f * 0.05 + i) * 0.01, 0]} s={[0.25, 0.07, 1.2]} r={[0.22, 0, 0]} m={i % 2 ? m.a : m.b} />)}
      <mesh position={[0, 2.05, 0.5]} material={m.sign}><planeGeometry args={[1.3, 0.34]} /></mesh>
      {Array.from({length: 36}, (_, i) => <mesh key={i} position={[-0.75 + (i % 12) * 0.135, 0.83 + Math.floor(i / 12) * 0.07, 0.2 - r() * 0.4]} material={m.fruit[Math.floor(i / 4) % 3]} castShadow><sphereGeometry args={[0.075, 10, 8]} /></mesh>)}
    </group>
  );
};

export const Riverside: React.FC<{f: number}> = ({f}) => {
  const m = useMemo(() => ({plank: ['#a9744f', '#96643f', '#b8835a'].map((c) => toon(c)), post: toon('#5e3f2c'), leaf: toon('#4f8a32'), far: toon('#5f9a45'), lantern: new THREE.MeshBasicMaterial({color: '#ffcf5c'}), red: toon('#d2463b')}), []);
  const r = rng(21);
  return (
    <group>
      <Sky f={f} top="#3b83d0" mid="#8fd0ee" low="#fdf0d2" />
      <Water f={f} p={[0, -0.3, -30]} size={[160, 60]} />
      <Ground p={[0, -0.02, 8]} size={[30, 17]} base="#d7a86e" speck={['#c28f55', '#e8c08a']} />
      {Array.from({length: 30}, (_, i) => <Block key={i} p={[0, 0.0, 1.4 + i * 0.27]} s={[6.4, 0.05, 0.25]} m={m.plank[i % 3]} />)}
      {Array.from({length: 12}, (_, i) => <Block key={i} p={[-7.7 + i * 1.4, 0.35, -0.55]} s={[0.14, 1.3, 0.14]} m={m.post} />)}
      <Block p={[0, 0.9, -0.55]} s={[16, 0.1, 0.14]} m={m.post} />
      <Stall f={f} p={[-2.55, 0, 2.3]} c="#d2463b" label="ផ្លែឈើស្រស់" />
      <Stall f={f} p={[2.6, 0, 1.6]} c="#1f8a86" label="នំបញ្ចុក" />
      <Boat f={f} p={[-3.8, -0.3, -5]} c="#2b63b8" seed={1} />
      <Boat f={f} p={[3.2, -0.3, -9]} c="#c6533d" seed={3} />
      <Boat f={f} p={[-1, -0.3, -18]} c="#2f8f6b" seed={5} />
      <Block p={[0, 0, -48]} s={[150, 0.9, 10]} m={m.far} />
      {Array.from({length: 70}, (_, i) => <mesh key={i} position={[-55 + i * 1.6 + r(), 1.1 + r(), -48 + r() * 4]} material={i % 3 ? m.far : m.leaf}><sphereGeometry args={[1 + r() * 1.3, 8, 6]} /></mesh>)}
      {[-22, -13, -6, 8, 17, 27].map((x, i) => <Palm key={x} f={f} p={[x, 0, -44 - (i % 2) * 3]} h={8 + (i % 3) * 2} seed={i} />)}
      <Palm f={f} p={[-7.5, 0, -0.2]} h={6} seed={9} />
      <Block p={[0, 3.55, 1.8]} s={[7.4, 0.025, 0.025]} m={m.post} />
      {Array.from({length: 11}, (_, i) => <mesh key={i} position={[-3.3 + i * 0.66, 3.37 + Math.sin(f * 0.07 + i) * 0.03, 1.8]} scale={[1, 1.25, 1]} material={i % 2 ? m.lantern : m.red}><sphereGeometry args={[0.13, 12, 9]} /></mesh>)}
    </group>
  );
};
