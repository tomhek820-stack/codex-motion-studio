import { readFile, writeFile, access, mkdir } from "node:fs/promises";

const fallback = [{ start: 0, end: 45, text: "في عالم التقنية الذكاء الاصطناعي شات جي بي تي كلود جيميناي بايثون تايب سكريبت جيت هب السحابة التطبيقات البرمجة" }];
const parseSrt = (raw) => {
  const blocks = raw.replace(/\r/g, "").trim().split(/\n\s*\n/);
  const result = [];
  for (const block of blocks) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    const index = lines.findIndex((line) => line.includes("-->"));
    if (index < 0) continue;
    const match = lines[index].match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);
    if (!match) continue;
    const seconds = (h,m,s,ms) => Number(h)*3600+Number(m)*60+Number(s)+Number(ms)/1000;
    const start=seconds(match[1],match[2],match[3],match[4]), end=seconds(match[5],match[6],match[7],match[8]);
    const text=lines.slice(index+1).join(" ").replace(/<[^>]*>/g,"").trim();
    if(text && end>start) result.push({start,end,text});
  }
  return result;
};
let narration = "";
try { narration = (await readFile(new URL("../narration.txt", import.meta.url),"utf8")).trim(); } catch {}
let source=fallback, hasSrt=false;
try {
  const parsed=parseSrt(await readFile(new URL("../public/subtitles.srt",import.meta.url),"utf8"));
  if(parsed.length){source=parsed;hasSrt=true;}
  else if(process.argv.includes("--require-srt")) throw new Error("subtitles.srt contained no valid cues");
} catch(error) { if(process.argv.includes("--require-srt")) throw error; console.warn("SRT unavailable: using narration fallback estimates."); }
const normalize=(v)=>v.toLocaleLowerCase("en").replace(/[ًٌٍَُِّْـ]/g,"").replace(/[أإآ]/g,"ا").replace(/[^p{L}p{N}]+/gu,"");
const wordTokens=source.flatMap(cue=>{
  const words=cue.text.split(/\s+/).filter(Boolean);
  const weights=words.map(w=>Math.max(1,w.replace(/[^\p{L}\p{N}]/gu,"").length));
  const total=weights.reduce((a,b)=>a+b,0); let elapsed=0;
  return words.map((text,i)=>{const start=cue.start+(cue.end-cue.start)*elapsed/total;elapsed+=weights[i];return{text,start,end:cue.start+(cue.end-cue.start)*elapsed/total};});
});
const captions=[];
for(let i=0;i<wordTokens.length;i+=3){const group=wordTokens.slice(i,i+3);if(group.length)captions.push({start:group[0].start,end:group[group.length-1].end,text:group.map(x=>x.text).join(" ")});}
const concepts=[
 {key:"chatgpt",label:"ChatGPT",aliases:["شات","جي","بي","تي","ChatGPT"],kind:"brand",icon:"openai",color:"#36C98F"},
 {key:"claude",label:"Claude",aliases:["كلود","Claude"],kind:"brand",icon:"anthropic",color:"#D97757"},
 {key:"gemini",label:"Gemini",aliases:["جيميناي","Gemini"],kind:"brand",icon:"gemini",color:"#8C7BFF"},
 {key:"python",label:"Python",aliases:["بايثون","Python"],kind:"brand",icon:"python",color:"#F2C14E"},
 {key:"typescript",label:"TypeScript",aliases:["تايب","سكريبت","TypeScript"],kind:"brand",icon:"typescript",color:"#3B82F6"},
 {key:"github",label:"GitHub",aliases:["جيت","هَب","GitHub"],kind:"brand",icon:"github",color:"#DCE7F7"},
 {key:"ai",label:"الذكاء الاصطناعي",aliases:["الذكاء","اصطناعي"],kind:"concept",icon:"BrainCircuit",color:"#00E5FF"},
 {key:"cloud",label:"السحابة",aliases:["السحابة","سحابة"],kind:"concept",icon:"Cloud",color:"#258BFF"},
 {key:"apps",label:"التطبيقات",aliases:["التطبيقات","تطبيق","تطبيقات"],kind:"concept",icon:"PanelsTopLeft",color:"#00E5FF"},
 {key:"coding",label:"البرمجة",aliases:["البرمجة","برمجة","الكود","كود"],kind:"concept",icon:"Code2",color:"#875CFF"},
 {key:"images",label:"الصور",aliases:["الصور","صورة","صور"],kind:"concept",icon:"Image",color:"#E879F9"},
 {key:"data",label:"البيانات",aliases:["بيانات","بياناتك"],kind:"concept",icon:"Database",color:"#38BDF8"},
 {key:"ideas",label:"الأفكار",aliases:["الأفكار","فكرة","افكار"],kind:"concept",icon:"Lightbulb",color:"#FBBF24"},
 {key:"analysis",label:"التحليل",aliases:["التحليل","تحليل"],kind:"concept",icon:"ChartNoAxesCombined",color:"#FB923C"},
 {key:"results",label:"النتائج",aliases:["نتائج","النتائج"],kind:"concept",icon:"TrendingUp",color:"#4ADE80"},
 {key:"learning",label:"التعلّم",aliases:["نتعلم","تعلم"],kind:"concept",icon:"GraduationCap",color:"#60A5FA"},
 {key:"future",label:"المستقبل",aliases:["المستقبل"],kind:"concept",icon:"Rocket",color:"#A78BFA"},
 {key:"tools",label:"الأدوات",aliases:["أدواتك","أدوات","الأدوات"],kind:"concept",icon:"Workflow",color:"#22D3EE"}
];
const ignored=new Set(["في","من","على","الى","إلى","عن","مع","هذا","هذه","هنا","كل","أي","ان","أن","هو","هي","ثم","و","أو","ما","كيف","خطوة","خطوات","حقيقي","حقيقية","جديد","جديدة","عالم","طريقة","عملنا","عمل","يغيّر","تتحول","اشترك","أبو","محمد","تك","لنصنع","معا","معاً"]);
const triggers=[];
const seen=new Set();
for(let i=0;i<wordTokens.length;i++){
 const word=wordTokens[i], token=normalize(word.text);
 for(const c of concepts){
  const aliasHit=c.aliases.some(a=>normalize(a)===token);
  if(!aliasHit) continue;
  if(c.key==="chatgpt" && triggers.some(t=>t.key===c.key && Math.abs(t.start-word.start)<1.15)) continue;
  if(c.key==="github" && triggers.some(t=>t.key===c.key && Math.abs(t.start-word.start)<1.15)) continue;
  if(c.key==="typescript" && triggers.some(t=>t.key===c.key && Math.abs(t.start-word.start)<1.15)) continue;
  const id=c.key+"-"+Math.round(word.start*1000);
  if(seen.has(id)) continue; seen.add(id);
  triggers.push({key:c.key,label:c.label,kind:c.kind,icon:c.icon,color:c.color,start:+word.start.toFixed(3),end:+word.end.toFixed(3),startFrame:Math.round(word.start*30),endFrame:Math.max(Math.round(word.start*30)+1,Math.round(word.end*30)),sourceWord:word.text,timing:hasSrt?"srt-cue-interpolated":"fallback-estimate"});
 }
 // Any unclassified content word still receives a contextual, generic visual beat.
 if(token.length>=4 && !ignored.has(word.text) && !concepts.some(c=>c.aliases.some(a=>normalize(a)===token)) && !seen.has("word-"+i)){
  const generic=["Sparkles","Globe2","Network","Layers3","Cpu","ShieldCheck","Workflow"];
  triggers.push({key:"topic-"+i,label:word.text,kind:"concept",icon:generic[i%generic.length],color:["#00E5FF","#8B7BFF","#38BDF8","#FBBF24"][i%4],start:+word.start.toFixed(3),end:+word.end.toFixed(3),startFrame:Math.round(word.start*30),endFrame:Math.max(Math.round(word.start*30)+1,Math.round(word.end*30)),sourceWord:word.text,timing:hasSrt?"srt-cue-interpolated":"fallback-estimate"});
 }
}
triggers.sort((a,b)=>a.startFrame-b.startFrame);
const find=(terms,fallbackTime)=>{const hit=wordTokens.find(w=>terms.some(t=>normalize(w.text).includes(normalize(t))));return hit?hit.start:fallbackTime;};
const beats={tech:find(["التقنية"],0),brand:find(["شات"],3),ai:find(["الذكاء"],6),code:find(["بايثون","برمجة"],18),results:find(["السحابة","التطبيقات"],27),finale:find(["اشترك"],40)};
const output="/* Generated from public/subtitles.srt and narration.txt. Cue-internal word timing is proportional. */\n"+
 "export const generatedCaptions = "+JSON.stringify(captions,null,2)+" as const;\n"+
 "export const generatedBeats = "+JSON.stringify(beats,null,2)+" as const;\n"+
 "export const generatedWordTriggers = "+JSON.stringify(triggers,null,2)+" as const;\n";
await writeFile(new URL("../src/generated-captions.ts",import.meta.url),output,"utf8");
await mkdir(new URL("../public/",import.meta.url),{recursive:true});
const voiceoverPath=new URL("../public/voiceover.mp3",import.meta.url);let hasVoiceover=true;
try{await access(voiceoverPath);}catch{hasVoiceover=false;}
if(!hasVoiceover){const rate=22050,samples=rate*45,pcm=Buffer.alloc(samples*2),header=Buffer.alloc(44);header.write("RIFF",0);header.writeUInt32LE(36+pcm.length,4);header.write("WAVE",8);header.write("fmt ",12);header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);header.writeUInt32LE(rate,24);header.writeUInt32LE(rate*2,28);header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);header.write("data",36);header.writeUInt32LE(pcm.length,40);await writeFile(new URL("../public/voiceover-fallback.wav",import.meta.url),Buffer.concat([header,pcm]));}
await writeFile(new URL("../src/generated-audio.ts",import.meta.url),'/* Generated by scripts/prepare-captions.mjs. */\nexport const voiceoverAsset = "'+(hasVoiceover?"voiceover.mp3":"voiceover-fallback.wav")+'" as const;\n',"utf8");
console.log("Prepared "+captions.length+" caption cues and "+triggers.length+" concept triggers ("+(hasSrt?"SRT-derived":"fallback")+", narration chars="+narration.length+").");
