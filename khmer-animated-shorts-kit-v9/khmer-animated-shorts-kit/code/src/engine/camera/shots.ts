// Named camera setups: '<SIZE>.<angle>.<move>', e.g. shot('CU.left.push_in', R.scene2, 'dara').
import {U, type Setup, type Size} from './takes_api';

export const SIZES: Size[] = ['ECU', 'CU', 'MCU', 'MS', 'FS', 'WS', 'EWS'];
export const ANGLES = {
  front: [0, 4, 38], left: [-26, 4, 38], right: [26, 4, 38], side_left: [-58, 5, 36], side_right: [58, 5, 36],
  low: [8, -9, 46], low_hero: [-18, -12, 54], high: [-10, 22, 40], bird: [0, 48, 42], long_lens: [12, 3, 24], wide_lens: [-8, 2, 62],
} satisfies Record<string, [number, number, number]>;
export const MOVES = {
  still: {push: 1}, push_in: {push: 1.14, ease: 'io'}, pull_out: {push: 0.87, ease: 'io'}, snap_in: {push: 1.05, settle: [0.28, 0.22]},
  arc_left: {arc: -22}, arc_right: {arc: 22}, crane_up: {crane: 14}, crane_down: {crane: -12},
  dutch: {roll: 8, push: 1.06}, roll_over: {roll: -10, roll1: 10}, zoom_in: {fov1: 26}, zoom_out: {fov1: 58},
} satisfies Record<string, Partial<Setup>>;

export type ShotName = `${Size}.${keyof typeof ANGLES}.${keyof typeof MOVES}`;

export function shot(name: ShotName, at: number, sub: string | string[], extra: Partial<Setup> = {}): Setup {
  const [size, angle, move] = name.split('.') as [Size, keyof typeof ANGLES, keyof typeof MOVES];
  const [az, el, fov] = ANGLES[angle];
  return U(at, sub, size, az, el, fov, {...(MOVES[move] as Partial<Setup>), ...extra});
}
