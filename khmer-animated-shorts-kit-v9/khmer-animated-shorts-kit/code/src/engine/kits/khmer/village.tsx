// Hand-crafted Khmer village evening road scene (100% original procedural 3D toon geometry + Canvas2D textures).
// Zero imports from grocery/downtown kits. Designed for 3 clear depth layers:
//   Foreground: red-laterite dirt road, hero sugarcane juice cart with Khmer signboard, sugarcane stalks, plastic stool.
//   Midground:  traditional Cambodian wooden stilt houses, bamboo fence, banana trees, village welcome sign, utility pole.
//   Background: flooded rice paddies with dikes, iconic curved sugar palms, misty distant hills, painted golden-hour sky.
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_RAMP, type Tod} from '../../look/look';
import {NOINK} from '../../look/ink';
import {patchToon} from '../../look/premium';

// ---------- deterministic RNG ----------
const rng = (seed: number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};

// ---------- material helpers ----------
const toon = (color: string, o: THREE.MeshToonMaterialParameters = {}, gloss = 0) =>
  patchToon(new THREE.MeshToonMaterial({color, gradientMap: LOOK_RAMP, ...o}), gloss);

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function finalizeTex(c: HTMLCanvasElement, repeat?: [number, number], srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// ---------- procedural textures ----------
function buildTextures() {
  // 1. Red-laterite village dirt road with wheel ruts & warm pebbles
  const [roadC, rg] = makeCanvas(512, 512);
  rg.fillStyle = '#a8825f';
  rg.fillRect(0, 0, 512, 512);
  const rr = rng(11);
  // Subtle wheel ruts running along V (Z world axis)
  const rutX = [145, 365];
  for (const rx of rutX) {
    const gr = rg.createLinearGradient(rx - 52, 0, rx + 52, 0);
    gr.addColorStop(0, 'rgba(130,68,42,0)');
    gr.addColorStop(0.5, 'rgba(110,54,32,0.34)');
    gr.addColorStop(1, 'rgba(130,68,42,0)');
    rg.fillStyle = gr;
    rg.fillRect(rx - 52, 0, 104, 512);
  }
  // Dusty center highlight
  const mid = rg.createLinearGradient(180, 0, 330, 0);
  mid.addColorStop(0, 'rgba(232,170,122,0)');
  mid.addColorStop(0.5, 'rgba(232,170,122,0.22)');
  mid.addColorStop(1, 'rgba(232,170,122,0)');
  rg.fillStyle = mid;
  rg.fillRect(180, 0, 150, 512);
  // Pebbles & soil mottling
  for (let i = 0; i < 900; i++) {
    const x = rr() * 512, y = rr() * 512, rad = 1 + rr() * 5.5;
    rg.fillStyle = rr() > 0.45 ? `rgba(148,78,48,${0.12 + rr() * 0.22})` : `rgba(228,162,118,${0.1 + rr() * 0.2})`;
    rg.beginPath();
    rg.ellipse(x, y, rad * 1.4, rad * 0.85, rr() * Math.PI, 0, Math.PI * 2);
    rg.fill();
  }
  // Sandy grass edge streaks
  for (const ex of [0, 480]) {
    const eg = rg.createLinearGradient(ex, 0, ex + (ex === 0 ? 48 : -48), 0);
    eg.addColorStop(0, 'rgba(92,126,52,0.68)');
    eg.addColorStop(1, 'rgba(92,126,52,0)');
    rg.fillStyle = eg;
    rg.fillRect(ex === 0 ? 0 : 464, 0, 48, 512);
  }
  const roadTex = finalizeTex(roadC, [1, 14]);

  // 2. Khmer wooden stilt house clapboard planks
  const [plankC, pg] = makeCanvas(512, 512);
  pg.fillStyle = '#7e4d32';
  pg.fillRect(0, 0, 512, 512);
  const pr = rng(23);
  const nPlanks = 12, ph = 512 / nPlanks;
  for (let i = 0; i < nPlanks; i++) {
    const shade = (pr() - 0.5) * 18;
    pg.fillStyle = `rgb(${Math.round(130 + shade)},${Math.round(78 + shade * 0.6)},${Math.round(48 + shade * 0.4)})`;
    pg.fillRect(0, i * ph, 512, ph - 2);
    pg.fillStyle = 'rgba(42,22,12,0.55)';
    pg.fillRect(0, i * ph + ph - 3, 512, 3);
    // wood grain lines
    for (let k = 0; k < 5; k++) {
      pg.fillStyle = pr() > 0.5 ? 'rgba(65,35,18,0.16)' : 'rgba(202,140,94,0.12)';
      pg.fillRect(0, i * ph + pr() * (ph - 5), 512, 1.5);
    }
  }
  const plankTex = finalizeTex(plankC, [2, 1.5]);

  // 3. Terracotta Khmer clay roof tiles (scalloped courses)
  const [roofC, rfg] = makeCanvas(512, 512);
  rfg.fillStyle = '#8b3526';
  rfg.fillRect(0, 0, 512, 512);
  const rfr = rng(37);
  const cols = 12, rows = 14, cw = 512 / cols, rh = 512 / rows;
  for (let row = 0; row < rows; row++) {
    for (let col = -1; col <= cols; col++) {
      const ox = col * cw + (row % 2 ? cw * 0.5 : 0);
      const oy = row * rh;
      const d = (rfr() - 0.5) * 26;
      rfg.fillStyle = `rgb(${Math.round(168 + d)},${Math.round(68 + d * 0.45)},${Math.round(44 + d * 0.35)})`;
      rfg.beginPath();
      rfg.roundRect(ox + 2, oy + 2, cw - 3, rh + 6, [3, 3, 14, 14]);
      rfg.fill();
      rfg.strokeStyle = 'rgba(56,18,12,0.48)';
      rfg.lineWidth = 2;
      rfg.stroke();
      // subtle sunlit edge along tile bottom lip
      rfg.strokeStyle = 'rgba(255,198,142,0.22)';
      rfg.lineWidth = 1.5;
      rfg.beginPath();
      rfg.arc(ox + cw * 0.5, oy + rh - 2, cw * 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
      rfg.stroke();
    }
  }
  const roofTex = finalizeTex(roofC, [2.2, 1.6]);

  // 4. Striped terracotta-red & warm-cream awning
  const [awnC, ag] = makeCanvas(512, 256);
  const stripes = 8, sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ag.fillStyle = i % 2 === 0 ? '#be3b2e' : '#f4e5cb';
    ag.fillRect(i * sw, 0, sw, 256);
    ag.fillStyle = 'rgba(30,12,10,0.08)';
    ag.fillRect(i * sw, 0, 5, 256);
  }
  const shadeAwn = ag.createLinearGradient(0, 0, 0, 256);
  shadeAwn.addColorStop(0, 'rgba(255,232,196,0.16)');
  shadeAwn.addColorStop(0.85, 'rgba(0,0,0,0)');
  shadeAwn.addColorStop(1, 'rgba(42,16,14,0.25)');
  ag.fillStyle = shadeAwn;
  ag.fillRect(0, 0, 512, 256);
  const awningTex = finalizeTex(awnC, [1, 1]);

  // 5. Sugarcane juice cart main Khmer signboard ("ទឹកអំពៅស្រស់" / "២,០០០៛")
  const [signC, sg] = makeCanvas(1024, 300);
  // Warm cream sign background with faint radial warmth
  const sbg = sg.createLinearGradient(0, 0, 0, 300);
  sbg.addColorStop(0, '#fff4dc');
  sbg.addColorStop(1, '#f4d9a6');
  sg.fillStyle = sbg;
  sg.fillRect(0, 0, 1024, 300);
  // Outer crimson border & inner gold Khmer double frame
  sg.strokeStyle = '#9e2420';
  sg.lineWidth = 20;
  sg.strokeRect(10, 10, 1004, 280);
  sg.strokeStyle = '#e0a233';
  sg.lineWidth = 6;
  sg.strokeRect(30, 30, 964, 240);
  // Decorative corner squares
  for (const [cx, cy] of [[30, 30], [974, 30], [30, 250], [974, 250]]) {
    sg.fillStyle = '#9e2420';
    sg.fillRect(cx - 10, cy - 10, 20, 20);
    sg.fillStyle = '#f4c553';
    sg.fillRect(cx - 5, cy - 5, 10, 10);
  }
  // Stylized sugarcane stalk illustrations on left & right
  const drawCaneIcon = (ox: number, ang: number) => {
    sg.save();
    sg.translate(ox, 155);
    sg.rotate(ang);
    for (let s = -1; s <= 1; s++) {
      const y = s * 54;
      sg.fillStyle = s === 0 ? '#6aa834' : '#7bbd3d';
      sg.beginPath();
      sg.roundRect(-14, y - 24, 28, 48, 8);
      sg.fill();
      sg.strokeStyle = '#2d5717';
      sg.lineWidth = 4;
      sg.stroke();
      sg.fillStyle = '#c5e277';
      sg.fillRect(-16, y - 26, 32, 6);
    }
    // little leaves
    sg.fillStyle = '#3d8225';
    sg.beginPath();
    sg.ellipse(22, -62, 26, 9, -0.5, 0, Math.PI * 2);
    sg.fill();
    sg.beginPath();
    sg.ellipse(-20, -48, 22, 8, 0.55, 0, Math.PI * 2);
    sg.fill();
    sg.restore();
  };
  drawCaneIcon(106, -0.2);
  drawCaneIcon(918, 0.2);
  // Crisp Khmer headline
  sg.textAlign = 'center';
  sg.textBaseline = 'middle';
  sg.font = 'bold 92px "Noto Sans Khmer", sans-serif';
  sg.lineWidth = 10;
  sg.strokeStyle = '#4f1210';
  sg.strokeText('ទឹកអំពៅស្រស់', 512, 118);
  sg.fillStyle = '#b9261e';
  sg.fillText('ទឹកអំពៅស្រស់', 512, 118);
  // Price pill ribbon
  sg.fillStyle = '#1b6d6b';
  sg.beginPath();
  sg.roundRect(352, 182, 320, 66, 33);
  sg.fill();
  sg.strokeStyle = '#f2be4c';
  sg.lineWidth = 4;
  sg.stroke();
  sg.font = 'bold 46px "Noto Sans Khmer", sans-serif';
  sg.fillStyle = '#fff3cf';
  sg.fillText('២,០០០៛', 512, 217);
  const signMainTex = finalizeTex(signC);

  // 6. Village welcome sign ("ភូមិស្រែអំពៅ" / "សូមស្វាគមន៍")
  const [vsC, vg] = makeCanvas(640, 320);
  vg.fillStyle = '#4e2f1d';
  vg.fillRect(0, 0, 640, 320);
  vg.fillStyle = '#5c3823';
  vg.fillRect(16, 16, 608, 288);
  vg.strokeStyle = '#e7b94f';
  vg.lineWidth = 8;
  vg.strokeRect(22, 22, 596, 276);
  vg.strokeStyle = '#f6df9d';
  vg.lineWidth = 2.5;
  vg.strokeRect(34, 34, 572, 252);
  vg.textAlign = 'center';
  vg.textBaseline = 'middle';
  vg.font = 'bold 54px "Noto Sans Khmer", sans-serif';
  vg.fillStyle = '#f8d264';
  vg.fillText('សូមស្វាគមន៍', 320, 115);
  vg.font = 'bold 64px "Noto Sans Khmer", sans-serif';
  vg.fillStyle = '#fff5e0';
  vg.fillText('ភូមិស្រែអំពៅ', 320, 215);
  const villageSignTex = finalizeTex(vsC);

  // 7. Rice paddy field green rows
  const [padC, pdg] = makeCanvas(512, 512);
  pdg.fillStyle = '#6da13f';
  pdg.fillRect(0, 0, 512, 512);
  const pdr = rng(53);
  for (let row = 0; row < 24; row++) {
    const y = (row / 24) * 512;
    pdg.fillStyle = row % 2 === 0 ? 'rgba(138,184,68,0.45)' : 'rgba(72,112,38,0.45)';
    pdg.fillRect(0, y, 512, 10);
    for (let x = 0; x < 512; x += 18) {
      pdg.fillStyle = pdr() > 0.35 ? 'rgba(166,204,78,0.5)' : 'rgba(54,96,42,0.45)';
      pdg.fillRect(x + pdr() * 6, y + pdr() * 4, 4, 14);
    }
  }
  const paddyTex = finalizeTex(padC, [6, 6]);

  // 8. Sugar palm trunk rings
  const [palmC, plg] = makeCanvas(256, 512);
  plg.fillStyle = '#665445';
  plg.fillRect(0, 0, 256, 512);
  const plr = rng(71);
  for (let y = 0; y < 512; y += 16) {
    plg.fillStyle = plr() > 0.5 ? '#55453a' : '#746150';
    plg.fillRect(0, y, 256, 12);
    plg.fillStyle = 'rgba(34,26,20,0.55)';
    plg.fillRect(0, y + 12, 256, 4);
  }
  const palmBarkTex = finalizeTex(palmC, [1, 3.5]);

  // 9. Cart lower teal cabinet panel with decorative painted stripe
  const [cabC, cg] = makeCanvas(512, 320);
  cg.fillStyle = '#1e767b';
  cg.fillRect(0, 0, 512, 320);
  cg.fillStyle = '#25878d';
  cg.fillRect(20, 20, 472, 280);
  cg.strokeStyle = '#f0be55';
  cg.lineWidth = 8;
  cg.strokeRect(24, 24, 464, 272);
  cg.fillStyle = '#c43a2e';
  cg.fillRect(24, 232, 464, 64);
  cg.fillStyle = '#f5e6ca';
  for (let x = 32; x < 480; x += 48) {
    cg.beginPath();
    cg.moveTo(x, 224);
    cg.lineTo(x + 24, 204);
    cg.lineTo(x + 48, 224);
    cg.closePath();
    cg.fill();
  }
  const cartCabTex = finalizeTex(cabC);

  // 10. Painted golden-hour Cambodian evening sky
  const [skyC, skg] = makeCanvas(1024, 512);
  const grad = skg.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#2e3f86');
  grad.addColorStop(0.24, '#5e5ca8');
  grad.addColorStop(0.45, '#b67498');
  grad.addColorStop(0.62, '#ec986c');
  grad.addColorStop(0.75, '#ffbe7a');
  grad.addColorStop(0.84, '#ffe1a8');
  grad.addColorStop(1.0, '#d89b7e');
  skg.fillStyle = grad;
  skg.fillRect(0, 0, 1024, 512);
  // Painted evening clouds sweeping across the sky
  const skr = rng(91);
  for (let i = 0; i < 18; i++) {
    const cx = skr() * 1024;
    const cy = 120 + skr() * 210;
    const w = 70 + skr() * 120;
    const h = 14 + skr() * 22;
    skg.fillStyle = cy > 250 ? 'rgba(255,212,162,0.58)' : 'rgba(248,186,162,0.44)';
    skg.beginPath();
    skg.ellipse(cx, cy, w, h, 0, 0, Math.PI * 2);
    skg.fill();
    skg.fillStyle = cy > 250 ? 'rgba(255,244,214,0.52)' : 'rgba(160,110,148,0.28)';
    skg.beginPath();
    skg.ellipse(cx, cy - h * 0.35, w * 0.72, h * 0.55, 0, 0, Math.PI * 2);
    skg.fill();
  }
  const skyTex = finalizeTex(skyC);

  // 11. Soft radial glow sprite texture (bulb & sun halo)
  const [glC, glg] = makeCanvas(128, 128);
  const grd = glg.createRadialGradient(64, 64, 2, 64, 64, 62);
  grd.addColorStop(0, 'rgba(255,250,224,1)');
  grd.addColorStop(0.35, 'rgba(255,204,116,0.58)');
  grd.addColorStop(1, 'rgba(255,156,74,0)');
  glg.fillStyle = grd;
  glg.fillRect(0, 0, 128, 128);
  const glowTex = finalizeTex(glC);

  return {roadTex, plankTex, roofTex, awningTex, signMainTex, villageSignTex, paddyTex, palmBarkTex, cartCabTex, skyTex, glowTex};
}

type TexSet = ReturnType<typeof buildTextures>;

// ---------- shared sub-components ----------
const SpokedWheel: React.FC<{r: number; w: number; pos: [number, number, number]; rimMat: THREE.Material; hubMat: THREE.Material}> = ({r, w, pos, rimMat, hubMat}) => (
  <group position={pos}>
    <mesh rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow material={rimMat}>
      <torusGeometry args={[r, w * 0.5, 10, 24]} />
    </mesh>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow material={hubMat}>
      <cylinderGeometry args={[r * 0.19, r * 0.19, w * 1.4, 10]} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <mesh key={i} rotation={[(i * Math.PI) / 3, 0, 0]} material={hubMat} castShadow>
        <cylinderGeometry args={[0.012, 0.012, r * 1.88, 6]} />
      </mesh>
    ))}
  </group>
);

// ---------- HERO: Khmer Sugarcane Juice Cart (រទេះទឹកអំពៅ) ----------
export const SugarcaneCart: React.FC<{tx: TexSet; f: number; pos: [number, number, number]; ry?: number}> = ({tx, f, pos, ry = -0.18}) => {
  const mats = useMemo(() => ({
    cabinet: toon('#ffffff', {map: tx.cartCabTex}),
    cream: toon('#f3e3c6'),
    wood: toon('#6c4128'),
    woodDark: toon('#472a19'),
    steel: toon('#cdd4dc', {}, 1.2),
    steelDark: toon('#6f7782', {}, 0.9),
    tire: toon('#2f2c32'),
    glass: new THREE.MeshToonMaterial({color: '#d9f0ef', transparent: true, opacity: 0.42, gradientMap: LOOK_RAMP, side: THREE.DoubleSide}),
    juice: toon('#d9cf44', {}, 0.6),
    ice: toon('#eef8fc', {transparent: true, opacity: 0.85}, 0.8),
    red: toon('#be382f'),
    blue: toon('#286fa3'),
    awning: toon('#ffffff', {map: tx.awningTex, side: THREE.DoubleSide}),
    sign: toon('#ffffff', {map: tx.signMainTex}),
    caneGreen: toon('#7db842'),
    caneNode: toon('#c7d96f'),
    basket: toon('#b68649'),
    bulb: new THREE.MeshBasicMaterial({color: '#fff4c4'}),
    halo: new THREE.MeshBasicMaterial({map: tx.glowTex, color: '#ffcf74', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}),
  }), [tx]);

  const wheelR = 0.28;
  const sway = Math.sin(f * 0.04) * 0.015;
  const caneOffsets = [
    [-0.08, 0.04, -0.12, 0.05, 1.35],
    [0.02, -0.05, 0.06, -0.04, 1.52],
    [0.09, 0.06, 0.14, 0.08, 1.42],
    [-0.02, 0.09, -0.04, 0.1, 1.28],
    [0.05, 0.01, -0.08, -0.09, 1.48],
    [-0.1, -0.04, 0.1, -0.06, 1.32],
    [0.0, -0.02, 0.02, 0.03, 1.6],
  ];

  return (
    <group position={pos} rotation={[0, ry, 0]}>
      {/* Grounded wheels */}
      <SpokedWheel r={wheelR} w={0.075} pos={[-0.64, wheelR, 0.02]} rimMat={mats.tire} hubMat={mats.woodDark} />
      <SpokedWheel r={wheelR} w={0.075} pos={[0.64, wheelR, 0.02]} rimMat={mats.tire} hubMat={mats.woodDark} />
      {/* Front support legs with rubber feet resting solidly at y=0 */}
      {[-0.56, 0.56].map((x, i) => (
        <group key={i} position={[x, 0, 0.3]}>
          <mesh position={[0, 0.24, 0]} material={mats.woodDark} castShadow receiveShadow>
            <cylinderGeometry args={[0.026, 0.028, 0.48, 8]} />
          </mesh>
          <mesh position={[0, 0.03, 0]} material={mats.tire} castShadow receiveShadow>
            <cylinderGeometry args={[0.042, 0.046, 0.06, 10]} />
          </mesh>
        </group>
      ))}
      {/* Rear axle bar */}
      <mesh position={[0, wheelR, 0.02]} rotation={[0, 0, Math.PI / 2]} material={mats.steelDark} castShadow>
        <cylinderGeometry args={[0.028, 0.028, 1.38, 8]} />
      </mesh>
      {/* Chassis deck */}
      <mesh position={[0, 0.44, 0]} material={mats.woodDark} castShadow receiveShadow>
        <boxGeometry args={[1.38, 0.08, 0.78]} />
      </mesh>
      {/* Lower painted teal/gold/red cabinet */}
      <mesh position={[0, 0.78, 0]} material={[mats.cream, mats.cream, mats.cream, mats.woodDark, mats.cabinet, mats.cabinet]} castShadow receiveShadow>
        <boxGeometry args={[1.28, 0.62, 0.68]} />
      </mesh>
      {/* Countertop overhang */}
      <mesh position={[0, 1.11, 0.02]} material={mats.cream} castShadow receiveShadow>
        <boxGeometry args={[1.38, 0.06, 0.78]} />
      </mesh>
      {/* Push handles on the right side */}
      {[-0.2, 0.2].map((z, i) => (
        <mesh key={i} position={[0.84, 1.0, z]} rotation={[0, 0, -0.25]} material={mats.steelDark} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.42, 8]} />
        </mesh>
      ))}
      <mesh position={[1.03, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.red} castShadow>
        <cylinderGeometry args={[0.026, 0.026, 0.46, 8]} />
      </mesh>

      {/* Glass display showcase on right half of counter */}
      <group position={[0.28, 1.14, 0]}>
        <mesh position={[0, 0.23, 0]} material={mats.glass}>
          <boxGeometry args={[0.56, 0.46, 0.46]} />
        </mesh>
        {/* Corner frame bars */}
        {[[-0.28, -0.23], [0.28, -0.23], [-0.28, 0.23], [0.28, 0.23]].map(([cx, cz], i) => (
          <mesh key={i} position={[cx, 0.23, cz]} material={mats.steelDark} castShadow>
            <boxGeometry args={[0.026, 0.47, 0.026]} />
          </mesh>
        ))}
        {/* Top frame bar */}
        <mesh position={[0, 0.47, 0]} material={mats.steel} castShadow>
          <boxGeometry args={[0.59, 0.03, 0.49]} />
        </mesh>
        {/* Clear juice pitcher & ice inside display */}
        <mesh position={[-0.12, 0.14, 0.04]} material={mats.juice} castShadow>
          <cylinderGeometry args={[0.075, 0.068, 0.24, 12]} />
        </mesh>
        <mesh position={[-0.12, 0.27, 0.04]} material={mats.red}>
          <cylinderGeometry args={[0.078, 0.078, 0.035, 12]} />
        </mesh>
        {/* Ice pile */}
        <mesh position={[0.12, 0.08, 0.02]} material={mats.ice}>
          <boxGeometry args={[0.22, 0.12, 0.2]} />
        </mesh>
        {/* Stacked takeaway cups on top of display */}
        {[-0.12, 0.02, 0.16].map((cx, i) => (
          <mesh key={i} position={[cx, 0.56, 0]} material={mats.cream} castShadow>
            <cylinderGeometry args={[0.044, 0.034, 0.16 + (i % 2) * 0.05, 10]} />
          </mesh>
        ))}
      </group>

      {/* Iconic steel sugarcane roller press on left half of counter */}
      <group position={[-0.31, 1.14, 0]}>
        <mesh position={[0, 0.18, 0]} material={mats.steelDark} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.36, 0.34]} />
        </mesh>
        <mesh position={[0, 0.37, 0]} material={mats.steel} castShadow>
          <boxGeometry args={[0.42, 0.05, 0.38]} />
        </mesh>
        {/* Twin steel rollers visible inside front cutout */}
        {[-0.06, 0.06].map((rx, i) => (
          <mesh key={i} position={[rx, 0.24, 0.12]} rotation={[0, 0, Math.PI / 2]} material={mats.steel} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.14, 12]} />
          </mesh>
        ))}
        {/* Hand-crank flywheel */}
        <mesh position={[-0.23, 0.22, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.steelDark} castShadow>
          <torusGeometry args={[0.19, 0.022, 8, 20]} />
        </mesh>
        <mesh position={[-0.28, 0.38, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.red} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.11, 8]} />
        </mesh>
        {/* Feed chute */}
        <mesh position={[0.16, 0.27, 0.05]} rotation={[0, 0, -0.35]} material={mats.steel} castShadow>
          <cylinderGeometry args={[0.048, 0.042, 0.18, 10]} />
        </mesh>
        {/* Golden juice pitcher under spout */}
        <mesh position={[-0.03, 0.09, 0.22]} material={mats.juice} castShadow>
          <cylinderGeometry args={[0.06, 0.055, 0.16, 12]} />
        </mesh>
      </group>

      {/* Four awning support posts */}
      {[[-0.64, -0.32], [0.64, -0.32], [-0.64, 0.32], [0.64, 0.32]].map(([px, pz], i) => (
        <mesh key={i} position={[px, 1.66, pz]} material={mats.steelDark} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 1.12, 8]} />
        </mesh>
      ))}
      {/* Striped pitched awning roof */}
      <group position={[0, 2.18, 0.04]}>
        <mesh position={[0, 0.05, 0.06]} rotation={[0.16, 0, 0]} material={mats.awning} castShadow receiveShadow>
          <boxGeometry args={[1.66, 0.05, 1.14]} />
        </mesh>
        {/* Scalloped front valance */}
        <mesh position={[0, -0.07, 0.6]} material={mats.awning} castShadow>
          <boxGeometry args={[1.66, 0.18, 0.03]} />
        </mesh>
      </group>

      {/* Big crisp Khmer signboard mounted on the front fascia */}
      <group position={[0, 2.46, 0.44]}>
        <mesh material={mats.woodDark} castShadow receiveShadow>
          <boxGeometry args={[1.58, 0.46, 0.05]} />
        </mesh>
        <mesh position={[0, 0, 0.028]} material={mats.sign}>
          <planeGeometry args={[1.52, 0.42]} />
        </mesh>
        <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]} material={mats.sign}>
          <planeGeometry args={[1.52, 0.42]} />
        </mesh>
      </group>

      {/* Hanging warm incandescent bulb under awning (practical glow!) */}
      <group position={[0, 1.98, 0.25]} rotation={[0, 0, sway]}>
        <mesh position={[0, 0.1, 0]} material={mats.woodDark}>
          <cylinderGeometry args={[0.008, 0.008, 0.2, 6]} />
        </mesh>
        <mesh position={[0, 0, 0]} material={mats.bulb} layers={NOINK}>
          <sphereGeometry args={[0.048, 12, 10]} />
        </mesh>
        <mesh position={[0, 0, 0.02]} material={mats.halo} layers={NOINK} renderOrder={2}>
          <planeGeometry args={[0.68, 0.68]} />
        </mesh>
        <pointLight position={[0, -0.05, 0.15]} color="#ffcf82" intensity={1.6} distance={6.5} decay={1.7} />
      </group>

      {/* Woven bamboo basket filled with tall freshly-cut sugarcane stalks */}
      <group position={[0.96, 0, 0.06]}>
        <mesh position={[0, 0.26, 0]} material={mats.basket} castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.18, 0.52, 14]} />
        </mesh>
        {caneOffsets.map(([x, z, rx, rz, h], i) => (
          <group key={i} position={[x, 0.22 + h * 0.5, z]} rotation={[rx, i * 0.7, rz]}>
            <mesh material={mats.caneGreen} castShadow>
              <cylinderGeometry args={[0.022, 0.025, h, 8]} />
            </mesh>
            {[-0.36, -0.1, 0.16, 0.4].map((ny, j) => (
              <mesh key={j} position={[0, ny * h * 0.85, 0]} material={mats.caneNode}>
                <cylinderGeometry args={[0.026, 0.026, 0.025, 8]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Red plastic ice cooler box beside front wheel */}
      <group position={[-0.92, 0, 0.18]}>
        <mesh position={[0, 0.2, 0]} material={mats.red} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.4, 0.3]} />
        </mesh>
        <mesh position={[0, 0.42, 0]} material={mats.cream} castShadow>
          <boxGeometry args={[0.41, 0.06, 0.33]} />
        </mesh>
      </group>
    </group>
  );
};

// ---------- Small roadside Cambodian plastic stool ----------
export const PlasticStool: React.FC<{pos: [number, number, number]; color?: string}> = ({pos, color = '#2d6ea8'}) => {
  const m = useMemo(() => toon(color, {}, 0.45), [color]);
  return (
    <group position={pos}>
      <mesh position={[0, 0.42, 0]} material={m} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.04, 0.28]} />
      </mesh>
      {[[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]].map(([lx, lz], i) => (
        <mesh key={i} position={[lx * 1.15, 0.21, lz * 1.15]} rotation={[lz * 0.65, 0, -lx * 0.65]} material={m} castShadow receiveShadow>
          <boxGeometry args={[0.036, 0.44, 0.036]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- Traditional Cambodian Wooden Stilt House (ផ្ទះឈើលើសសរ) ----------
export const StiltHouse: React.FC<{tx: TexSet; f: number; pos: [number, number, number]; ry?: number; w?: number; d?: number; warmWindow?: boolean}> = ({
  tx, f, pos, ry = 0, w = 5.6, d = 4.2, warmWindow = true,
}) => {
  const mats = useMemo(() => ({
    wall: toon('#ffffff', {map: tx.plankTex}),
    roof: toon('#ffffff', {map: tx.roofTex, side: THREE.DoubleSide}),
    stilt: toon('#4d3221'),
    footing: toon('#9e9588'),
    trim: toon('#f0dfc2'),
    shutter: toon('#2d6b66'),
    clayJar: toon('#8e4e34', {}, 0.35),
    hammock: toon('#c63d34'),
    mat: toon('#d99b44'),
    winGlow: new THREE.MeshBasicMaterial({color: '#ffd086'}),
  }), [tx]);

  const stiltH = 1.65;
  const wallH = 2.45;
  const roofH = 1.95;
  const xs = [-w * 0.44, -w * 0.15, w * 0.15, w * 0.44];
  const zs = [-d * 0.42, d * 0.42];
  const hamSway = Math.sin(f * 0.035) * 0.06;

  return (
    <group position={pos} rotation={[0, ry, 0]}>
      {/* Timber stilts with concrete base footings grounded at y=0 */}
      {xs.map((x, xi) =>
        zs.map((z, zi) => (
          <group key={`${xi}-${zi}`} position={[x, 0, z]}>
            <mesh position={[0, 0.12, 0]} material={mats.footing} castShadow receiveShadow>
              <boxGeometry args={[0.3, 0.24, 0.3]} />
            </mesh>
            <mesh position={[0, stiltH * 0.5, 0]} material={mats.stilt} castShadow receiveShadow>
              <cylinderGeometry args={[0.095, 0.11, stiltH, 8]} />
            </mesh>
          </group>
        )),
      )}
      {/* Cross tie beams */}
      {zs.map((z, i) => (
        <mesh key={i} position={[0, stiltH - 0.1, z]} material={mats.stilt} castShadow>
          <boxGeometry args={[w * 0.96, 0.16, 0.14]} />
        </mesh>
      ))}
      {/* Under-house wooden bench platform (គ្រែ) */}
      <group position={[-w * 0.18, 0, 0.2]}>
        <mesh position={[0, 0.46, 0]} material={mats.stilt} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.08, 1.3]} />
        </mesh>
        <mesh position={[0, 0.51, 0]} material={mats.mat} receiveShadow>
          <boxGeometry args={[1.65, 0.02, 1.1]} />
        </mesh>
        {[[-0.82, -0.52], [0.82, -0.52], [-0.82, 0.52], [0.82, 0.52]].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.23, lz]} material={mats.stilt} castShadow>
            <boxGeometry args={[0.1, 0.46, 0.1]} />
          </mesh>
        ))}
      </group>
      {/* Terracotta Khmer water jars (ពាងទឹក) */}
      {[[w * 0.3, d * 0.32, 0.34, 0.72], [w * 0.42, d * 0.18, 0.28, 0.6]].map(([jx, jz, r, h], i) => (
        <mesh key={i} position={[jx, h * 0.48, jz]} material={mats.clayJar} castShadow receiveShadow>
          <cylinderGeometry args={[r * 0.85, r * 0.65, h, 12]} />
        </mesh>
      ))}
      {/* Swaying hammock under stilts (អង្រឹង) */}
      <group position={[w * 0.16, 1.05, -0.45]} rotation={[hamSway, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={mats.hammock} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 1.6, 10, 1, false, Math.PI * 0.9, Math.PI * 1.2]} />
        </mesh>
      </group>

      {/* Main elevated house floor deck & teak walls */}
      <mesh position={[0, stiltH, 0]} material={mats.stilt} castShadow receiveShadow>
        <boxGeometry args={[w + 0.35, 0.16, d + 0.45]} />
      </mesh>
      <mesh position={[0, stiltH + wallH * 0.5 + 0.08, 0]} material={mats.wall} castShadow receiveShadow>
        <boxGeometry args={[w, wallH, d]} />
      </mesh>
      {/* Front window with warm dusk lantern glow + open teal wooden shutters */}
      <group position={[-w * 0.18, stiltH + 1.38, d * 0.5 + 0.02]}>
        <mesh material={mats.trim}>
          <boxGeometry args={[1.18, 1.08, 0.06]} />
        </mesh>
        <mesh position={[0, 0, 0.02]} material={warmWindow ? mats.winGlow : mats.stilt} layers={warmWindow ? NOINK : 0}>
          <planeGeometry args={[0.98, 0.88]} />
        </mesh>
        <mesh position={[-0.7, 0, 0.12]} rotation={[0, 0.45, 0]} material={mats.shutter} castShadow>
          <boxGeometry args={[0.48, 0.96, 0.04]} />
        </mesh>
        <mesh position={[0.7, 0, 0.12]} rotation={[0, -0.45, 0]} material={mats.shutter} castShadow>
          <boxGeometry args={[0.48, 0.96, 0.04]} />
        </mesh>
      </group>
      {/* Front wooden doorway */}
      <group position={[w * 0.22, stiltH + 1.15, d * 0.5 + 0.02]}>
        <mesh material={mats.trim}>
          <boxGeometry args={[1.05, 1.98, 0.06]} />
        </mesh>
        <mesh position={[0, 0, 0.02]} material={mats.shutter}>
          <planeGeometry args={[0.88, 1.84]} />
        </mesh>
      </group>
      {/* Front angled wooden staircase descending to y=0 */}
      <group position={[w * 0.22, 0, d * 0.5 + 1.05]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[0, 0.22 + i * 0.25, 0.65 - i * 0.26]} material={mats.stilt} castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.06, 0.24]} />
          </mesh>
        ))}
        {[-0.48, 0.48].map((sx, i) => (
          <mesh key={i} position={[sx, 0.86, 0.02]} rotation={[0.78, 0, 0]} material={mats.stilt} castShadow>
            <boxGeometry args={[0.08, 2.38, 0.1]} />
          </mesh>
        ))}
      </group>

      {/* Steep traditional Khmer pitched clay-tile roof with overhanging eaves */}
      <group position={[0, stiltH + wallH + 0.05, 0]}>
        {/* Gable side triangles */}
        {[-w * 0.5, w * 0.5].map((gx, i) => (
          <mesh key={i} position={[gx, roofH * 0.48, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.wall} castShadow>
            <coneGeometry args={[d * 0.5, roofH, 3]} />
          </mesh>
        ))}
        {/* Front & back roof slopes */}
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[0, roofH * 0.48, s * (d * 0.34)]}
            rotation={[s * 0.66, 0, 0]}
            material={mats.roof}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[w + 1.1, 0.12, d * 0.84]} />
          </mesh>
        ))}
        {/* Decorative timber ridge beam & Khmer gable end finials */}
        <mesh position={[0, roofH + 0.02, 0]} material={mats.trim} castShadow>
          <boxGeometry args={[w + 1.28, 0.16, 0.2]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (w * 0.5 + 0.66), roofH + 0.22, 0]} rotation={[0, 0, -s * 0.3]} material={mats.trim} castShadow>
            <coneGeometry args={[0.1, 0.46, 5]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// stiff pleated fan leaf of Borassus flabellifer: a half disc with pointed tips
const fanLeaf = (() => {
  const sh = new THREE.Shape(); sh.moveTo(0, 0);
  for (let i = 0; i <= 18; i++) { const a = -0.15 + (i / 18) * (Math.PI + 0.3), r = i % 2 ? 1.25 : 0.72; sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  sh.closePath(); return new THREE.ShapeGeometry(sh);
})();

// green verges, grass tufts, stones and lotus-pink blossoms to frame the foreground
export const Greenery: React.FC<{f: number}> = ({f}) => {
  const m = useMemo(() => ({verge: toon('#6f9a3e'), a: toon('#4f8a32'), b: toon('#86b446'), stone: toon('#a99c8c'), bloom: toon('#f28fb0')}), []);
  const r = rng(131);
  const items = Array.from({length: 150}).map(() => {
    const side = r() < 0.5 ? -1 : 1;
    return {x: side * (1.75 + r() * r() * 3.4), z: -3 + r() * 12, s: 0.55 + r() * 0.8, k: r(), p: r() * 6.28};
  });
  return (
    <group>
      {[-4.6, 4.6].map((x) => <mesh key={x} position={[x, 0.008, 2]} rotation={[-Math.PI / 2, 0, 0]} material={m.verge} receiveShadow><planeGeometry args={[4.8, 18]} /></mesh>)}
      {items.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]} scale={t.s}>
          {Array.from({length: 6}).map((_, j) => (
            <group key={j} rotation={[0, j * 1.05 + t.p, 0]}>
              <mesh position={[0.08, 0.17, 0]} rotation={[0, 0, -0.42 + Math.sin(f * 0.05 + t.p + j) * 0.05]} material={j % 2 ? m.a : m.b} castShadow><coneGeometry args={[0.045, 0.42, 4]} /></mesh>
            </group>
          ))}
          {t.k > 0.82 && <mesh position={[0, 0.38, 0]} material={m.bloom}><sphereGeometry args={[0.07, 7, 6]} /></mesh>}
        </group>
      ))}
      {Array.from({length: 26}).map((_, i) => (
        <mesh key={i} position={[(i % 2 ? 1 : -1) * (2.1 + r() * 0.7), 0.04, -2 + r() * 11]} scale={[1, 0.55, 0.8]} material={m.stone} castShadow receiveShadow><dodecahedronGeometry args={[0.07 + r() * 0.1, 0]} /></mesh>
      ))}
    </group>
  );
};

// ---------- Cambodian Sugar Palm Tree (ដើមត្នោត) ----------
export const SugarPalm: React.FC<{tx: TexSet; f: number; pos: [number, number, number]; h?: number; lean?: number; seed?: number}> = ({
  tx, f, pos, h = 11.5, lean = 0.08, seed = 1,
}) => {
  const mats = useMemo(() => ({
    trunk: toon('#ffffff', {map: tx.palmBarkTex}),
    frond: toon('#2f6a2c', {side: THREE.DoubleSide}),
    frondLit: toon('#5b9438', {side: THREE.DoubleSide}),
    fruit: toon('#332428'),
  }), [tx]);

  const segs = 6;
  const sway = Math.sin(f * 0.025 + seed) * 0.025;
  const topX = Math.sin(lean) * h * 0.32;
  const fronds = useMemo(() => {
    const arr: {yaw: number; pitch: number; len: number; lit: boolean}[] = [];
    for (let i = 0; i < 15; i++) {
      const ring = i < 7 ? 0 : 1;
      arr.push({
        yaw: (i / (ring === 0 ? 7 : 8)) * Math.PI * 2 + seed * 0.7 + ring * 0.35,
        pitch: ring === 0 ? 0.55 + (i % 3) * 0.14 : -0.1 + (i % 3) * 0.18,
        len: 1.9 + (i % 2) * 0.35,
        lit: i % 2 === 0,
      });
    }
    return arr;
  }, [seed]);

  return (
    <group position={pos}>
      {/* Slightly curved segmented ringed trunk */}
      {Array.from({length: segs}).map((_, i) => {
        const t0 = i / segs, t1 = (i + 1) / segs;
        const y0 = t0 * h, y1 = t1 * h;
        const x0 = Math.sin(lean) * h * 0.32 * t0 * t0;
        const x1 = Math.sin(lean) * h * 0.32 * t1 * t1;
        const len = Math.hypot(x1 - x0, y1 - y0) + 0.08;
        const ang = -Math.atan2(x1 - x0, y1 - y0);
        const rBot = 0.32 * (1 - t0 * 0.48), rTop = 0.32 * (1 - t1 * 0.48);
        return (
          <mesh key={i} position={[(x0 + x1) * 0.5, (y0 + y1) * 0.5, 0]} rotation={[0, 0, ang]} material={mats.trunk} castShadow receiveShadow>
            <cylinderGeometry args={[rTop, rBot, len, 8]} />
          </mesh>
        );
      })}
      {/* Crown of fan fronds + palm fruit clusters */}
      <group position={[topX, h - 0.15, 0]} rotation={[0, 0, sway]}>
        {[0.25, -0.25].map((fx, i) => (
          <mesh key={i} position={[fx, -0.45, 0.12]} material={mats.fruit} castShadow>
            <sphereGeometry args={[0.24, 8, 8]} />
          </mesh>
        ))}
        {Array.from({length: 22}).map((_, i) => {
          const y = 1 - (i / 21) * 1.55, r = Math.sqrt(1 - y * y), yaw = i * 2.39996 + seed;
          const dir = new THREE.Vector3(Math.cos(yaw) * r, y, Math.sin(yaw) * r);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          return (
            <group key={i} quaternion={q}>
              <mesh position={[0, 0.55, 0]} material={mats.frond}><cylinderGeometry args={[0.025, 0.045, 1.1, 5]} /></mesh>
              <mesh geometry={fanLeaf} position={[0, 1.0, 0]} rotation={[0, i * 1.3, 0]} material={i % 2 ? mats.frondLit : mats.frond} castShadow />
            </group>
          );
        })}
      </group>
    </group>
  );
};

// ---------- Banana Tree Clump (ដើមចេក) ----------
export const BananaClump: React.FC<{f: number; pos: [number, number, number]; scale?: number; seed?: number}> = ({f, pos, scale = 1, seed = 1}) => {
  const mats = useMemo(() => ({
    stem: toon('#6f963d'),
    leaf: toon('#4d8e30', {side: THREE.DoubleSide}),
    leafLt: toon('#70aa3c', {side: THREE.DoubleSide}),
  }), []);
  const sway = Math.sin(f * 0.03 + seed) * 0.035;
  return (
    <group position={pos} scale={scale}>
      <mesh position={[0, 1.05, 0]} material={mats.stem} castShadow receiveShadow>
        <cylinderGeometry args={[0.11, 0.16, 2.1, 8]} />
      </mesh>
      <group position={[0, 2.02, 0]} rotation={[sway, seed, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const yaw = (i / 6) * Math.PI * 2;
          const tilt = 0.72 + (i % 2) * 0.25;
          return (
            <group key={i} rotation={[0, yaw, 0]}>
              <group rotation={[tilt, 0, 0]}>
                <mesh position={[0, 0.78, 0]} rotation={[0.18, 0, 0]} material={i % 2 ? mats.leaf : mats.leafLt} castShadow>
                  <boxGeometry args={[0.36, 1.55, 0.03]} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
};

// ---------- Bamboo Garden Fence (របងឫស្សី) ----------
export const BambooFence: React.FC<{pos: [number, number, number]; len?: number; ry?: number}> = ({pos, len = 6.4, ry = 0}) => {
  const m = useMemo(() => toon('#a58044'), []);
  const posts = Math.max(2, Math.floor(len / 0.45));
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      {Array.from({length: posts}).map((_, i) => {
        const x = -len * 0.5 + (i / (posts - 1)) * len;
        return (
          <mesh key={i} position={[x, 0.52, 0]} material={m} castShadow receiveShadow>
            <cylinderGeometry args={[0.035, 0.04, 1.06 + (i % 2) * 0.08, 6]} />
          </mesh>
        );
      })}
      {[0.32, 0.72].map((hy, i) => (
        <mesh key={i} position={[0, hy, 0.035]} rotation={[0, 0, Math.PI / 2]} material={m} castShadow>
          <cylinderGeometry args={[0.03, 0.03, len + 0.1, 6]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- Khmer Village Welcome Sign ----------
export const VillageSign: React.FC<{tx: TexSet; pos: [number, number, number]; ry?: number}> = ({tx, pos, ry = -0.35}) => {
  const mats = useMemo(() => ({
    post: toon('#4d3221'),
    roof: toon('#ffffff', {map: tx.roofTex}),
    face: toon('#ffffff', {map: tx.villageSignTex}),
  }), [tx]);
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      {[-0.58, 0.58].map((x, i) => (
        <mesh key={i} position={[x, 1.08, 0]} material={mats.post} castShadow receiveShadow>
          <boxGeometry args={[0.1, 2.18, 0.1]} />
        </mesh>
      ))}
      <mesh position={[0, 1.62, 0]} material={mats.post} castShadow receiveShadow>
        <boxGeometry args={[1.38, 0.74, 0.07]} />
      </mesh>
      <mesh position={[0, 1.62, 0.038]} material={mats.face}>
        <planeGeometry args={[1.3, 0.66]} />
      </mesh>
      {/* Cute little pitched tile cap */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 2.18, s * 0.16]} rotation={[s * 0.55, 0, 0]} material={mats.roof} castShadow>
          <boxGeometry args={[1.66, 0.07, 0.42]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- Roadside Grass Tufts ----------
export const GrassTufts: React.FC<{items: [number, number, number][]}> = ({items}) => {
  const m = useMemo(() => toon('#5c8f32', {side: THREE.DoubleSide}), []);
  return (
    <group>
      {items.map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          {[0, 1, 2].map((b) => (
            <mesh key={b} position={[0, 0.16, 0]} rotation={[0.15, (b * Math.PI) / 3, (b - 1) * 0.25]} material={m} castShadow>
              <coneGeometry args={[0.07, 0.36, 4]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

// ---------- Main Village Set ----------
export type VillageProps = {
  f: number; tod: Tod;
  travel?: number;                 // metres the world has rolled toward the camera (riding / walking scenes)
  sky?: 'evening' | 'day' | 'morning';
  hero?: boolean;                  // show the cane cart, stool and village sign
  mirror?: boolean;                // swap left and right for a different layout
};
const SKIES = {day: ['#2f7fd6', '#7fc0f0', '#e4f4ff'], morning: ['#7d8fd0', '#f4b9b0', '#ffeccd']};
const wrap = (z: number, travel: number) => ((((z + travel + 42) % 56) + 56) % 56) - 42;
export const KhmerVillage: React.FC<VillageProps> = ({f, travel = 0, sky = 'evening', hero = true, mirror = false}) => {
  const roll = -travel;   // riding forward (+z) makes the world slide away (-z)
  const tx = useMemo(() => buildTextures(), []);
  useEffect(() => {
    return () => {
      Object.values(tx).forEach((t) => t.dispose());
    };
  }, [tx]);

  const skyTex = useMemo(() => {
    if (sky === 'evening') return tx.skyTex;
    const [c, g] = makeCanvas(8, 512), grad = g.createLinearGradient(0, 0, 0, 512), [a, b, d] = SKIES[sky];
    grad.addColorStop(0.25, a); grad.addColorStop(0.55, b); grad.addColorStop(0.72, d);
    g.fillStyle = grad; g.fillRect(0, 0, 8, 512);
    return finalizeTex(c);
  }, [tx, sky]);
  const roadRepeat = tx.roadTex.repeat.y;
  tx.roadTex.offset.y = (roll * roadRepeat) / 72;
  const mats = useMemo(() => ({
    road: toon('#ffffff', {map: tx.roadTex}),
    shoulder: toon('#877a42'),
    paddy: toon('#ffffff', {map: tx.paddyTex}),
    dike: toon('#7d6c3d'),
    water: new THREE.MeshBasicMaterial({color: '#e6b27f', transparent: true, opacity: 0.72}),
    sky: new THREE.MeshBasicMaterial({map: skyTex, side: THREE.BackSide, fog: false}),
    sun: new THREE.MeshBasicMaterial({color: '#fff2c2', fog: false}),
    sunHalo: new THREE.MeshBasicMaterial({map: tx.glowTex, color: '#ffbb6b', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}),
    hills: new THREE.MeshBasicMaterial({color: '#8f6c88', fog: true}),
    pole: toon('#6c645c'),
    wire: new THREE.MeshBasicMaterial({color: '#2c2428'}),
  }), [tx, skyTex]);

  // Deterministic grass tufts along both shoulders of the red dirt road
  const grassItems = useMemo<[number, number, number][]>(() => {
    const r = rng(108), out: [number, number, number][] = [];
    for (let i = 0; i < 42; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (2.65 + r() * 1.15);
      const z = 8 - r() * 24;
      out.push([x, z, 0.7 + r() * 0.75]);
    }
    return out;
  }, []);

  // Sugar palms scattered naturally across midground yards & background rice paddies
  const palms: [number, number, number, number, number][] = [
    [-9.2, -5.8, 12.6, 0.14, 1],
    [-4.1, -13.5, 13.8, -0.1, 2],
    [1.8, -18.5, 14.5, 0.12, 3],
    [9.4, -10.2, 12.2, -0.15, 4],
    [-12.5, -19.0, 15.0, 0.08, 5],
    [13.2, -23.0, 14.2, -0.12, 6],
    [-1.2, -31.0, 16.0, 0.06, 7],
    [-8.5, -34.0, 15.4, -0.09, 8],
    [7.4, -36.0, 15.6, 0.14, 9],
  ];

  // Sagging wire curve between poles
  const wireGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      pts.push(new THREE.Vector3(THREE.MathUtils.lerp(4.4, 5.2, t), 5.6 - Math.sin(t * Math.PI) * 0.55, THREE.MathUtils.lerp(4.5, -12.0, t)));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.02, 4, false);
  }, []);

  return (
    <group scale={[mirror ? -1 : 1, 1, 1]}>
      {/* Painted golden-hour evening sky cylinder (NOINK so ink pass never outlines sky) */}
      <mesh position={[0, 32, -10]} material={mats.sky} layers={NOINK}>
        <cylinderGeometry args={[175, 175, 120, 36, 1, true]} />
      </mesh>
      <group position={[0, 0, (((roll % 12) + 12) % 12)]}><Greenery f={f} /></group>
      <group position={[0, 0, ((((roll % 12) + 12) % 12)) - 12]}><Greenery f={f} /></group>
      {/* Low glowing sunset disc & soft warm halo visible beyond the sugar palms */}
      {sky === 'evening' && <group position={[-12, 14.5, -96]}>
        <mesh material={mats.sun} layers={NOINK}>
          <circleGeometry args={[6.2, 32]} />
        </mesh>
        <mesh position={[0, 0, 0.6]} material={mats.sunHalo} layers={NOINK}>
          <planeGeometry args={[48, 48]} />
        </mesh>
      </group>}
      {/* Distant misty hills */}
      {[-34, -8, 22, 52].map((hx, i) => (
        <mesh key={i} position={[hx, -0.5, -92 - (i % 2) * 8]} material={mats.hills} layers={NOINK}>
          <coneGeometry args={[28 + (i % 3) * 8, 9 + (i % 2) * 5, 12]} />
        </mesh>
      ))}

      {/* Base ground plane (rice paddy field extending to the horizon) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -28]} material={mats.paddy} receiveShadow>
        <planeGeometry args={[180, 140]} />
      </mesh>
      {/* Golden-sunset reflective water strips in flooded rice paddies */}
      {[[-16, -26, 20, 14], [18, -32, 24, 16], [-18, -48, 26, 16], [12, -52, 22, 14]].map(([wx, wz, ww, wd], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[wx, -0.03, wz]} material={mats.water} layers={NOINK}>
          <planeGeometry args={[ww, wd]} />
        </mesh>
      ))}
      {/* Raised earthen paddy dikes (ភ្លឺស្រែ) */}
      {[-12, -26, -42].map((dz, i) => (
        <mesh key={i} position={[0, 0.04, dz]} material={mats.dike} receiveShadow>
          <boxGeometry args={[96, 0.14, 0.55]} />
        </mesh>
      ))}

      {/* Red-laterite dirt village road running from foreground toward the horizon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -18]} material={mats.road} receiveShadow>
        <planeGeometry args={[5.8, 72]} />
      </mesh>
      {/* Grassy shoulders */}
      {[-4.2, 4.2].map((sx, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[sx, -0.015, -18]} material={mats.shoulder} receiveShadow>
          <planeGeometry args={[3.2, 72]} />
        </mesh>
      ))}
      <GrassTufts items={grassItems.map(([x, z, k]): [number, number, number] => [x, wrap(z, roll), k])} />

      {/* FOREGROUND: Hero sugarcane juice cart & roadside plastic stool */}
      {hero && <>
      <SugarcaneCart tx={tx} f={f} pos={[1.15, 0, 5.2]} ry={-0.18} />
      <PlasticStool pos={[-1.18, 0, 5.25]} color="#286fa3" />
      </>}

      {/* MIDGROUND: Traditional wooden stilt houses, bamboo fence, banana trees, village sign */}
      <StiltHouse tx={tx} f={f} pos={[-5.8, 0, wrap(-2.5, roll)]} ry={0.42} w={5.6} d={4.1} warmWindow />
      <StiltHouse tx={tx} f={f} pos={[6.9, 0, wrap(-6.5, roll)]} ry={-0.38} w={5.2} d={3.9} warmWindow />
      <BambooFence pos={[-3.3, 0, wrap(1.4, roll)]} len={5.4} ry={0.08} />
      {hero && <VillageSign tx={tx} pos={[3.8, 0, wrap(1.1, roll)]} ry={-0.36} />}
      <BananaClump f={f} pos={[-3.6, 0, wrap(-5.6, roll)]} scale={1.08} seed={1.2} />
      <BananaClump f={f} pos={[-8.8, 0, wrap(0.8, roll)]} scale={0.95} seed={2.5} />
      <BananaClump f={f} pos={[4.8, 0, wrap(-3.2, roll)]} scale={1.0} seed={3.1} />

      {/* Utility poles & dipping line */}
      {[[4.4, 4.5], [5.2, -12.0]].map(([px, pz], i) => (
        <group key={i} position={[px, 0, wrap(pz, roll)]}>
          <mesh position={[0, 3.0, 0]} material={mats.pole} castShadow>
            <cylinderGeometry args={[0.09, 0.12, 6.0, 8]} />
          </mesh>
          <mesh position={[-0.18, 5.65, 0]} material={mats.pole}>
            <boxGeometry args={[0.9, 0.1, 0.1]} />
          </mesh>
        </group>
      ))}
      <mesh geometry={wireGeo} material={mats.wire} />

      {/* BACKGROUND: Iconic Cambodian sugar palm grove */}
      {palms.map(([x, z, h, lean, seed], i) => (
        <SugarPalm key={i} tx={tx} f={f} pos={[x, 0, wrap(z, roll)]} h={h} lean={lean} seed={seed} />
      ))}
    </group>
  );
};
