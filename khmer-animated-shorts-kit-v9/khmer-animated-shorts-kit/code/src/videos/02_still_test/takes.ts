// Still test camera takes: 3 crisp reference frames (wide, full-body, close-up face).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  // Sugarcane juice cart bounds centered at [1.15, 1.25, 5.2]
  cart: [[1.15, 1.25, 5.2], [0.85, 1.35, 0.55]],
};

export const TAKES: Take[] = [
  {
    name: 'wide',
    why: 'establishing wide: 3 depth layers across evening Khmer village road, cart, vendor, stilt houses, rice paddies and sugar palms',
    keys: [K(R.wide, ['srey_ampov', 'prop:cart'], 'FS', -10, 5, 48, {sy: -0.05, dof: 5})],
  },
  {
    name: 'full',
    why: 'full-body check: srey_ampov head to wedge shoes with black outline beside sugarcane cart',
    keys: [K(R.full, 'srey_ampov', 'FS', 6, 4, 42, {sy: -0.04, dof: 7})],
  },
  {
    name: 'closeup',
    why: 'close-up face check: head, sculpted Khmer bun, frangipani flower, earrings, krama and warm smile',
    keys: [K(R.closeup, 'srey_ampov', 'ECU', 8, 2, 34, {sy: 0.02, dof: 18})],
  },
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
