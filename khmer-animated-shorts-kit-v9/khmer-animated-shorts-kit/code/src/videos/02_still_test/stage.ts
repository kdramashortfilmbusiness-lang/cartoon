// Still test staging: our brand-new Khmer sugarcane vendor ('srey_ampov') beside her cart.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import type {PersonP} from '../../engine/chars/rig';
import type {V3} from '../../engine/core/clock';

export {TOTAL, shotAt};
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
  switch (s.name) {
    case 'wide':
      P.push({who: 'srey_ampov', p: [-0.35, 0, 5.45], act: 'present', expr: 'happy', gaze: 'cam', lf: 18, seed: 7});
      break;
    case 'full':
      P.push({who: 'srey_ampov', p: [-0.35, 0, 5.45], act: 'wave', expr: 'happy', gaze: 'cam', lf: 14, seed: 7});
      break;
    case 'closeup':
      P.push({who: 'srey_ampov', p: [-0.35, 0, 5.45], act: 'idle', expr: 'proud', gaze: 'cam', lf: 20, seed: 7});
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
