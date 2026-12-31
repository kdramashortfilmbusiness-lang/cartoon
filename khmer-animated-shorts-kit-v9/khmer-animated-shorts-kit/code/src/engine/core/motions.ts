// Layered body motions. Use on any person: {motion: 'laugh'} or {motion: ['dance_khmer', 'nod']}.
// Arm = [shoulder, elbow, wrist] (front view: + = out/up). Leg = [hip, knee, ankle, lift 0..1].
import type {Pose} from '../chars/rig';

const S = Math.sin, A = Math.abs, PI2 = Math.PI * 2;
const pos = (v: number) => Math.max(0, v);
type M = (p: Pose, t: number, k: number) => void;
const arms = (p: Pose, l: [number, number, number], r: [number, number, number] = l) => { p.aL = [...l]; p.aR = [...r]; };

export const MOTIONS = {
  nod: (p, t, k) => { p.hy += 0.025 * k * S(t * PI2 * 2); },
  shake_head: (p, t, k) => { p.turn = 0.7 * k * S(t * PI2 * 2.2); p.look = p.turn; },
  tilt_think: (p, t, k) => { p.hd += 0.22 * k; p.lookY = -0.6; p.aR = [0.5, 2.3, 0]; },
  look_around: (p, t) => { p.turn = 0.8 * S(t * PI2 * 0.45); p.look = S(t * PI2 * 0.45 + 0.6); },
  look_up: (p) => { p.lookY = -1; p.hy += 0.03; },
  look_down: (p) => { p.lookY = 1; p.hy -= 0.04; p.lean += 0.06; },
  double_take: (p, t) => { p.turn = t < 0.35 ? -0.7 : t < 0.55 ? 0.3 : -0.9; p.look = p.turn; },
  laugh: (p, t, k) => { p.y += 0.03 * k * A(S(t * PI2 * 3)); p.tilt += 0.05 * k * S(t * PI2 * 3); p.tsy *= 1 + 0.04 * S(t * PI2 * 6); },
  cry: (p, t) => { arms(p, [0.35, 2.4, 0]); p.hy -= 0.04; p.sh = 0.02 * A(S(t * PI2 * 4)); },
  sigh: (p, t) => { const u = pos(S(Math.min(t, 1.6) * PI2 / 1.6)); p.tsy *= 1 + 0.07 * u; p.sh += 0.03 * u; p.lean += 0.08 * (1 - u); },
  shiver: (p, t, k) => { p.x += 0.012 * k * S(t * PI2 * 11); arms(p, [0.1, 2.2, 0]); },
  jump: (p, t, k) => { const u = A(S(t * PI2 * 0.9)); p.y += 0.34 * k * u; p.sq *= 0.94 + 0.12 * u; p.lL = [0.2 * u, -0.5 * u, 0, 0]; p.lR = [0.2 * u, -0.5 * u, 0, 0]; },
  hop_scared: (p, t) => { p.y += t < 0.5 ? 0.45 * S(t * PI2) : 0; arms(p, [1.9, 0.9, 0]); p.hL = p.hR = 'open'; },
  cheer_both: (p, t) => { arms(p, [2.5 + 0.2 * S(t * PI2 * 3), 0.4, 0]); p.hL = p.hR = 'open'; p.y += 0.05 * A(S(t * PI2 * 3)); },
  clap: (p, t) => { const u = A(S(t * PI2 * 3)); arms(p, [0.45 - 0.25 * u, 1.7 + 0.3 * u, 0]); p.hL = p.hR = 'open'; },
  wave_big: (p, t) => { p.aR = [2.3 + 0.35 * S(t * PI2 * 2.4), 0.6 + 0.4 * S(t * PI2 * 2.4), 0]; p.hR = 'open'; },
  wave_both: (p, t) => { const u = S(t * PI2 * 2); arms(p, [2.3 + 0.35 * u, 0.5, 0], [2.3 - 0.35 * u, 0.5, 0]); p.hL = p.hR = 'open'; },
  facepalm: (p) => { p.aR = [0.7, 2.6, 0]; p.hR = 'open'; p.hy -= 0.03; },
  head_hold: (p, t) => { arms(p, [2.0, 2.2, 0]); p.tilt += 0.06 * S(t * PI2 * 2); },
  belly_hold: (p) => { arms(p, [0.15, 1.9, 0]); p.lean += 0.1; },
  eat: (p, t) => { p.aR = [0.45, 2.35 + 0.2 * S(t * PI2 * 2), 0]; p.hy += 0.008 * S(t * PI2 * 4); },
  drink: (p, t) => { p.aR = [0.55, 2.4, 0]; p.hd -= 0.18 * pos(S(t * PI2 * 0.6)); },
  phone: (p) => { p.aR = [0.9, 2.5, 0]; p.hd += 0.1; },
  stir: (p, t) => { p.aR = [0.5 + 0.2 * S(t * PI2 * 1.6), 1.2 + 0.3 * Math.cos(t * PI2 * 1.6), 0]; },
  fan_self: (p, t) => { p.aR = [0.55, 2.0 + 0.45 * S(t * PI2 * 4), 0]; p.hR = 'open'; p.sweat = 1; },
  call_out: (p, t) => { arms(p, [0.7, 2.5, 0]); p.lean += 0.08; p.y += 0.015 * A(S(t * PI2 * 2)); },
  beg: (p, t) => { arms(p, [0.35, 1.9 + 0.1 * S(t * PI2 * 2), 0]); p.hL = p.hR = 'open'; p.lean += 0.12; },
  sompeah: (p) => { arms(p, [0.3, 2.05, 0]); p.hL = p.hR = 'open'; p.hy -= 0.02; },
  flex_arms: (p, t) => { arms(p, [1.55, 1.9 + 0.15 * S(t * PI2 * 2), 0]); },
  stomp: (p, t) => { const u = S(t * PI2 * 2.2); p.lL[3] = 0.45 * pos(u); p.lR[3] = 0.45 * pos(-u); arms(p, [0.5, 1.4, 0]); },
  run_place: (p, t) => { const u = S(t * PI2 * 3); p.lL[3] = 0.6 * pos(u); p.lR[3] = 0.6 * pos(-u); arms(p, [0.3 + 0.3 * u, 1.6, 0], [0.3 - 0.3 * u, 1.6, 0]); p.y += 0.04 * A(u); },
  tiptoe: (p, t) => { p.y += 0.05 + 0.02 * S(t * PI2 * 2); p.lL[3] = 0.2 * pos(S(t * PI2)); p.lR[3] = 0.2 * pos(-S(t * PI2)); },
  dance_khmer: (p, t) => { const u = S(t * PI2 * 0.8); arms(p, [1.15 + 0.35 * u, 1.2, 0.8], [1.15 - 0.35 * u, 1.2, 0.8]); p.hL = p.hR = 'open'; p.x += 0.06 * u; p.tilt += 0.1 * u; p.y += 0.02 * A(u); },
  dance_party: (p, t) => { const u = S(t * PI2 * 2); arms(p, [1.4 + 0.9 * u, 1.0, 0], [1.4 - 0.9 * u, 1.0, 0]); p.x += 0.09 * u; p.y += 0.07 * A(u); p.tilt -= 0.12 * u; },
  wobble: (p, t, k) => { p.lean += 0.2 * k * S(t * PI2 * 1.3); p.tilt += 0.18 * k * S(t * PI2 * 1.3 + 1); arms(p, [1.3 + 0.5 * S(t * PI2 * 2.6), 0.3, 0]); },
  fall_back: (p, t) => { const u = Math.min(1, t / 0.45); p.tilt += 1.45 * u * u; p.y -= 0.12 * u; arms(p, [2.2, 0.3, 0]); },
  ride_moto: (p, t) => { arms(p, [0.75, 0.7, 0]); p.y += 0.012 * S(t * PI2 * 6); p.hy += 0.006 * S(t * PI2 * 6 - 1); p.hat += 0.02 * S(t * PI2 * 5); },
  ride_scared: (p, t) => { arms(p, [0.9, 0.5, 0]); p.lean -= 0.15; p.x += 0.02 * S(t * PI2 * 9); p.sweat = 1; },
  proud_chest: (p, t) => { arms(p, [0.5, 1.6, 0]); p.tsy *= 1.06; p.hd -= 0.08; },
} satisfies Record<string, M>;

export type MotionName = keyof typeof MOTIONS | (string & {});
const REGISTRY: Record<string, M> = {...MOTIONS};
/** episodes add their own story-specific motions: registerMotion('row_boat', (p, t) => {...}) */
export function registerMotion(name: string, fn: M) { REGISTRY[name] = fn; }

export function applyMotion(p: Pose, names: MotionName | MotionName[], t: number, amp = 1) {
  for (const n of Array.isArray(names) ? names : [names]) { const fn = REGISTRY[n]; if (!fn) throw new Error('unknown motion: ' + n); fn(p, t, amp); }
}
