// Still test camera takes: 3 crisp reference frames (wide, full-body, close-up face).
import {shot} from '../../engine/camera/shots';
import {type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  // Sugarcane juice cart bounds centered at [1.15, 1.25, 5.2]
  cart: [[1.15, 1.25, 5.2], [0.85, 1.35, 0.55]],
};

export const TAKES: Take[] = [
  {name: 'ride', keys: [shot('FS.left.push_in', R.ride, 'srey_ampov')]},
  {name: 'talk', keys: [shot('MS.front.snap_in', R.talk, 'srey_ampov'), shot('CU.right.push_in', R.talk + 1.6, 'srey_ampov')]},
  {name: 'dance', keys: [shot('FS.low.arc_left', R.dance, 'srey_ampov')]},
  {name: 'shock', keys: [shot('CU.front.dutch', R.shock, 'srey_ampov')]},
];

export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
