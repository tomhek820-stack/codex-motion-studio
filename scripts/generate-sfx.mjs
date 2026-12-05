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
// A quiet, deterministic stereo-like synth bed rendered as mono 16-bit PCM.
const ambientDuration = 45;
let lowState = 0;
const ambient = wavBuffer(ambientDuration, (t, i) => {
  const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.72 * t);
  const chord = Math.sin(2 * Math.PI * 55 * t) * 0.42 +
    Math.sin(2 * Math.PI * 82.41 * t) * 0.24 +
    Math.sin(2 * Math.PI * 110 * t) * 0.18 +
    Math.sin(2 * Math.PI * 164.81 * t) * 0.10;
  lowState += (noise(i) * 0.018 - lowState) * 0.018;
  const fade = Math.min(1, t / 1.8, (ambientDuration - t) / 2.2);
  return (chord * (0.52 + pulse * 0.12) + lowState * 0.18) * Math.max(0, fade) * 0.32;
});
const files = {
  "ambient-bed.wav": ambient,
  "impact.wav": wavBuffer(0.9, (t, i) => {
    const low = Math.sin(2 * Math.PI * (48 + 90 * Math.exp(-t * 8)) * t);
    return (low * Math.exp(-t * 7) * .8 + noise(i) * Math.exp(-t * 32) * .22 +
      Math.sin(2 * Math.PI * 58 * t) * Math.exp(-t * 5) * .28) * .8;
  }),
  "whoosh.wav": wavBuffer(.72, (t, i) => {
    const p = t / .72, env = Math.sin(Math.PI * p) ** 1.7;
    return (noise(i) * .62 + Math.sin(2 * Math.PI * (170 + 950 * p) * t) * .38) * env * .48;
  }),
  "pop.wav": wavBuffer(.24, (t) => {
    const env = Math.exp(-t * 20);
    return (Math.sin(2 * Math.PI * (220 + 680 * Math.exp(-t * 12)) * t) * .72 +
      Math.sin(2 * Math.PI * 1450 * t) * .16) * env * .62;
  }),
  "keyboard.wav": wavBuffer(.55, (t, i) => {
    const pulse = Math.pow(Math.max(0, Math.sin(2 * Math.PI * 13 * t)), 18);
    return (noise(i) * .5 + Math.sin(2 * Math.PI * 1850 * t) * .5) * pulse * Math.exp(-t * 1.4) * .5;
  }),
  "click.wav": wavBuffer(.12, (t, i) => (noise(i) * .55 + Math.sin(2 * Math.PI * 1250 * t) * .45) * Math.exp(-t * 42) * .62),
  "chime.wav": wavBuffer(1.15, (t) => {
    const env = Math.exp(-t * 2.8);
    return (Math.sin(2 * Math.PI * 880 * t) * .55 + Math.sin(2 * Math.PI * 1320 * t) * .3 +
      Math.sin(2 * Math.PI * 1760 * t) * .15) * env * .48;
  }),
};
for (const [name, buffer] of Object.entries(files)) {
  await writeFile(new URL(name, output), buffer);
  console.log("Generated public/sfx/" + name + " (" + buffer.length + " bytes)");
}
