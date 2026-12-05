import { readFile, writeFile, access, mkdir } from "node:fs/promises";

const fallback = [
  { start: 0, end: 45, text: "في عالم التقنية الذكاء الاصطناعي ChatGPT كلود Claude جيميناي Gemini بايثون Python تايب سكريبت TypeScript GitHub السحابة التطبيقات البرمجة أبو محمد تك" },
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

let source = fallback;
let hasSrt = false;
try {
  const raw = await readFile(new URL("../public/subtitles.srt", import.meta.url), "utf8");
  const parsed = parseSrt(raw);
  if (parsed.length) { source = parsed; hasSrt = true; }
  else if (process.argv.includes("--require-srt")) throw new Error("subtitles.srt contained no valid cues");
} catch (error) {
  if (process.argv.includes("--require-srt")) throw error;
  console.warn("SRT unavailable: using explicit fallback frame estimates.");
}

// SRT supplies exact cue boundaries, not phoneme alignment. Allocate each cue by
// visible token length to produce deterministic per-word estimates in seconds/frames.
const wordTokens = source.flatMap((cue) => {
  const tokens = cue.text.split(/\s+/).filter(Boolean);
  const weights = tokens.map((token) => Math.max(1, token.replace(/[^\p{L}\p{N}]/gu, "").length));
  const total = weights.reduce((sum, value) => sum + value, 0);
  let elapsed = 0;
  return tokens.map((text, index) => {
    const start = cue.start + (cue.end - cue.start) * (elapsed / total);
    elapsed += weights[index];
    const end = cue.start + (cue.end - cue.start) * (elapsed / total);
    return { text, start, end };
  });
});
const captions = [];
for (let i = 0; i < wordTokens.length; i += 3) {
  const group = wordTokens.slice(i, i + 3);
  if (group.length) captions.push({
    start: group[0].start, end: group[group.length - 1].end,
    text: group.map((token) => token.text).join(" "),
  });
}
const normalize = (value) => value.toLocaleLowerCase("en")
  .replace(/[ًٌٍَُِّْـ]/g, "").replace(/[^\p{L}\p{N}]+/gu, "");
const targets = [
  { key: "chatgpt", label: "ChatGPT", aliases: ["ChatGPT"], color: "#36C98F", kind: "spiral" },
  { key: "claude", label: "Claude", aliases: ["كلود", "Claude"], color: "#D97757", kind: "elastic" },
  { key: "gemini", label: "Gemini", aliases: ["جيميناي", "Gemini"], color: "#8C7BFF", kind: "burst" },
  { key: "python", label: "Python", aliases: ["بايثون", "Python"], color: "#F2C14E", kind: "flip" },
  { key: "typescript", label: "TypeScript", aliases: ["تايب", "سكريبت", "TypeScript"], color: "#3B82F6", kind: "flip" },
  { key: "github", label: "GitHub", aliases: ["GitHub"], color: "#DCE7F7", kind: "flip" },
  { key: "ai", label: "الذكاء الاصطناعي", aliases: ["الذكاء"], color: "#00E5FF", kind: "draw" },
  { key: "cloud", label: "السحابة", aliases: ["السحابة"], color: "#258BFF", kind: "draw" },
  { key: "apps", label: "التطبيقات", aliases: ["التطبيقات"], color: "#00E5FF", kind: "draw" },
  { key: "coding", label: "البرمجة", aliases: ["البرمجة"], color: "#875CFF", kind: "draw" },
];
const triggers = [];
for (const word of wordTokens) {
  const token = normalize(word.text);
  for (const target of targets) {
    if (target.aliases.some((alias) => token === normalize(alias) ||
      (alias === "تايب" && token === "تايب") || (alias === "سكريبت" && token === "سكريبت"))) {
      // TypeScript's two-token Arabic spelling is represented by one visual trigger.
      if (target.key === "typescript" && triggers.some((item) => item.key === "typescript" && Math.abs(item.start - word.start) < 0.8)) continue;
      triggers.push({ key: target.key, label: target.label, color: target.color, kind: target.kind,
        start: Number(word.start.toFixed(3)), end: Number(word.end.toFixed(3)),
        startFrame: Math.round(word.start * 30), endFrame: Math.max(Math.round(word.start * 30) + 1, Math.round(word.end * 30)),
        sourceWord: word.text, timing: hasSrt ? "srt-cue-interpolated" : "fallback-estimate" });
    }
  }
}
const beatsFind = (terms, fallbackTime) => {
  const hit = wordTokens.find((item) => terms.some((term) => normalize(item.text).includes(normalize(term))));
  return hit ? hit.start : fallbackTime;
};
const rawBeats = {
  tech: beatsFind(["التقنية"], 0), brand: beatsFind(["أبو"], 4),
  ai: beatsFind(["الذكاء"], 8), code: beatsFind(["بايثون", "البرمجة"], 20),
  results: beatsFind(["السحابة", "التطبيقات"], 28), finale: beatsFind(["اشترك"], 39),
};
const beats = {
  tech: Math.max(0, rawBeats.tech), brand: Math.max(rawBeats.brand, rawBeats.tech + 1.5),
  ai: Math.max(rawBeats.ai, rawBeats.brand + 1.5), code: Math.max(rawBeats.code, rawBeats.ai + 1.5),
  results: Math.max(rawBeats.results, rawBeats.code + 1.5), finale: Math.max(rawBeats.finale, rawBeats.results + 1.5),
};
const output = "/* Generated from public/subtitles.srt. Word times inside each 3-word cue are proportional estimates. */\n" +
  "export const generatedCaptions = " + JSON.stringify(captions, null, 2) + " as const;\n" +
  "export const generatedBeats = " + JSON.stringify(beats, null, 2) + " as const;\n" +
  "export const generatedWordTriggers = " + JSON.stringify(triggers, null, 2) + " as const;\n";
await writeFile(new URL("../src/generated-captions.ts", import.meta.url), output, "utf8");

await mkdir(new URL("../public/", import.meta.url), { recursive: true });
const voiceoverPath = new URL("../public/voiceover.mp3", import.meta.url);
let hasVoiceover = true;
try { await access(voiceoverPath); } catch { hasVoiceover = false; }
if (!hasVoiceover) {
  const sampleRate = 22050, samples = sampleRate * 45, pcm = Buffer.alloc(samples * 2), header = Buffer.alloc(44);
  header.write("RIFF", 0); header.writeUInt32LE(36 + pcm.length, 4); header.write("WAVE", 8);
  header.write("fmt ", 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22); header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34); header.write("data", 36); header.writeUInt32LE(pcm.length, 40);
  await writeFile(new URL("../public/voiceover-fallback.wav", import.meta.url), Buffer.concat([header, pcm]));
}
await writeFile(new URL("../src/generated-audio.ts", import.meta.url),
  '/* Generated by scripts/prepare-captions.mjs. */\nexport const voiceoverAsset = "' +
  (hasVoiceover ? "voiceover.mp3" : "voiceover-fallback.wav") + '" as const;\n', "utf8");
console.log("Prepared " + captions.length + " caption cues and " + triggers.length +
  " word triggers (" + (hasSrt ? "SRT-derived" : "fallback") + ").");
