import "@fontsource/cairo/400.css";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { voiceoverAsset } from "./generated-audio";
import {
  AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { theme } from "./theme";
import { generatedCaptions, generatedBeats, generatedWordTriggers } from "./generated-captions";
import { WordTriggeredTools } from "./WordTriggeredTools";

type Caption = { start: number; end: number; text: string };
const FPS = 30;
const beatFrame = (key: keyof typeof generatedBeats) => generatedBeats[key] * FPS;
const beatWindow = (key: keyof typeof generatedBeats, next: keyof typeof generatedBeats, frame: number) => {
  const start = beatFrame(key), end = Math.max(beatFrame(next), start + 60);
  return show(frame, start, start + 16, Math.max(start + 17, end - 12), end);
};
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const smooth = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { easing: Easing.inOut(Easing.cubic), ...clamp });
const show = (f: number, a: number, b: number, c: number, d: number) =>
  smooth(f, a, b) * (1 - smooth(f, c, d));
const pop = (f: number, delay: number, fps: number) =>
  spring({ frame: f - delay, fps, config: { damping: 18, stiffness: 105, mass: 0.8 } });

const fallbackCaptions: Caption[] = [
  {start:0,end:5.2,text:"في عالم يتغير كل يوم، لم تعد التقنية مجرد أدوات نستخدمها"},
  {start:5.2,end:9.5,text:"بل أصبحت قوة تصنع فرصاً جديدة"},
  {start:9.5,end:14.1,text:"هنا في أبو محمد تك، نأخذك في رحلة داخل المستقبل"},
  {start:14.1,end:19.1,text:"نكتشف أحدث الأجهزة والابتكارات، ونفهم كيف يعمل الذكاء الاصطناعي"},
  {start:19.1,end:24.4,text:"وكيف يحوّل الأفكار إلى حلول تساعدك في حياتك وعملك"},
  {start:24.4,end:29.3,text:"ونقترب من البرمجة خطوة بخطوة، من أول سطر كود"},
  {start:29.3,end:33.5,text:"إلى بناء تطبيقات ومشاريع حقيقية"},
  {start:33.5,end:38.1,text:"ستجد شروحات عملية، وأدوات ذكية، وأفكاراً تختصر وقتك"},
  {start:38.1,end:42.1,text:"إذا كنت شغوفاً بالتقنية، فهذا مكانك"},
  {start:42.1,end:45,text:"اشترك في أبو محمد تك، ولنكتشف المستقبل معاً"}
];

const CaptionTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const captions: readonly Caption[] = generatedCaptions;
  const active = captions.find((item) => frame / fps >= item.start && frame / fps < item.end);
  if (!active) return null;
  const start = active.start * fps;
  const end = active.end * fps;
  const opacity = interpolate(frame, [start, start + 5, Math.max(start + 6, end - 4), end], [0, 1, 1, 0], clamp);
  const lift = interpolate(frame, [start, start + 8], [24, 0], { easing: Easing.out(Easing.cubic), ...clamp });
  const words = active.text.split(/\s+/).filter(Boolean).slice(0, 3);
  return (
    <div dir="rtl" lang="ar" style={{
      position:"absolute", zIndex:80, left:48, right:48, bottom:178, minHeight:92,
      display:"flex", flexWrap:"wrap", alignItems:"center", justifyContent:"center",
      columnGap:14, rowGap:2, textAlign:"center", padding:"17px 26px", borderRadius:24,
      background:"rgba(3,10,23,0.84)", border:"1px solid rgba(0,229,255,0.32)",
      boxShadow:"0 14px 45px rgba(0,0,0,0.34)", backdropFilter:"blur(14px)",
      color:"#FFFFFF", fontFamily:theme.fonts.arabic, fontSize:40, fontWeight:800,
      lineHeight:1.45, opacity, transform:"translateY("+lift+"px)"
    }}>
      {words.map((word, index) => {
        const scale = spring({ frame: frame - start - index * 2, fps, config: { damping: 13, stiffness: 170, mass: 0.62 } });
        return <span key={index} style={{display:"inline-block", opacity:scale,
          transform:"translateY("+interpolate(scale,[0,1],[22,0])+"px) scale("+interpolate(scale,[0,1],[0.82,1])+")"}}>
          {word}
        </span>;
      })}
    </div>
  );
};

const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const x = Math.sin(f / 91) * 90;
  const y = Math.cos(f / 117) * 75;
  return (
    <AbsoluteFill style={{overflow:"hidden",background:theme.colors.background}}>
      <div style={{position:"absolute",inset:-180,background:
        "radial-gradient(ellipse at "+(25+x/20)+"% "+(23+y/20)+"%,rgba(37,139,255,.32),transparent 38%),"+
        "radial-gradient(ellipse at "+(80-x/25)+"% "+(75-y/20)+"%,rgba(0,229,255,.13),transparent 34%),"+
        "linear-gradient(145deg,#050916 0%,#0b1530 52%,#040813 100%)",
        filter:"blur(2px)",transform:"scale(1.08)"}}/>
      <div style={{position:"absolute",inset:0,opacity:.14,backgroundImage:
        "linear-gradient(rgba(92,140,194,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(92,140,194,.22) 1px,transparent 1px)",
        backgroundSize:"88px 88px",transform:"perspective(900px) rotateX(54deg) scale(1.7) translateY(14%)"}}/>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0}}>
        {Array.from({length:34}).map((_,i)=>{
          const px=(i*173+f*(.22+(i%4)*.035))%1120-20;
          const py=(i*281-f*(.12+(i%5)*.025)+1920*4)%1920;
          return <circle key={i} cx={px} cy={py} r={1.5+(i%3)} fill={i%4===0?theme.colors.accent:theme.colors.primary} opacity={.2+(i%5)*.08}/>;
        })}
      </svg>
      <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at center,transparent 48%,rgba(0,0,0,.42) 100%)"}}/>
    </AbsoluteFill>
  );
};

const FloatingOrb: React.FC<{x:number;y:number;size:number;delay:number}> = ({x,y,size,delay}) => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig(); const p=pop(f,delay,fps);
  return <div style={{position:"absolute",left:x,top:y,width:size,height:size,borderRadius:"50%",
    border:"1px solid rgba(0,229,255,.42)",background:"radial-gradient(circle at 35% 30%,rgba(0,229,255,.24),rgba(37,139,255,.04) 68%)",
    boxShadow:"0 0 38px rgba(0,229,255,.12)",opacity:p*.8,transform:"translateY("+Math.sin((f+delay)/17)*13+"px) scale("+p+")"}}/>;
};

const BrandChip: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig();
  const start=beatFrame("brand");
  const p=show(f,start,start+18,beatFrame("ai")-12,beatFrame("ai"));
  const draw=interpolate(f,[start,start+24],[1,0],clamp);
  const pulse=1+Math.sin(f/11)*.018;
  return <div style={{position:"absolute",top:290,left:90,right:90,display:"flex",alignItems:"center",justifyContent:"center",gap:30,
    opacity:p,transform:"translateY("+(24*(1-p)+Math.sin(f/18)*3)+"px) scale("+(0.92+p*.08)*pulse+")"}}>
    <div style={{width:150,height:150,borderRadius:38,background:"linear-gradient(145deg,#122c50,#08172b)",
      border:"2px solid rgba(0,229,255,.72)",boxShadow:"0 0 55px rgba(0,229,255,.18)",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <svg viewBox="0 0 120 120" width="112" height="112">
        <path d="M39 35 18 60l21 25M81 35l21 25-21 25M68 24 51 96" fill="none" stroke={theme.colors.accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="360" strokeDashoffset={360*draw}/>
        <rect x="45" y="7" width="30" height="12" rx="5" fill={theme.colors.primary}/>
        <path d="M50 7V1M60 7V0M70 7V1" stroke={theme.colors.accent} strokeWidth="3"/>
      </svg>
    </div>
    <div dir="rtl" lang="ar" style={{textAlign:"right"}}>
      <div style={{fontSize:76,fontWeight:800,color:theme.colors.text,lineHeight:1.2}}>أبو محمد <span style={{color:theme.colors.accent}}>تك</span></div>
      <div style={{fontSize:29,color:theme.colors.muted,marginTop:12}}>التقنية تتطور… كن في المقدمة</div>
    </div>
  </div>;
};

const IntroOrbit: React.FC = () => {
  const f=useCurrentFrame();
  const start=beatFrame("brand");
  const reveal=smooth(f,start,start+42);
  const spin=f*1.35;
  const pulse=.72+Math.sin(f/5)*.16;
  return <div style={{position:"absolute",left:85,right:85,top:455,height:720,pointerEvents:"none",opacity:reveal,transform:"scale("+(0.94+reveal*.06)+")"}}>
    <svg viewBox="0 0 910 720" width="100%" height="100%">
      <defs>
        <radialGradient id="introChipGlow"><stop stopColor="#00E5FF" stopOpacity=".34"/><stop offset="1" stopColor="#258BFF" stopOpacity="0"/></radialGradient>
        <linearGradient id="introChipMetal"><stop stopColor="#1c5b83"/><stop offset=".5" stopColor="#0d2948"/><stop offset="1" stopColor="#174d75"/></linearGradient>
      </defs>
      <circle cx="455" cy="350" r="300" fill="url(#introChipGlow)" opacity={pulse*reveal}/>
      <g transform={"translate(455 350) rotate("+spin+")"}>
        <circle r="270" fill="none" stroke="#258BFF" strokeWidth="3" strokeDasharray="7 18" strokeDashoffset={420*(1-reveal)} opacity={.7*reveal}/>
        <circle r="230" fill="none" stroke="#00E5FF" strokeWidth="2" strokeDasharray="44 16 8 16" opacity=".75"/>
        {Array.from({length:12}).map((_,i)=><g key={i} transform={"rotate("+(i*30)+" )"}>
          <path d="M0-278v-28" stroke="#00E5FF" strokeWidth="6" strokeLinecap="round"/>
          <circle cx="0" cy="-318" r="7" fill="#00E5FF"/>
        </g>)}
      </g>
      <g transform={"translate(455 350) rotate("+(-spin*.42)+")"}>
        <rect x="-132" y="-132" width="264" height="264" rx="34" fill="url(#introChipMetal)" stroke="#00E5FF" strokeWidth="6"/>
        <rect x="-92" y="-92" width="184" height="184" rx="20" fill="#071629" stroke="#4b9ac0" strokeWidth="3"/>
        <path d="M-55-48h110v96H-55z" fill="#0e3151" stroke="#258BFF" strokeWidth="3"/>
        <path d="M-32-17h64M-32 0h64M-32 17h42" stroke="#00E5FF" strokeWidth="7" strokeLinecap="round"/>
        {Array.from({length:8}).map((_,i)=><g key={i} transform={"rotate("+(i*45)+" )"}>
          <path d="M0-132v-25" stroke="#00E5FF" strokeWidth="9" strokeLinecap="round"/>
        </g>)}
      </g>
      <g transform={"translate(140 170) rotate("+(-spin*.7)+")"}>
        <circle r="72" fill="#0b1e35" stroke="#00E5FF" strokeWidth="4"/>
        <path d="M-34-22  -55 0l21 22M34-22 55 0 34 22M12-38-12 38" fill="none" stroke="#00E5FF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <g transform={"translate(770 535) rotate("+(spin*.55)+")"}>
        <circle r="70" fill="#0b1e35" stroke="#258BFF" strokeWidth="4"/>
        <path d="M-40-8h80M-28-28h56M-28 12h56M-14 32h28" stroke="#00E5FF" strokeWidth="7" strokeLinecap="round"/>
      </g>
      <path d="M218 198Q300 115 365 205M545 485Q640 585 705 545" fill="none" stroke="#00E5FF" strokeWidth="4" strokeDasharray="10 13" opacity=".8"/>
    </svg>
  </div>;
};

const SharedCore: React.FC = () => {
  const f=useCurrentFrame();
  const {fps}=useVideoConfig();
  const spin=f*0.23;
  const glow=.55+Math.sin(f/9)*.12;
  return <div style={{position:"absolute",left:230,top:685,width:620,height:620,opacity:.82,
    transform:"translate("+Math.sin(f/53)*15+"px,"+Math.cos(f/61)*13+"px) rotate("+spin+"deg)"}}>
    <svg viewBox="0 0 620 620" width="100%" height="100%">
      <defs>
        <radialGradient id="coreGlow"><stop stopColor="#00E5FF" stopOpacity=".32"/><stop offset="1" stopColor="#258BFF" stopOpacity="0"/></radialGradient>
        <linearGradient id="coreLine"><stop stopColor="#00E5FF"/><stop offset="1" stopColor="#258BFF"/></linearGradient>
      </defs>
      <circle cx="310" cy="310" r="285" fill="url(#coreGlow)"/>
      <circle cx="310" cy="310" r="258" fill="none" stroke="#258BFF" strokeOpacity=".24" strokeWidth="2" strokeDasharray="5 15"/>
      <circle cx="310" cy="310" r="224" fill="none" stroke="#00E5FF" strokeOpacity={glow} strokeWidth="2.5" strokeDasharray="110 24 16 24"/>
      <circle cx="310" cy="310" r="188" fill="none" stroke="url(#coreLine)" strokeOpacity=".38" strokeWidth="5"/>
      {Array.from({length:16}).map((_,i)=><g key={i} transform={"rotate("+(i*22.5)+" 310 310)"}>
        <path d="M310 30v24" stroke="#00E5FF" strokeWidth="4" strokeLinecap="round" opacity=".65"/>
        <circle cx="310" cy="18" r="5" fill="#00E5FF"/>
      </g>)}
      <circle cx="310" cy="310" r="145" fill="#09172b" stroke="#258BFF" strokeOpacity=".45" strokeWidth="3"/>
    </svg>
  </div>;
};

const PhoneCloud: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig();
  const p=beatWindow("tech","ai",f);
  const bob=Math.sin(f/13)*10;
  return <div style={{position:"absolute",left:90,right:90,top:565,height:760,opacity:p,transform:"translateY("+(40*(1-p)+bob)+"px) scale("+(0.9+p*.1)+")"}}>
    <svg viewBox="0 0 900 760" width="100%" height="100%">
      <defs><linearGradient id="phoneGrad" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#173a62"/><stop offset="1" stopColor="#08172b"/></linearGradient></defs>
      <path d="M340 270 C180 130 70 225 90 335 C-5 390 55 515 165 510 H315" fill="none" stroke="#00E5FF" strokeWidth="5" strokeDasharray="860" strokeDashoffset={860*(1-smooth(f,beatFrame("tech"),beatFrame("tech")+34))} opacity=".9"/>
      <path d="M560 270 C700 140 820 225 800 335 C900 390 845 515 735 510 H585" fill="none" stroke="#258BFF" strokeWidth="5" strokeDasharray="860" strokeDashoffset={860*(1-smooth(f,beatFrame("tech")+8,beatFrame("tech")+46))} opacity=".85"/>
      <path d="M105 455c-28-32-12-82 31-91 18-55 95-56 120-9 50-8 83 46 55 87 23 42-10 86-58 86H155c-51 0-76-39-50-73Z" fill="#102a49" stroke="#00E5FF" strokeWidth="4"/>
      <path d="M615 455c-28-32-12-82 31-91 18-55 95-56 120-9 50-8 83 46 55 87 23 42-10 86-58 86H665c-51 0-76-39-50-73Z" fill="#102a49" stroke="#258BFF" strokeWidth="4"/>
      <g transform={"translate(450 "+(375+bob)+")"}>
        <rect x="-125" y="-250" width="250" height="500" rx="38" fill="url(#phoneGrad)" stroke="#00E5FF" strokeWidth="5"/>
        <rect x="-104" y="-210" width="208" height="405" rx="22" fill="#071326" stroke="#365578" strokeWidth="2"/>
        <rect x="-43" y="-232" width="86" height="10" rx="5" fill="#42628D"/>
        <circle cx="0" cy="220" r="9" fill="#00E5FF" opacity=".7"/>
        <rect x="-73" y="-158" width="146" height="92" rx="16" fill="#102c4b" stroke="#258BFF" strokeWidth="2"/>
        <path d="M-48-125h96M-48-103h60" stroke="#00E5FF" strokeWidth="7" strokeLinecap="round"/>
        <circle cx="-42" cy="-18" r="23" fill="#15385b" stroke="#00E5FF" strokeWidth="3"/>
        <path d="M-5-25h75M-5-7h54M-5 11h67" stroke="#6c88aa" strokeWidth="7" strokeLinecap="round"/>
        <rect x="-73" y="48" width="146" height="100" rx="14" fill="#102c4b"/>
        <path d="M-50 122v-32h22v32M-14 122V69H8v53M22 122V52h22v70" fill="none" stroke="#00E5FF" strokeWidth="8" strokeLinecap="round"/>
      </g>
      <g transform="translate(450 75)">
        <path d="M-76 25c-18-24-7-60 24-65 13-39 67-39 83-6 35-5 57 34 37 63 16 30-7 60-42 60h-69c-36 0-54-28-33-52Z" fill="#102d4d" stroke="#00E5FF" strokeWidth="4"/>
        <path d="M-25 25 0 0l25 25M0 0v52" fill="none" stroke="#00E5FF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      {Array.from({length:5}).map((_,i)=><circle key={i} cx={450+Math.sin(f/12+i)*220} cy={180+i*92} r="7" fill="#00E5FF" opacity={.35+.5*Math.sin(f/8+i)**2}/>)}
    </svg>
  </div>;
};

const NeuralBrain: React.FC = () => {
  const f=useCurrentFrame();
  const p=beatWindow("ai","code",f);
  const nodes:[number,number][]=[[130,130],[130,300],[130,470],[310,65],[310,220],[310,390],[310,545],[500,130],[500,300],[500,470],[680,220],[680,390]];
  const edges:[number,number][]=[[0,3],[0,4],[1,3],[1,4],[1,5],[2,5],[2,6],[3,7],[3,8],[4,7],[4,8],[4,9],[5,8],[5,9],[6,9],[7,10],[8,10],[8,11],[9,11]];
  return <div style={{position:"absolute",top:565,left:90,right:90,height:760,opacity:p,transform:"scale("+(0.94+p*.06)+") translateY("+(25*(1-p))+"px)"}}>
    <svg viewBox="0 0 850 680" width="100%" height="100%">
      {edges.map(([a,b],i)=><g key={i}>
        <line x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke="#258BFF" strokeWidth="3" strokeDasharray="260" strokeDashoffset={260*(1-smooth(f,beatFrame("ai")+i*2,beatFrame("ai")+i*2+28))} opacity=".72"/>
        <circle cx={nodes[a][0]+(nodes[b][0]-nodes[a][0])*(((f+i*7)%55)/55)} cy={nodes[a][1]+(nodes[b][1]-nodes[a][1])*(((f+i*7)%55)/55)} r="7" fill="#00E5FF"/>
      </g>)}
      {nodes.map(([x,y],i)=><g key={"n"+i}><circle cx={x} cy={y} r={16*smooth(f,beatFrame("ai")+i*3,beatFrame("ai")+i*3+18)} fill="#102747" stroke="#00E5FF" strokeWidth="4"/><circle cx={x} cy={y} r="5" fill="#fff"/></g>)}
      <g transform="translate(405 300)">
        <circle r="115" fill="#0b1a31" stroke="#875CFF" strokeWidth="4" strokeDasharray="10 12"/>
        <path d="M0-68c-30-35-83-12-76 28-37 8-38 59-4 73-4 43 45 58 80 33 35 25 84 10 80-33 34-14 33-65-4-73 7-40-46-63-76-28Z" fill="#258BFF" fillOpacity=".18" stroke="#00E5FF" strokeWidth="5"/>
        <path d="M0-65v128 M0-34c-24-24-52-7-42 16-27 11-14 45 12 42-4 26 18 35 30 20 M0-34c24-24 52-7 42 16 27 11 14 45-12 42 4 26-18 35-30 20" fill="none" stroke="#00E5FF" strokeWidth="4" strokeLinecap="round"/>
      </g>
    </svg>
  </div>;
};

const CodeTerminal: React.FC = () => {
  const f=useCurrentFrame(); const start=beatFrame("code"); const p=beatWindow("code","results",f);
  const code='const idea = await AI.create({\n  goal: "build something useful",\n  language: "Arabic",\n  tools: ["learn", "create"]\n});';
  const visible=code.slice(0,Math.max(0,Math.min(code.length,Math.floor((f-start-18)*1.55))));
  const py='> npm run build\n> Project compiled successfully';
  const terminal=py.slice(0,Math.max(0,Math.min(py.length,Math.floor((f-start-115)*2.0))));
  const rotate=f*1.1;
  return <div style={{position:"absolute",top:565,left:58,right:58,opacity:p,transform:"translateY("+(25*(1-p))+"px) scale("+(0.94+p*.06)+")"}}>
    <div style={{height:650,borderRadius:30,overflow:"hidden",background:"#071326",border:"1px solid rgba(0,229,255,.35)",boxShadow:"0 35px 85px rgba(0,0,0,.42)"}}>
      <div style={{height:65,display:"flex",alignItems:"center",gap:12,padding:"0 24px",background:"#152943"}}>
        <i style={{width:13,height:13,borderRadius:20,background:"#f07178"}}/><i style={{width:13,height:13,borderRadius:20,background:"#e8b45b"}}/><i style={{width:13,height:13,borderRadius:20,background:"#54c69a"}}/>
        <span style={{fontSize:21,color:"#c4d5ed",marginLeft:16}}>assistant.ts</span><span style={{marginLeft:"auto",fontSize:17,color:"#00E5FF"}}>LIVE EDITOR</span>
      </div>
      <div style={{display:"flex",padding:25,gap:18}}>
        <div style={{width:44,color:"#58718f",fontSize:20,lineHeight:"43px",textAlign:"right"}}>1<br/>2<br/>3<br/>4<br/>5<br/>6</div>
        <pre style={{margin:0,whiteSpace:"pre-wrap",fontFamily:"monospace",fontSize:22,lineHeight:"43px",color:"#d7e7ff",minHeight:260}}>{visible}<span style={{color:"#00E5FF",opacity:Math.floor(f/15)%2===0?1:0}}>▍</span></pre>
      </div>
      <div style={{height:2,background:"rgba(0,229,255,.18)",margin:"0 24px"}}/>
      <div style={{padding:"20px 26px",color:"#00E5FF",fontSize:18,fontWeight:700}}>TERMINAL — OUTPUT</div>
      <pre style={{margin:"0 26px",fontFamily:"monospace",fontSize:20,lineHeight:1.7,color:"#9bb4d2",whiteSpace:"pre-wrap"}}>{terminal}</pre>
    </div>
    <svg viewBox="0 0 900 190" width="100%" height="190" style={{marginTop:12}}>
      <g transform={"translate(160 95) rotate("+rotate+")"}><circle r="52" fill="none" stroke="#258BFF" strokeWidth="12" strokeDasharray="17 9"/><circle r="18" fill="none" stroke="#00E5FF" strokeWidth="8"/>{Array.from({length:8}).map((_,i)=><rect key={i} x="-7" y="-67" width="14" height="24" rx="4" fill="#258BFF" transform={"rotate("+(i*45)+")"}/>)}</g>
      <g transform={"translate(740 95) rotate("+(-rotate*.8)+")"}><circle r="43" fill="none" stroke="#00E5FF" strokeWidth="10" strokeDasharray="14 8"/><circle r="14" fill="none" stroke="#258BFF" strokeWidth="7"/>{Array.from({length:8}).map((_,i)=><rect key={i} x="-6" y="-56" width="12" height="20" rx="4" fill="#00E5FF" transform={"rotate("+(i*45)+")"}/>)}</g>
      <path d="M225 95h450" stroke="#00E5FF" strokeWidth="3" strokeDasharray="8 14" opacity=".5"/>
    </svg>
  </div>;
};

const ValueCards: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig();
  const p=beatWindow("results","finale",f);
  const items=[{title:"شروحات عملية",detail:"خطوات واضحة"},{title:"أدوات ذكية",detail:"وقت وجهد أقل"},{title:"مشاريع حقيقية",detail:"تعلّم بالتطبيق"}];
  const bars=[38,54,46,73,65,88,100];
  return <div style={{position:"absolute",top:570,left:52,right:52,opacity:p,transform:"translateY("+(35*(1-p))+"px)"}}>
    <div dir="rtl" lang="ar" style={{fontSize:49,fontWeight:800,color:"#fff",textAlign:"center",marginBottom:35}}>معرفة تتحول إلى إنجاز</div>
    <div style={{display:"flex",justifyContent:"center",gap:16}}>
      {items.map((item,i)=>{const q=pop(f,beatFrame("results")+18+i*6,fps);return <div key={item.title} style={{width:300,height:190,borderRadius:24,padding:"20px 12px",boxSizing:"border-box",background:"linear-gradient(145deg,#142542,#09172b)",border:"1px solid rgba(0,229,255,.25)",textAlign:"center",opacity:q,transform:"translateY("+interpolate(q,[0,1],[35,0])+"px) scale("+(0.93+q*.07)+")"}}>
        <svg width="55" height="55" viewBox="0 0 60 60" fill="none" stroke={i===1?"#875CFF":"#00E5FF"} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          {i===0?<><rect x="10" y="8" width="40" height="44" rx="6"/><path d="M19 21h22M19 31h22M19 41h14"/></>:i===1?<><circle cx="30" cy="30" r="21"/><path d="M30 15v16l12 7"/></>:<><path d="M8 10h44v38H8z"/><path d="m17 30 9 9 18-20"/></>}
        </svg>
        <div dir="rtl" style={{fontSize:26,fontWeight:800,color:"#fff",marginTop:12}}>{item.title}</div>
        <div dir="rtl" style={{fontSize:19,color:"#a7b8d3",marginTop:5}}>{item.detail}</div>
      </div>})}
    </div>
    <div style={{marginTop:34,borderRadius:26,padding:25,background:"#0d1b31",border:"1px solid rgba(37,139,255,.3)"}}>
      <div dir="rtl" style={{fontSize:25,color:"#a7b8d3",textAlign:"center"}}>كل خطوة تصنع فرقاً</div>
      <svg viewBox="0 0 850 210" width="100%" height="210">
        {bars.map((v,i)=>{const h=v*1.55*smooth(f,beatFrame("results")+42+i*5,beatFrame("results")+78+i*5);return <rect key={i} x={55+i*112} y={190-h} width="60" height={h} rx="12" fill={i===6?"#875CFF":"#258BFF"} opacity=".9"/>})}
        <path d="M25 190h800" stroke="#56708f" strokeWidth="2"/>
      </svg>
    </div>
  </div>;
};

const Finale: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig();
  const start=beatFrame("finale");
  const p=show(f,start,start+24,1340,1350);
  const bell=spring({frame:f-start-96,fps,config:{damping:7,stiffness:240,mass:.45}});
  return <div style={{position:"absolute",top:510,left:50,right:50,opacity:p,transform:"translateY("+(45*(1-p))+"px) scale("+(0.94+p*.06)+")",textAlign:"center"}}>
    <div style={{margin:"0 auto 24px",width:160,height:160,borderRadius:44,background:"linear-gradient(145deg,#17385f,#09172b)",border:"2px solid #00E5FF",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 0 65px rgba(0,229,255,.2)"}}>
      <svg viewBox="0 0 120 120" width="115" height="115"><path d="M39 35 18 60l21 25M81 35l21 25-21 25M68 24 51 96" fill="none" stroke="#00E5FF" strokeWidth="8" strokeLinecap="round"/></svg>
    </div>
    <div dir="rtl" lang="ar" style={{fontSize:75,fontWeight:800,color:"#fff"}}>أبو محمد <span style={{color:"#00E5FF"}}>تك</span></div>
    <div dir="rtl" style={{fontSize:31,color:"#a7b8d3",marginTop:14}}>معاً نكتشف ونفهم ونصنع التقنية</div>
    <div style={{margin:"42px auto 0",width:560,height:112,borderRadius:28,background:"linear-gradient(100deg,#258BFF,#875CFF)",display:"flex",alignItems:"center",justifyContent:"center",gap:20,boxShadow:"0 18px 55px rgba(37,139,255,.32)",transform:"scale("+(1+Math.sin(f/10)*.012)+")"}}>
      <svg viewBox="0 0 64 64" width="52" height="52"><path d="M10 19h44v31H10z" fill="none" stroke="#fff" strokeWidth="4"/><path d="m25 28 15 7-15 7z" fill="#fff"/></svg>
      <span dir="rtl" style={{fontSize:39,fontWeight:800,color:"#fff"}}>اشترك الآن</span>
    </div>
    <div style={{margin:"30px auto 0",width:78,height:78,transform:"rotate("+((bell-0.5)*32)+"deg)",transformOrigin:"50% 15%"}}>
      <svg viewBox="0 0 80 80" width="78" height="78" fill="none" stroke="#00E5FF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 55h46l-7-10V32a16 16 0 0 0-32 0v13z"/><path d="M32 64a9 9 0 0 0 16 0M40 7v7M9 24 3 18M71 24l6-6"/></svg>
    </div>
    <div dir="rtl" style={{fontSize:27,fontWeight:700,color:"#fff",marginTop:12}}>فعّل الجرس ليصلك كل جديد في عالم التقنية</div>
  </div>;
};

const ThreeDimensionalStage: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.72 + Math.sin(frame / 13) * 0.12;
  return (
    <div style={{position:"absolute",inset:0,opacity:0.92,pointerEvents:"none"}}>
      <ThreeCanvas width={1080} height={1920} dpr={0.65} shadows camera={{position:[0,0,8],fov:42}}>
        <ambientLight intensity={0.75}/>
        <pointLight position={[4,5,6]} intensity={18} color="#00E5FF" castShadow/>
        <directionalLight position={[-5,-3,5]} intensity={1.25} color="#258BFF"/>
        <group rotation={[frame*0.002,frame*0.004,frame*0.001]}>
          <mesh castShadow receiveShadow position={[0,0,0]} rotation={[0.28,0.42,0.12]}>
            <boxGeometry args={[2.35,2.35,0.34]}/>
            <meshStandardMaterial color="#102b4b" metalness={0.86} roughness={0.24}
              emissive="#087fa3" emissiveIntensity={1.25 + pulse * 0.35}/>
          </mesh>
          <mesh castShadow receiveShadow position={[0,0,0.2]} rotation={[0.28,0.42,0.12]}>
            <boxGeometry args={[1.72,1.72,0.08]}/>
            <meshStandardMaterial color="#07172b" metalness={0.72} roughness={0.3}
              emissive="#12618b" emissiveIntensity={0.95}/>
          </mesh>
          <mesh rotation={[0.28,0.42,0.12]} position={[0,0,-0.34]}>
            <torusGeometry args={[1.72,0.028,8,96]}/>
            <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={1.4}/>
          </mesh>
          {Array.from({length:8}).map((_,i)=><mesh key={i}
            position={[Math.cos(i*Math.PI/4)*1.82,Math.sin(i*Math.PI/4)*1.82,Math.sin(frame/24+i)*0.28]}>
            <sphereGeometry args={[0.075,12,12]}/>
            <meshStandardMaterial color="#00E5FF" emissive="#00E5FF" emissiveIntensity={1.8}/>
          </mesh>)}
        </group>
      </ThreeCanvas>
    </div>
  );
};

const CinematicGrade: React.FC = () => {
  const f=useCurrentFrame();
  const grain="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\")";
  return <AbsoluteFill style={{zIndex:50,pointerEvents:"none"}}>
    <AbsoluteFill style={{background:"linear-gradient(125deg,rgba(37,139,255,.045),transparent 38%,rgba(0,229,255,.025))",mixBlendMode:"screen"}}/>
    <AbsoluteFill style={{background:"radial-gradient(ellipse at "+(18+(f%300)/12)+"% 18%,rgba(0,229,255,.07),transparent 34%)",mixBlendMode:"screen"}}/>
    <AbsoluteFill style={{backgroundImage:grain,backgroundSize:"180px",backgroundPosition:(f*5%180)+"px "+(f*9%180)+"px",opacity:.045,mixBlendMode:"screen"}}/>
    <AbsoluteFill style={{background:"radial-gradient(ellipse at center,transparent 48%,rgba(0,0,0,.4) 100%)"}}/>
  </AbsoluteFill>;
};

export const MainVideo: React.FC = () => {
  const frame=useCurrentFrame();
  const cameraScale=1.015+frame/1350*.055+Math.sin(frame/95)*.006;
  const cameraX=Math.sin(frame/120)*13;
  const cameraY=Math.cos(frame/145)*11;
  return (
    <AbsoluteFill style={{background:theme.colors.background,fontFamily:theme.fonts.arabic,overflow:"hidden"}}>
      <Backdrop/>
      <AbsoluteFill style={{filter:"blur(18px)",opacity:.42,transform:"scale(1.12)"}}>
        <FloatingOrb x={-40} y={490} size={260} delay={10}/>
        <FloatingOrb x={850} y={1050} size={210} delay={25}/>
        <FloatingOrb x={60} y={1480} size={180} delay={40}/>
      </AbsoluteFill>
      <AbsoluteFill style={{transform:"translate("+cameraX+"px,"+cameraY+"px) scale("+cameraScale+")",transformOrigin:"50% 48%"}}>
        <ThreeDimensionalStage/>
        <SharedCore/>
        <BrandChip/>
        <IntroOrbit/>
        <PhoneCloud/>
        <NeuralBrain/>
        <CodeTerminal/>
        <ValueCards/>
        <Finale/>
      </AbsoluteFill>
      <WordTriggeredTools/>
      <CinematicGrade/>
      <Sequence from={0}><Audio src={staticFile(voiceoverAsset)} volume={1}/></Sequence>
      <Sequence from={0}><Audio src={staticFile("sfx/ambient-bed.wav")} volume={0.158}/></Sequence>
      <Sequence from={Math.max(0,beatFrame("brand")-3)}><Audio src={staticFile("sfx/impact.wav")} volume={0.24}/></Sequence>
      <Sequence from={Math.max(0,beatFrame("ai")-3)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.13}/></Sequence>
      <Sequence from={Math.max(0,beatFrame("code")-3)}><Audio src={staticFile("sfx/keyboard.wav")} volume={0.22}/></Sequence>
      <Sequence from={Math.max(0,beatFrame("results")-3)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.12}/></Sequence>
      <Sequence from={Math.max(0,beatFrame("finale")+88)}><Audio src={staticFile("sfx/pop.wav")} volume={0.2}/></Sequence>
      <Sequence from={Math.max(0,beatFrame("finale")-3)}><Audio src={staticFile("sfx/chime.wav")} volume={0.16}/></Sequence>
      {generatedWordTriggers.filter((item) => ["chatgpt","claude","gemini","python","typescript","github"].includes(item.key)).map((item) => <Sequence key={item.key+"-"+item.startFrame} from={Math.max(0,item.startFrame-3)}><Audio src={staticFile(item.key==="chatgpt"?"sfx/impact.wav":item.key==="claude"?"sfx/whoosh.wav":item.key==="gemini"?"sfx/chime.wav":"sfx/click.wav")} volume={item.key==="chatgpt"?0.2:0.14}/></Sequence>)}
      <CaptionTrack/>
    </AbsoluteFill>
  );
};
