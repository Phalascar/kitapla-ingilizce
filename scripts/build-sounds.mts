// Uygulamanın küçük ses efektlerini (doğru, yanlış, seri, ders bitti, sandık, dokunma)
// kodla sentezler: dışarıdan ses dosyası indirmeye ya da lisansa gerek yok.
// Çıktı: assets/sounds/*.wav (16 bit, mono, 22 050 Hz). Çalıştırma: npm run sounds
import { writeFileSync } from 'node:fs';

const RATE = 22050;

type Tone = { f: number; t: number; d: number; v?: number; to?: number; wave?: 'sine' | 'tri' | 'square' };

/** Notaları üst üste koyup tek bir dalga üretir. */
function render(tones: Tone[], length: number, gain = 0.8): Float32Array {
  const out = new Float32Array(Math.ceil(length * RATE));
  for (const { f, t, d, v = 1, to, wave = 'sine' } of tones) {
    const start = Math.floor(t * RATE);
    const n = Math.floor(d * RATE);
    let phase = 0;
    for (let i = 0; i < n && start + i < out.length; i++) {
      const x = i / n;
      const freq = to ? f + (to - f) * x : f;
      phase += (2 * Math.PI * freq) / RATE;
      // yumuşak başlangıç, üstel sönüm
      const env = Math.min(1, i / (0.004 * RATE)) * Math.exp(-4.2 * x);
      const s =
        wave === 'sine'
          ? Math.sin(phase) + 0.25 * Math.sin(2 * phase) + 0.08 * Math.sin(3 * phase)
          : wave === 'tri'
            ? (2 / Math.PI) * Math.asin(Math.sin(phase))
            : Math.tanh(3 * Math.sin(phase)) * 0.6;
      out[start + i] += s * env * v;
    }
  }
  // tepe değerine göre normalleştir
  let peak = 0;
  for (const s of out) peak = Math.max(peak, Math.abs(s));
  if (peak > 0) for (let i = 0; i < out.length; i++) out[i] = (out[i] / peak) * gain;
  return out;
}

function wav(samples: Float32Array): Buffer {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

const note = (n: string) => {
  // C4 = 261.63 Hz; "E6" gibi
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const m = /^([A-G]#?)(\d)$/.exec(n)!;
  const semis = names.indexOf(m[1]) + (Number(m[2]) - 4) * 12;
  return 261.63 * 2 ** (semis / 12);
};

const SOUNDS: Record<string, Float32Array> = {
  // doğru: yükselen iki tatlı nota ("dın-dın")
  correct: render(
    [
      { f: note('E6'), t: 0, d: 0.18, v: 0.8 },
      { f: note('A6'), t: 0.09, d: 0.32, v: 1 },
    ],
    0.45,
    0.7,
  ),
  // yanlış: alçak, yumuşak "bonk"
  wrong: render(
    [
      { f: 196, to: 150, t: 0, d: 0.28, wave: 'tri', v: 1 },
      { f: 147, to: 120, t: 0.05, d: 0.3, wave: 'tri', v: 0.6 },
    ],
    0.38,
    0.55,
  ),
  // seri: hızlı parıltılı arpej
  combo: render(
    ['C6', 'E6', 'G6', 'C7', 'E7'].map((n, i) => ({ f: note(n), t: i * 0.055, d: 0.22, v: 0.8 })),
    0.5,
    0.6,
  ),
  // ders bitti: küçük zafer melodisi
  complete: render(
    [
      ...['C5', 'E5', 'G5'].map((n, i) => ({ f: note(n), t: i * 0.12, d: 0.25, v: 0.8 })),
      { f: note('C6'), t: 0.36, d: 0.9, v: 1 },
      { f: note('E5'), t: 0.36, d: 0.9, v: 0.5 },
      { f: note('G5'), t: 0.36, d: 0.9, v: 0.5 },
    ],
    1.3,
    0.7,
  ),
  // sandık: yukarı kayan sihirli ses + parıltı
  chest: render(
    [
      { f: 400, to: 1400, t: 0, d: 0.35, wave: 'tri', v: 0.6 },
      ...['G6', 'C7', 'E7', 'G7'].map((n, i) => ({ f: note(n), t: 0.3 + i * 0.07, d: 0.3, v: 0.7 })),
    ],
    0.85,
    0.6,
  ),
  // dokunma: kısa "pıt"
  tap: render([{ f: 880, to: 660, t: 0, d: 0.05, v: 1 }], 0.06, 0.35),
};

for (const [name, samples] of Object.entries(SOUNDS)) {
  const file = `assets/sounds/${name}.wav`;
  writeFileSync(file, wav(samples));
  console.log(file, `${(samples.length / RATE).toFixed(2)} sn`);
}
