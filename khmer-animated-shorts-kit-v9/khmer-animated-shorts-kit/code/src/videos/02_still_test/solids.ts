// Solid bounding boxes for collision and framing checkers (order: [x0, x1, y0, y1, z0, z1, name]).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  // Sugarcane juice cart at [1.15, 0, 5.2], footprint ~1.40 x 0.78, height ~2.35
  [0.45, 1.85, 0, 2.35, 4.81, 5.59, 'sugarcane cart'],
  // Sugarcane basket at [2.12, 0, 5.25]
  [1.86, 2.38, 0, 0.72, 5.0, 5.5, 'sugarcane basket'],
  // Plastic stool at [-1.18, 0, 5.25]
  [-1.36, -1.0, 0, 0.46, 5.07, 5.43, 'plastic stool'],
  // Village welcome sign at [3.8, 0, 1.1]
  [3.1, 4.5, 0, 2.45, 0.85, 1.35, 'village sign'],
  // Left stilt house at [-5.8, 0, -2.5]
  [-9.1, -2.5, 0, 5.9, -5.2, 0.2, 'stilt house left'],
  // Right stilt house at [6.9, 0, -6.5]
  [3.9, 9.9, 0, 5.6, -9.0, -4.0, 'stilt house right'],
];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
