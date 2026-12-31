// Still test timeline: 3 static inspection beats (wide, full, closeup) at 30 fps.
export const FPS = 30;
export const OLD_TOTAL = 180;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {wide: 0, full: 60, closeup: 120};
export const SHOT_REAL: Record<string, number> = {wide: 0, full: 2, closeup: 4};
export const WORDS_REAL = WORDS;
export const END_REAL = 6.0;
export const VOICE_END = 6.0;
export const WARP: [number, number][] = [[0, 0], [6, 6]];
export const warp = (t: number) => t;
