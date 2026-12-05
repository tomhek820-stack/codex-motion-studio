import { readFile, writeFile, access, mkdir } from "node:fs/promises";

const fallback = [
  { start: 0, end: 5.5, text: "في عالم يتسارع فيه كل شيء، لم تعد التقنية مجرد أدوات، بل أصبحت فرصاً تصنع المستقبل" },
  { start: 5.5, end: 11, text: "في أبو محمد تك، نقترب من أحدث الأجهزة" },
  { start: 11, end: 20, text: "ونكشف كيف يحوّل الذكاء الاصطناعي البيانات إلى أفكار وحلول ذكية" },
  { start: 20, end: 29, text: "ونأخذك إلى عالم البرمجة، من كتابة أول سطر، حتى بناء تطبيقات حقيقية" },
  { start: 29, end: 38, text: "ستجد شروحات واضحة، وتجارب عملية، وأدوات تختصر وقتك وتفتح أمامك آفاقاً جديدة" },
  { start: 38, end: 41, text: "إن كنت تحب المعرفة وصناعة المستقبل، فأنت في المكان الصحيح" },
  { start: 41, end: 45, text: "اشترك في أبو محمد تك، وفعّل الجرس، ولنكتشف التقنية معاً" },
];

const parseSrt = (raw) => {
  const blocks = raw.replace(/\r/g, "").trim().split(/\n\s*\n/);
  const result = [];
  for (const block of blocks) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    const index = lines.findIndex((line) => line.includes("-->"));
    if (index < 0) continue;
    const match = lines[index].match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);
    if (!match) continue;
    const toSeconds = (h, m, s, ms) => Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
    const start = toSeconds(match[1], match[2], match[3], match[4]);
    const end = toSeconds(match[5], match[6], match[7], match[8]);
    const text = lines.slice(index + 1).join(" ").replace(/<[^>]*>/g, "").trim();
    if (text && end > start) result.push({ start, end, text });
  }
  return result;
};

let captions = fallback;
try {
  const raw = await readFile(new URL("../public/subtitles.srt", import.meta.url), "utf8");
  const parsed = parseSrt(raw);
  if (parsed.length) captions = parsed;
  else if (process.argv.includes("--require-srt")) throw new Error("subtitles.srt contained no valid cues");
} catch (error) {
  if (process.argv.includes("--require-srt")) throw error;
  console.warn("SRT is not available locally; using safe fallback captions.");
}

const wordTokens = captions.flatMap((cue) => {
  const tokens = cue.text.split(/\s+/).filter(Boolean);
  return tokens.map((text, index) => ({
    text,
    start: cue.start + (cue.end - cue.start) * (index / tokens.length),
    end: cue.start + (cue.end - cue.start) * ((index + 1) / tokens.length),
  }));
});
const words = [];
for (let i = 0; i < wordTokens.length; i += 3) {
  const group = wordTokens.slice(i, i + 3);
  if (group.length) words.push({
    start: group[0].start,
    end: group[group.length - 1].end,
    text: group.map((token) => token.text).join(" "),
  });
}
captions.splice(0, captions.length, ...words);
const findBeat = (terms, fallback) => {
  const cue = captions.find((item) => terms.some((term) => item.text.includes(term)));
  return cue ? cue.start : fallback;
};
const rawBeats = {
  tech: findBeat(["التقنية", "فرصاً", "الأجهزة"], 0),
  brand: findBeat(["أبو محمد تك", "في أبو محمد"], 5.5),
  ai: findBeat(["الذكاء الاصطناعي", "الذكاء", "البيانات"], 11),
  code: findBeat(["البرمجة", "أول سطر", "تطبيقات حقيقية"], 20),
  results: findBeat(["شروحات واضحة", "تجارب عملية", "تختصر وقتك"], 29),
  finale: findBeat(["اشترك", "فعّل الجرس"], 41),
};
// Preserve the narration order even if a broad word appears in an earlier cue.
const beats = {
  tech: Math.max(0, rawBeats.tech),
  brand: Math.max(rawBeats.brand, rawBeats.tech + 2),
  ai: Math.max(rawBeats.ai, rawBeats.brand + 2),
  code: Math.max(rawBeats.code, rawBeats.ai + 2),
  results: Math.max(rawBeats.results, rawBeats.code + 2),
  finale: Math.max(rawBeats.finale, rawBeats.results + 2),
};
const output = "/* Generated from public/subtitles.srt by scripts/prepare-captions.mjs. */\n" +
  "export const generatedCaptions = " + JSON.stringify(captions, null, 2) + " as const;\n" +
  "export const generatedBeats = " + JSON.stringify(beats, null, 2) + " as const;\n";
await writeFile(new URL("../src/generated-captions.ts", import.meta.url), output, "utf8");

await mkdir(new URL("../public/", import.meta.url), { recursive: true });
const voiceoverPath = new URL("../public/voiceover.mp3", import.meta.url);
let hasVoiceover = true;
try { await access(voiceoverPath); } catch { hasVoiceover = false; }
if (!hasVoiceover) {
  const sampleRate = 22050;
  const samples = sampleRate * 45;
  const pcm = Buffer.alloc(samples * 2);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0); header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8); header.write("fmt ", 12); header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write("data", 36); header.writeUInt32LE(pcm.length, 40);
  await writeFile(new URL("../public/voiceover-fallback.wav", import.meta.url), Buffer.concat([header, pcm]));
}
await writeFile(new URL("../src/generated-audio.ts", import.meta.url),
  '/* Generated by scripts/prepare-captions.mjs. */\nexport const voiceoverAsset = "' +
  (hasVoiceover ? "voiceover.mp3" : "voiceover-fallback.wav") + '" as const;\n', "utf8");
console.log("Prepared " + captions.length + " fast Arabic caption cues; voiceover source: " +
  (hasVoiceover ? "voiceover.mp3" : "safe local silence fallback") + ".");
