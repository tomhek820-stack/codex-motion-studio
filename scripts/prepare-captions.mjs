import { readFile, writeFile } from "node:fs/promises";

const fallback = [
  { start: 0, end: 5.2, text: "في عالم يتغير كل يوم، لم تعد التقنية مجرد أدوات نستخدمها" },
  { start: 5.2, end: 9.5, text: "بل أصبحت قوة تصنع فرصاً جديدة" },
  { start: 9.5, end: 14.1, text: "هنا في أبو محمد تك، نأخذك في رحلة داخل المستقبل" },
  { start: 14.1, end: 19.1, text: "نكتشف أحدث الأجهزة والابتكارات، ونفهم كيف يعمل الذكاء الاصطناعي" },
  { start: 19.1, end: 24.4, text: "وكيف يحوّل الأفكار إلى حلول تساعدك في حياتك وعملك" },
  { start: 24.4, end: 29.3, text: "ونقترب من البرمجة خطوة بخطوة، من أول سطر كود" },
  { start: 29.3, end: 33.5, text: "إلى بناء تطبيقات ومشاريع حقيقية" },
  { start: 33.5, end: 38.1, text: "ستجد شروحات عملية، وأدوات ذكية، وأفكاراً تختصر وقتك" },
  { start: 38.1, end: 42.1, text: "إذا كنت شغوفاً بالتقنية، فهذا مكانك" },
  { start: 42.1, end: 45, text: "اشترك في أبو محمد تك، ولنكتشف المستقبل معاً" },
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

const output = "/* Generated from public/subtitles.srt by scripts/prepare-captions.mjs. */\n" +
  "export const generatedCaptions = " + JSON.stringify(captions, null, 2) + " as const;\n";
await writeFile(new URL("../src/generated-captions.ts", import.meta.url), output, "utf8");
console.log("Prepared " + captions.length + " Arabic caption cues.");
