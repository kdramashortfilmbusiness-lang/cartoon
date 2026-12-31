// Still test staging: our brand-new Khmer sugarcane vendor ('srey_ampov') beside her cart.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import type {PersonP} from '../../engine/chars/rig';
import type {V3} from '../../engine/core/clock';

import {registerMotion} from '../../engine/core/motions';
export {TOTAL, shotAt};
// a motion invented for this story: paddling a boat
registerMotion('row_boat', (p, t) => { const u = Math.sin(t * Math.PI * 2); p.aL = [0.8 + 0.5 * u, 1.1, 0]; p.aR = [0.8 + 0.5 * u, 1.1, 0]; p.lean += 0.14 * u; });
export type Stage = {
  people: PersonP[];
  carts: {p: V3; ry: number; sc?: number}[];
  extra: string[];
  cars: {p: V3; ry: number; col: string}[];
  meters: {p: V3}[];
  things: {table?: {p: V3}; horse?: {p: V3}};
  clock: number;
  nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f);
  const P: PersonP[] = [];
  const at: V3 = [-0.35, 0, 5.45], lf = s.lf;
  switch (s.name) {
    case 'ride':
      P.push({who: 'srey_ampov', p: at, motion: 'row_boat', expr: 'happy', gaze: 'cam', lf, seed: 7});
      break;
    case 'talk':
      P.push({who: 'srey_ampov', p: at, act: 'talk', talk: true, expr: 'happy', gaze: 'cam', lf, seed: 7});
      break;
    case 'dance':
      P.push({who: 'srey_ampov', p: at, motion: 'dance_khmer', expr: 'closed', gaze: 'cam', lf, seed: 7});
      break;
    case 'shock':
      P.push({who: 'srey_ampov', p: at, motion: 'head_hold', expr: 'shock', gaze: 'cam', talk: true, lf, seed: 7});
      break;
  }
  autoGaze(P, []);
  return {
    people: P,
    carts: [],
    extra: ['outdoor'],
    cars: [],
    meters: [],
    things: {},
    clock: 17.5,
    nStoryCars: 0,
  };
}
