import { mkdir, writeFile } from "node:fs/promises";

const sampleRate = 44100;
const output = new URL("../public/sfx/", import.meta.url);
await mkdir(output, { recursive: true });

function wavBuffer(duration, sampleFn) {
  const count = Math.floor(sampleRate * duration);
  const data = Buffer.alloc(count * 2);
  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    const value = Math.max(-1, Math.min(1, sampleFn(t, i, count)));
    data.writeInt16LE(Math.round(value * 32767), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

const noise = (i) => {
  let x = (i + 1) * 0x6D2B79F5;
  x = Math.imul(x ^ (x >>> 15), x | 1);
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
  return ((x ^ (x >>> 14)) >>> 0) / 2147483648 - 1;
};

const files = {
  "whoosh.wav": wavBuffer(0.72, (t, i, n) => {
    const p = t / 0.72;
    const env = Math.sin(Math.PI * p) ** 1.7;
    const sweep = Math.sin(2 * Math.PI * (170 + 950 * p) * t);
    return (noise(i) * 0.62 + sweep * 0.38) * env * 0.48;
  }),
  "pop.wav": wavBuffer(0.24, (t) => {
    const env = Math.exp(-t * 20);
    return (Math.sin(2 * Math.PI * (220 + 680 * Math.exp(-t * 12)) * t) * 0.72 +
      Math.sin(2 * Math.PI * 1450 * t) * 0.16) * env * 0.62;
  }),
  "impact.wav": wavBuffer(0.9, (t, i) => {
    const low = Math.sin(2 * Math.PI * (48 + 90 * Math.exp(-t * 8)) * t);
    const crack = noise(i) * Math.exp(-t * 32);
    const tail = Math.sin(2 * Math.PI * 58 * t) * Math.exp(-t * 5);
    return (low * Math.exp(-t * 7) * 0.8 + crack * 0.22 + tail * 0.28) * 0.8;
  }),
};

for (const [name, buffer] of Object.entries(files)) {
  await writeFile(new URL(name, output), buffer);
  console.log(`Generated public/sfx/${name} (${buffer.length} bytes)`);
}
