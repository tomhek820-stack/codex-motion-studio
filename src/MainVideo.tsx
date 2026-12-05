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
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const smooth = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { easing: Easing.inOut(Easing.cubic), ...clamp });
const show = (f: number, a: number, b: number, c: number, d: number) =>
  smooth(f, a, b) * (1 - smooth(f, c, d));
const pop = (f: number, delay: number, fps: number) =>
  spring({ frame: f - delay, fps, config: { damping: 18, stiffness: 105, mass: 0.8 } });

const CaptionTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = generatedCaptions.find((item) => frame / fps >= item.start && frame / fps < item.end);
  if (!active) return null;
  const start = active.start * fps, end = active.end * fps;
  const opacity = interpolate(frame, [start, start + 5, Math.max(start + 6, end - 4), end], [0, 1, 1, 0], clamp);
  const lift = interpolate(frame, [start, start + 8], [24, 0], { easing: Easing.out(Easing.cubic), ...clamp });
  const words = active.text.split(/\s+/).filter(Boolean).slice(0, 3);
  return <div dir="rtl" lang="ar" style={{position:"absolute",zIndex:80,left:48,right:48,bottom:178,minHeight:92,
    display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"center",columnGap:14,rowGap:2,textAlign:"center",
    padding:"17px 26px",borderRadius:24,background:"rgba(3,10,23,.84)",border:"1px solid rgba(0,229,255,.32)",
    boxShadow:"0 14px 45px rgba(0,0,0,.34)",backdropFilter:"blur(14px)",color:"#fff",
    fontFamily:theme.fonts.arabic,fontSize:40,fontWeight:800,lineHeight:1.45,opacity,transform:"translateY("+lift+"px)"}}>
    {words.map((word,index)=>{const scale=spring({frame:frame-start-index*2,fps,config:{damping:13,stiffness:170,mass:.62}});
      return <span key={index} style={{display:"inline-block",opacity:scale,transform:"translateY("+interpolate(scale,[0,1],[22,0])+"px) scale("+interpolate(scale,[0,1],[.82,1])+")"}}>{word}</span>;})}
  </div>;
};

const Backdrop: React.FC<{accent:string}> = ({accent}) => {
  const f=useCurrentFrame(),x=Math.sin(f/91)*90,y=Math.cos(f/117)*75;
  return <AbsoluteFill style={{overflow:"hidden",background:theme.colors.background}}>
    <div style={{position:"absolute",inset:-180,background:
      "radial-gradient(ellipse at "+(25+x/20)+"% "+(23+y/20)+"%,"+accent+"44,transparent 38%),"+
      "radial-gradient(ellipse at "+(80-x/25)+"% "+(75-y/20)+"%,rgba(0,229,255,.13),transparent 34%),"+
      "linear-gradient(145deg,#050916 0%,#0b1530 52%,#040813 100%)",filter:"blur(2px)",transform:"scale(1.08)"}}/>
    <div style={{position:"absolute",inset:0,opacity:.14,backgroundImage:"linear-gradient(rgba(92,140,194,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(92,140,194,.22) 1px,transparent 1px)",backgroundSize:"88px 88px",transform:"perspective(900px) rotateX(54deg) scale(1.7) translateY(14%)"}}/>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0}}>
      {Array.from({length:34}).map((_,i)=>{const px=(i*173+f*(.22+(i%4)*.035))%1120-20,py=(i*281-f*(.12+(i%5)*.025)+1920*4)%1920;
        return <circle key={i} cx={px} cy={py} r={1.5+(i%3)} fill={i%4===0?accent:theme.colors.primary} opacity={.2+(i%5)*.08}/>;})}
    </svg>
    <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at center,transparent 48%,rgba(0,0,0,.42) 100%)"}}/>
  </AbsoluteFill>;
};

const FloatingOrb: React.FC<{x:number;y:number;size:number;delay:number}> = ({x,y,size,delay}) => {
  const f=useCurrentFrame(),{fps}=useVideoConfig(),p=pop(f,delay,fps);
  return <div style={{position:"absolute",left:x,top:y,width:size,height:size,borderRadius:"50%",border:"1px solid rgba(0,229,255,.42)",
    background:"radial-gradient(circle at 35% 30%,rgba(0,229,255,.24),rgba(37,139,255,.04) 68%)",
    boxShadow:"0 0 38px rgba(0,229,255,.12)",opacity:p*.8,transform:"translateY("+Math.sin((f+delay)/17)*13+"px) scale("+p+")"}}/>;
};

const BrandChip: React.FC = () => {
  const f=useCurrentFrame(),start=beatFrame("brand"),p=show(f,start,start+18,beatFrame("ai")-12,beatFrame("ai"));
  const draw=interpolate(f,[start,start+24],[1,0],clamp),pulse=1+Math.sin(f/11)*.018;
  return <div style={{position:"absolute",top:290,left:90,right:90,display:"flex",alignItems:"center",justifyContent:"center",gap:30,opacity:p,
    transform:"translateY("+(24*(1-p)+Math.sin(f/18)*3)+"px) scale("+(0.92+p*.08)*pulse+")"}}>
    <div style={{width:150,height:150,borderRadius:38,background:"linear-gradient(145deg,#122c50,#08172b)",border:"2px solid rgba(0,229,255,.72)",boxShadow:"0 0 55px rgba(0,229,255,.18)",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <svg viewBox="0 0 120 120" width="112" height="112"><path d="M39 35 18 60l21 25M81 35l21 25-21 25M68 24 51 96" fill="none" stroke={theme.colors.accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="360" strokeDashoffset={360*draw}/><rect x="45" y="7" width="30" height="12" rx="5" fill={theme.colors.primary}/><path d="M50 7V1M60 7V0M70 7V1" stroke={theme.colors.accent} strokeWidth="3"/></svg>
    </div>
    <div dir="rtl" lang="ar" style={{textAlign:"right"}}><div style={{fontSize:76,fontWeight:800,color:theme.colors.text,lineHeight:1.2}}>أبو محمد <span style={{color:theme.colors.accent}}>تك</span></div><div style={{fontSize:29,color:theme.colors.muted,marginTop:12}}>التقنية تتطور… كن في المقدمة</div></div>
  </div>;
};
const IntroOrbit: React.FC = () => {
  const f=useCurrentFrame(),start=beatFrame("brand"),reveal=smooth(f,start,start+42),spin=f*1.35,pulse=.72+Math.sin(f/5)*.16;
  return <div style={{position:"absolute",left:85,right:85,top:455,height:720,pointerEvents:"none",opacity:reveal,transform:"scale("+(0.94+reveal*.06)+")"}}>
    <svg viewBox="0 0 910 720" width="100%" height="100%"><defs><radialGradient id="introChipGlow"><stop stopColor="#00E5FF" stopOpacity=".34"/><stop offset="1" stopColor="#258BFF" stopOpacity="0"/></radialGradient><linearGradient id="introChipMetal"><stop stopColor="#1c5b83"/><stop offset=".5" stopColor="#0d2948"/><stop offset="1" stopColor="#174d75"/></linearGradient></defs>
      <circle cx="455" cy="350" r="300" fill="url(#introChipGlow)" opacity={pulse*reveal}/><g transform={"translate(455 350) rotate("+spin+")"}><circle r="270" fill="none" stroke="#258BFF" strokeWidth="3" strokeDasharray="7 18" strokeDashoffset={420*(1-reveal)} opacity={.7*reveal}/><circle r="230" fill="none" stroke="#00E5FF" strokeWidth="2" strokeDasharray="44 16 8 16" opacity=".75"/>{Array.from({length:12}).map((_,i)=><g key={i} transform={"rotate("+(i*30)+" )"}><path d="M0-278v-28" stroke="#00E5FF" strokeWidth="6" strokeLinecap="round"/><circle cy="-318" r="7" fill="#00E5FF"/></g>)}</g>
      <g transform={"translate(455 350) rotate("+(-spin*.42)+")"}><rect x="-132" y="-132" width="264" height="264" rx="34" fill="url(#introChipMetal)" stroke="#00E5FF" strokeWidth="6"/><rect x="-92" y="-92" width="184" height="184" rx="20" fill="#071629" stroke="#4b9ac0" strokeWidth="3"/><path d="M-55-48h110v96H-55z" fill="#0e3151" stroke="#258BFF" strokeWidth="3"/><path d="M-32-17h64M-32 0h64M-32 17h42" stroke="#00E5FF" strokeWidth="7" strokeLinecap="round"/>{Array.from({length:8}).map((_,i)=><g key={i} transform={"rotate("+(i*45)+" )"}><path d="M0-132v-25" stroke="#00E5FF" strokeWidth="9" strokeLinecap="round"/></g>)}</g>
      <g transform={"translate(140 170) rotate("+(-spin*.7)+")"}><circle r="72" fill="#0b1e35" stroke="#00E5FF" strokeWidth="4"/><path d="M-34-22 -55 0l21 22M34-22 55 0 34 22M12-38-12 38" fill="none" stroke="#00E5FF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/></g>
      <g transform={"translate(770 535) rotate("+(spin*.55)+")"}><circle r="70" fill="#0b1e35" stroke="#258BFF" strokeWidth="4"/><path d="M-40-8h80M-28-28h56M-28 12h56M-14 32h28" stroke="#00E5FF" strokeWidth="7" strokeLinecap="round"/></g>
      <path d="M218 198Q300 115 365 205M545 485Q640 585 705 545" fill="none" stroke="#00E5FF" strokeWidth="4" strokeDasharray="10 13" opacity=".8"/>
    </svg>
  </div>;
};
const SharedCore: React.FC = () => {
  const f=useCurrentFrame(),spin=f*.23,glow=.55+Math.sin(f/9)*.12;
  return <div style={{position:"absolute",left:230,top:685,width:620,height:620,opacity:.82,transform:"translate("+Math.sin(f/53)*15+"px,"+Math.cos(f/61)*13+"px) rotate("+spin+"deg)"}}>
    <svg viewBox="0 0 620 620" width="100%" height="100%"><defs><radialGradient id="coreGlow"><stop stopColor="#00E5FF" stopOpacity=".32"/><stop offset="1" stopColor="#258BFF" stopOpacity="0"/></radialGradient><linearGradient id="coreLine"><stop stopColor="#00E5FF"/><stop offset="1" stopColor="#258BFF"/></linearGradient></defs><circle cx="310" cy="310" r="285" fill="url(#coreGlow)"/><circle cx="310" cy="310" r="258" fill="none" stroke="#258BFF" strokeOpacity=".24" strokeWidth="2" strokeDasharray="5 15"/><circle cx="310" cy="310" r="224" fill="none" stroke="#00E5FF" strokeOpacity={glow} strokeWidth="2.5" strokeDasharray="110 24 16 24"/><circle cx="310" cy="310" r="188" fill="none" stroke="url(#coreLine)" strokeOpacity=".38" strokeWidth="5"/>{Array.from({length:16}).map((_,i)=><g key={i} transform={"rotate("+(i*22.5)+" 310 310)"}><path d="M310 30v24" stroke="#00E5FF" strokeWidth="4" strokeLinecap="round" opacity=".65"/><circle cx="310" cy="18" r="5" fill="#00E5FF"/></g>)}<circle cx="310" cy="310" r="145" fill="#09172b" stroke="#258BFF" strokeOpacity=".45" strokeWidth="3"/></svg>
  </div>;
};
const PhoneCloud: React.FC = () => {
  const f=useCurrentFrame(),p=show(f,beatFrame("tech"),beatFrame("tech")+16,beatFrame("ai")-12,beatFrame("ai")),bob=Math.sin(f/13)*10;
  return <div style={{position:"absolute",left:90,right:90,top:565,height:760,opacity:p,transform:"translateY("+(40*(1-p)+bob)+"px) scale("+(0.9+p*.1)+")"}}>
    <svg viewBox="0 0 900 760" width="100%" height="100%"><defs><linearGradient id="phoneGrad" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#173a62"/><stop offset="1" stopColor="#08172b"/></linearGradient></defs>
      <path d="M340 270 C180 130 70 225 90 335 C-5 390 55 515 165 510 H315" fill="none" stroke="#00E5FF" strokeWidth="5" strokeDasharray="860" strokeDashoffset={860*(1-smooth(f,beatFrame("tech"),beatFrame("tech")+34))}/>
      <path d="M560 270 C700 140 820 225 800 335 C900 390 845 515 735 510 H585" fill="none" stroke="#258BFF" strokeWidth="5" strokeDasharray="860" strokeDashoffset={860*(1-smooth(f,beatFrame("tech")+8,beatFrame("tech")+46))}/>
      <path d="M105 455c-28-32-12-82 31-91 18-55 95-56 120-9 50-8 83 46 55 87 23 42-10 86-58 86H155c-51 0-76-39-50-73Z" fill="#102a49" stroke="#00E5FF" strokeWidth="4"/><path d="M615 455c-28-32-12-82 31-91 18-55 95-56 120-9 50-8 83 46 55 87 23 42-10 86-58 86H665c-51 0-76-39-50-73Z" fill="#102a49" stroke="#258BFF" strokeWidth="4"/>
      <g transform={"translate(450 "+(375+bob)+")"}><rect x="-125" y="-250" width="250" height="500" rx="38" fill="url(#phoneGrad)" stroke="#00E5FF" strokeWidth="5"/><rect x="-104" y="-210" width="208" height="405" rx="22" fill="#071326" stroke="#365578" strokeWidth="2"/><rect x="-43" y="-232" width="86" height="10" rx="5" fill="#42628D"/><circle cy="220" r="9" fill="#00E5FF"/></g>
    </svg>
  </div>;
};
const NeuralBrain: React.FC = () => {
 const f=useCurrentFrame(),p=show(f,beatFrame("ai"),beatFrame("ai")+15,beatFrame("code")-10,beatFrame("code"));
 return <div style={{position:"absolute",left:160,right:160,top:600,height:620,opacity:p,transform:"scale("+(0.9+p*.1)+")"}}><svg viewBox="0 0 760 620" width="100%" height="100%"><circle cx="380" cy="300" r="210" fill="#102a49" stroke="#00E5FF" strokeWidth="5" opacity=".75"/>{Array.from({length:18}).map((_,i)=>{const a=i*Math.PI/9,x=380+Math.cos(a)*210,y=300+Math.sin(a)*210;return <g key={i}><path d={"M380 300L"+x+" "+y} stroke="#258BFF" strokeWidth="3" opacity=".6"/><circle cx={x} cy={y} r="12" fill="#00E5FF"/></g>;})}<path d="M300 300c25-85 140-85 160 0-20 85-135 85-160 0Z" fill="none" stroke="#8B7BFF" strokeWidth="9"/><path d="M380 220v160M300 300h160" stroke="#00E5FF" strokeWidth="5"/></svg></div>;
};
const CodeTerminal: React.FC = () => {
 const f=useCurrentFrame(),p=show(f,beatFrame("code"),beatFrame("code")+18,beatFrame("results")-10,beatFrame("results"));
 return <div style={{position:"absolute",left:95,right:95,top:620,height:610,opacity:p,transform:"translateY("+(35*(1-p))+"px) scale("+(0.92+p*.08)+")"}}><div style={{height:"100%",borderRadius:34,overflow:"hidden",background:"linear-gradient(145deg,#102746,#061326)",border:"2px solid #258BFF",boxShadow:"0 0 65px rgba(37,139,255,.2)"}}><div style={{height:62,display:"flex",alignItems:"center",gap:12,padding:"0 24px",background:"#142f51"}}><i/><i/><i/><span style={{marginLeft:18,color:"#9eb4d1",fontSize:22}}>project/main.py</span></div><div style={{padding:35,fontFamily:"monospace",fontSize:28,lineHeight:1.8,color:"#d7e7ff"}}><div><span style={{color:"#9b8cff"}}>const</span> idea = <span style={{color:"#5de2c2"}}>"future"</span>;</div><div><span style={{color:"#9b8cff"}}>function</span> build(idea) {"{"}</div><div>  <span style={{color:"#9b8cff"}}>return</span> createApp(idea);</div><div>{"}"}</div><div style={{color:"#5de2c2",marginTop:24}}>✓ build completed</div></div></div></div>;
};
const ValueCards: React.FC = () => {
 const f=useCurrentFrame(),p=show(f,beatFrame("results"),beatFrame("results")+16,beatFrame("finale")-12,beatFrame("finale"));
 const cards=[["01","تعلم أسرع"],["02","أدوات أذكى"],["03","نتائج عملية"]];
 return <div style={{position:"absolute",left:90,right:90,top:650,display:"flex",gap:18,justifyContent:"center",opacity:p}}>
 {cards.map(([n,t],i)=>{const q=spring({frame:f-beatFrame("results")-i*5,fps:30,config:{damping:16,stiffness:120}});return <div key={n} style={{width:270,height:210,borderRadius:26,padding:22,boxSizing:"border-box",background:"linear-gradient(145deg,#15365b,#08172c)",border:"1px solid rgba(0,229,255,.35)",transform:"translateY("+interpolate(q,[0,1],[60,0])+"px) scale("+q+")"}}><div style={{fontSize:30,color:"#00E5FF",fontWeight:800}}>{n}</div><div dir="rtl" style={{fontSize:31,color:"#fff",fontWeight:800,marginTop:30}}>{t}</div></div>;})}
 </div>;
};
const Finale: React.FC = () => {
 const f=useCurrentFrame(),p=show(f,beatFrame("finale"),beatFrame("finale")+18,1350-10,1350);
 return <div style={{position:"absolute",left:80,right:80,top:650,textAlign:"center",opacity:p,transform:"scale("+(0.9+p*.1)+")"}}><div style={{fontSize:76,fontWeight:800,color:"#fff"}}>أبو محمد <span style={{color:"#00E5FF"}}>تك</span></div><div style={{fontSize:38,color:"#a7b8d3",marginTop:28}}>اشترك وكن جزءاً من المستقبل</div><div style={{width:220,height:8,background:"#00E5FF",borderRadius:8,margin:"34px auto"}}/></div>;
};
const ThreeDimensionalStage: React.FC = () => {
 const f=useCurrentFrame();
 return <div style={{position:"absolute",inset:0,opacity:.32,pointerEvents:"none"}}><ThreeCanvas width={1080} height={1920} orthographic camera={{position:[0,0,100],zoom:2}}><ambientLight intensity={.6}/><pointLight position={[30,40,50]} intensity={2} color="#00E5FF"/><mesh rotation={[f/140,f/170,0]}><torusKnotGeometry args={[18,2.2,120,12]}/><meshStandardMaterial color="#258BFF" metalness={.72} roughness={.24}/></mesh></ThreeCanvas></div>;
};
const CinematicGrade: React.FC = () => <AbsoluteFill style={{pointerEvents:"none",zIndex:60}}><AbsoluteFill style={{background:theme.colors.primary,mixBlendMode:"soft-light",opacity:.12}}/><AbsoluteFill style={{background:"radial-gradient(ellipse at center,transparent 54%,rgba(0,0,0,.32) 100%)"}}/></AbsoluteFill>;

const accentFor=(key:string)=>key==="claude"?"#D97757":key==="gemini"?"#8C7BFF":key==="python"?"#F2C14E":key==="typescript"?"#3B82F6":key==="github"?"#DCE7F7":key==="cloud"?"#258BFF":key==="coding"?"#875CFF":"#00E5FF";
export const MainVideo: React.FC = () => {
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const active=generatedWordTriggers.filter(item=>frame>=item.startFrame && frame<item.endFrame+24).sort((a,b)=>b.startFrame-a.startFrame)[0];
 const focus=active? spring({frame:frame-active.startFrame,fps,config:{damping:18,stiffness:90,mass:.8}}):0;
 const punch=active?1+0.12*focus:1;
 const cameraScale=1.015+frame/1350*.055+Math.sin(frame/95)*.006+(punch-1);
 const cameraX=Math.sin(frame/120)*13,cameraY=Math.cos(frame/145)*11;
 const accent=active?accentFor(active.key):theme.colors.accent;
 return <AbsoluteFill style={{background:theme.colors.background,fontFamily:theme.fonts.arabic,overflow:"hidden"}}>
   <Backdrop accent={accent}/>
   <AbsoluteFill style={{filter:"blur(18px)",opacity:.42,transform:"scale(1.12)"}}><FloatingOrb x={-40} y={490} size={260} delay={10}/><FloatingOrb x={850} y={1050} size={210} delay={25}/><FloatingOrb x={60} y={1480} size={180} delay={40}/></AbsoluteFill>
   <AbsoluteFill style={{transform:"translate("+cameraX+"px,"+cameraY+"px) scale("+cameraScale+")",transformOrigin:"50% 48%"}}>
     <ThreeDimensionalStage/><SharedCore/><BrandChip/><IntroOrbit/><PhoneCloud/><NeuralBrain/><CodeTerminal/><ValueCards/><Finale/>
   </AbsoluteFill>
   <AbsoluteFill style={{pointerEvents:"none",zIndex:32,background:"radial-gradient(circle at 50% 48%,"+accent+"22,transparent 55%)",opacity:active?focus*.72:0}}/>
   <WordTriggeredTools/><CinematicGrade/>
   <Sequence from={0}><Audio src={staticFile(voiceoverAsset)} volume={1}/></Sequence>
   <Sequence from={0}><Audio src={staticFile("sfx/ambient-bed.wav")} volume={.158}/></Sequence>
   <Sequence from={Math.max(0,beatFrame("brand")-3)}><Audio src={staticFile("sfx/impact.wav")} volume={.24}/></Sequence>
   <Sequence from={Math.max(0,beatFrame("ai")-3)}><Audio src={staticFile("sfx/whoosh.wav")} volume={.13}/></Sequence>
   <Sequence from={Math.max(0,beatFrame("code")-3)}><Audio src={staticFile("sfx/keyboard.wav")} volume={.22}/></Sequence>
   <Sequence from={Math.max(0,beatFrame("results")-3)}><Audio src={staticFile("sfx/whoosh.wav")} volume={.12}/></Sequence>
   <Sequence from={Math.max(0,beatFrame("finale")-3)}><Audio src={staticFile("sfx/chime.wav")} volume={.16}/></Sequence>
   {generatedWordTriggers.filter(item=>item.kind==="brand").map(item=><Sequence key={item.key+"-"+item.startFrame} from={Math.max(0,item.startFrame-3)}><Audio src={staticFile(item.key==="chatgpt"?"sfx/impact.wav":item.key==="claude"?"sfx/whoosh.wav":item.key==="gemini"?"sfx/chime.wav":"sfx/click.wav")} volume={.12}/></Sequence>)}
   <CaptionTrack/>
 </AbsoluteFill>;
};
