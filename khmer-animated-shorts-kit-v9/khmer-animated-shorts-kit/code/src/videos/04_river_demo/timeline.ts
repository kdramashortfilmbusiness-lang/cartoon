// Demo: 10 s showing riding, lip-sync from a voice file, motions and named shots.
export const FPS = 30;
export const OLD_TOTAL = 300;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {ride: 0, talk: 90, dance: 180, shock: 240};
export const SHOT_REAL: Record<string, number> = {ride: 0, talk: 3, dance: 6, shock: 8};
export const WORDS_REAL = WORDS;
export const END_REAL = 10;
export const VOICE_END = 10;
export const WARP: [number, number][] = [[0, 0], [10, 10]];
export const warp = (t: number) => t;
