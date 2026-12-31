// Lip-sync from the real voice file: one loudness value (0..1) per video frame.
import {getAudioData} from '@remotion/media-utils';

export const voice: {levels: number[] | null; frame: number} = {levels: null, frame: 0};

export async function loadVoice(src: string, fps = 30) {
  const a = await getAudioData(src), w = a.channelWaveforms[0], n = a.sampleRate / fps;
  const rms = Array.from({length: Math.ceil(w.length / n)}, (_, i) => {
    const q = w.subarray(Math.floor(i * n), Math.floor((i + 1) * n));
    let s = 0; for (let j = 0; j < q.length; j++) s += q[j] * q[j];
    return Math.sqrt(s / Math.max(1, q.length));
  });
  const top = [...rms].sort((x, y) => x - y)[Math.floor(rms.length * 0.95)] || 1;
  voice.levels = rms.map((v) => Math.min(1, v / top));
}

/** mouth shape for the current frame, or null when there is no voice file */
export function voiceViseme(): 'M' | 'A' | 'E' | 'O' | null {
  if (!voice.levels) return null;
  const l = voice.levels[voice.frame] ?? 0, k = Math.floor(voice.frame / 3);
  if (l < 0.14) return 'M';
  if (l < 0.4) return 'E';
  return l < 0.7 || k % 3 === 0 ? 'O' : 'A';
}
