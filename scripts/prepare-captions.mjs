import { readFile, writeFile } from "node:fs/promises";

const fallback = [
  { start: 0, end: 5.5, text: "في عالم يتغير كل يوم، أصبحت التقنية تصنع فرصاً جديدة" },
  { start: 5.5, end: 9.5, text: "هنا في أبو محمد تك، نكتشف أحدث الأجهزة والابتكارات" },
  { start: 9.5, end: 16.5, text: "ونفهم الذكاء الاصطناعي وكيف يحوّل الأفكار إلى حلول عملية" },
  { start: 16.5, end: 24, text: "نقترب من البرمجة خطوة بخطوة، من أول سطر كود إلى بناء تطبيقات حقيقية" },
  { start: 24, end: 34, text: "نقدم شروحات واضحة، وأدوات ذكية، وأفكاراً تختصر وقتك وتفتح آفاقك" },
  { start: 34, end: 39, text: "إذا كنت شغوفاً بالتقنية، فهذا مكانك" },
  { start: 39, end: 45, text: "اشترك في أبو محمد تك، وفعّل الجرس، ولنكتشف المستقبل معاً" },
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

const words = captions.flatMap((cue) => {
  const tokens = cue.text.split(/\\s+/).filter(Boolean);
  const groups = [];
  for (let i = 0; i < tokens.length; i += 3) {
    const text = tokens.slice(i, i + 3).join(" ");
    const start = cue.start + (cue.end - cue.start) * (i / tokens.length);
    const end = cue.start + (cue.end - cue.start) * (Math.min(i + 3, tokens.length) / tokens.length);
    if (text) groups.push({ start, end, text });
  }
  return groups;
});
captions.splice(0, captions.length, ...words);
const findBeat = (terms, fallback) => {
  const cue = captions.find((item) => terms.some((term) => item.text.includes(term)));
  return cue ? cue.start : fallback;
};
const beats = {
  tech: findBeat(["التقنية", "فرصاً", "الأجهزة"], 0),
  brand: findBeat(["أبو محمد تك", "في أبو محمد"], 2.5),
  ai: findBeat(["الذكاء الاصطناعي", "الذكاء", "البيانات"], 10),
  code: findBeat(["البرمجة", "أول سطر", "تطبيقات حقيقية"], 20),
  results: findBeat(["شروحات واضحة", "تجارب عملية", "أدوات"], 29),
  finale: findBeat(["اشترك", "فعّل الجرس"], 39),
};
const output = "/* Generated from public/subtitles.srt by scripts/prepare-captions.mjs. */\n" +
  "export const generatedCaptions = " + JSON.stringify(captions, null, 2) + " as const;\n" +
  "export const generatedBeats = " + JSON.stringify(beats, null, 2) + " as const;\n";
await writeFile(new URL("../src/generated-captions.ts", import.meta.url), output, "utf8");
console.log("Prepared " + captions.length + " Arabic caption cues and six narration-synced visual beats.");
