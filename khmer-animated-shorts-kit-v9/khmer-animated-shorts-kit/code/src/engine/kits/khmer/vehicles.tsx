// Khmer road vehicles. Origin = the seat column on the ground; the front faces +z (toward the default camera).
// Seat a rider at the same x/z with {sit: true, motion: 'ride_moto'}.
import React, {useMemo} from 'react';
import * as THREE from 'three';

type V = [number, number, number];
const toon = (color: string) => new THREE.MeshToonMaterial({color});
const useMats = (body: string) => useMemo(() => ({body: toon(body), dark: toon('#26232b'), chrome: toon('#c9ced6'), seat: toon('#3a2b2b'), lamp: new THREE.MeshBasicMaterial({color: '#fff3b0'}), roof: toon('#2f7d8c')}), [body]);
const Box: React.FC<{p: V; s: V; m: THREE.Material; r?: V}> = ({p, s, m, r}) => <mesh position={p} rotation={r} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>;
const Wheel: React.FC<{p: V; spin: number; m: ReturnType<typeof useMats>}> = ({p, spin, m}) => (
  <group position={p} rotation={[spin, 0, 0]}>
    <mesh rotation={[0, Math.PI / 2, 0]} material={m.dark} castShadow><torusGeometry args={[0.25, 0.075, 10, 24]} /></mesh>
    {[0, 1, 2].map((i) => <Box key={i} p={[0, 0, 0]} s={[0.03, 0.44, 0.035]} r={[(i * Math.PI) / 3, 0, 0]} m={m.chrome} />)}
  </group>
);

export const Moto: React.FC<{pos: V; ry?: number; travel?: number; color?: string}> = ({pos, ry = 0, travel = 0, color = '#c62f35'}) => {
  const m = useMats(color), spin = travel / 0.32;
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <Wheel p={[0, 0.32, 0.72]} spin={spin} m={m} />
      <Wheel p={[0, 0.32, -0.62]} spin={spin} m={m} />
      <Box p={[0, 0.4, 0]} s={[0.26, 0.2, 0.8]} m={m.dark} />
      <Box p={[0, 0.5, -0.3]} s={[0.34, 0.2, 0.7]} m={m.body} />
      <Box p={[0, 0.64, -0.2]} s={[0.3, 0.09, 0.78]} m={m.seat} />
      <Box p={[0, 0.58, 0.45]} s={[0.36, 0.42, 0.16]} r={[-0.3, 0, 0]} m={m.body} />
      <Box p={[0, 0.56, 0.68]} s={[0.07, 0.58, 0.07]} r={[-0.35, 0, 0]} m={m.chrome} />
      <Box p={[0, 0.9, 0.52]} s={[0.66, 0.06, 0.06]} m={m.chrome} />
      <mesh position={[0, 0.82, 0.62]} material={m.lamp}><sphereGeometry args={[0.1, 14, 10]} /></mesh>
      <Box p={[0.2, 0.32, -0.5]} s={[0.09, 0.09, 0.6]} m={m.chrome} />
    </group>
  );
};

/** motodop with a passenger trailer (remork) */
export const Remork: React.FC<{pos: V; ry?: number; travel?: number; color?: string}> = ({pos, ry = 0, travel = 0, color = '#2b63b8'}) => {
  const m = useMats(color), spin = travel / 0.32;
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <Moto pos={[0, 0, 0]} travel={travel} color={color} />
      <Box p={[0, 0.45, -1.1]} s={[0.1, 0.1, 0.7]} m={m.chrome} />
      <Box p={[0, 0.55, -1.9]} s={[1.25, 0.16, 1.1]} m={m.body} />
      <Box p={[0, 0.85, -2.4]} s={[1.25, 0.5, 0.1]} m={m.body} />
      {[-0.56, 0.56].flatMap((x) => [-1.45, -2.35].map((z) => <Box key={`${x}${z}`} p={[x, 1.2, z]} s={[0.06, 1.2, 0.06]} m={m.chrome} />))}
      <Box p={[0, 1.83, -1.9]} s={[1.45, 0.1, 1.3]} m={m.roof} />
      {[-0.72, 0.72].map((x) => <Wheel key={x} p={[x, 0.32, -1.95]} spin={spin} m={m} />)}
    </group>
  );
};
