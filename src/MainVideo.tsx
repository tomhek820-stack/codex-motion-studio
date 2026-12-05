import "@fontsource/cairo/400.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming, type TransitionPresentationComponentProps } from "@remotion/transitions";
import { Audio } from "@remotion/media";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { slide } from "@remotion/transitions/slide";
import { theme } from "./theme";


const TRANSITION = 12;
const SCENE = 162;
const LAST_SCENE = 150;

const enter = (frame: number, fps: number, delay = 0, stiffness = 125) =>
  spring({ frame: frame - delay, fps, config: { damping: 16, stiffness, mass: 0.8 } });
const rise = (p: number, distance = 48) => interpolate(p, [0, 1], [distance, 0], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const Mesh: React.FC<{ variant?: number }> = ({ variant = 0 }) => {
  const frame = useCurrentFrame();
  const fps = useVideoConfig().fps;
  const drift = Math.sin(frame / 38 + variant) * 42;
  return (
    <AbsoluteFill style={{ background: theme.colors.background, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -180, background:
        `radial-gradient(ellipse at ${24 + drift / 20}% ${30 + variant * 8}%, ${theme.colors.primary}42, transparent 42%), radial-gradient(ellipse at ${78 - drift / 18}% 76%, ${theme.colors.accent}24, transparent 38%), linear-gradient(135deg, ${theme.colors.backgroundDeep}, ${theme.colors.backgroundMid} 55%, ${theme.colors.background})`,
        transform: `scale(1.12) rotate(${Math.sin(frame / 90) * 2}deg)` }} />
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: 0.17 }}>
        {Array.from({ length: 18 }).map((_, i) => <line key={i} x1={i * 120} y1="0" x2={i * 120 - 180} y2="1080" stroke={theme.colors.grid} strokeWidth="1" />)}
        {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={(i * 237 + frame * 0.45) % 2050 - 60} cy={130 + (i % 4) * 270} r={2 + (i % 3)} fill={theme.colors.accent} />)}
      </svg>
    </AbsoluteFill>
  );
};

const Texture: React.FC = () => {
  const frame = useCurrentFrame();
  const fps = useVideoConfig().fps;
  return <AbsoluteFill style={{ pointerEvents: "none", zIndex: 20, background:
    "radial-gradient(ellipse at center, transparent 48%, rgba(0,0,0,.42) 100%)",
    opacity: 0.9 }}>
    <AbsoluteFill style={{ backgroundColor: theme.colors.primary, mixBlendMode: "soft-light", opacity: 0.07 }} />
    <div style={{ position: "absolute", inset: 0, opacity: 0.07, backgroundImage:
      'url("data:image/svg+xml,%3Csvg viewBox=%270 0 180 180%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.85%27 numOctaves=%272%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27 opacity=%270.65%27/%3E%3C/svg%3E")',
      backgroundPosition: `${frame * 3}px ${frame * 5}px` }} />
  </AbsoluteFill>;
};

const Copy: React.FC<{ eyebrow: string; title: string; detail: string; delay?: number }> = ({ eyebrow, title, detail, delay = 8 }) => {
  const frame = useCurrentFrame();
  const fps = useVideoConfig().fps;
  const p = enter(frame, fps, delay);
  return <div dir="rtl" lang="ar" style={{ position: "absolute", right: 190, top: 300, width: 820, textAlign: "right", opacity: p, transform: `translateY(${rise(p)}px) scale(${0.96 + p * 0.04})` }}>
    <div style={{ color: theme.colors.accent, fontSize: 24, fontWeight: 700, letterSpacing: 2, marginBottom: 22 }}>{eyebrow}</div>
    <div style={{ color: theme.colors.text, fontSize: 76, lineHeight: 1.2, fontWeight: 800, textShadow: "0 12px 42px rgba(0,0,0,.32)" }}>{title}</div>
    <div style={{ color: theme.colors.muted, fontSize: 29, lineHeight: 1.65, marginTop: 28, fontWeight: 500 }}>{detail}</div>
  </div>;
};

const Brain: React.FC = () => {
  const frame = useCurrentFrame();
  const fps = useVideoConfig().fps;
  const pulse = 1 + Math.sin(frame / 7) * 0.035;
  return <svg viewBox="0 0 520 520" width="510" height="510" style={{ position: "absolute", left: 210, top: 260, transform: `scale(${pulse})`, filter: `drop-shadow(0 0 24px ${theme.colors.primary}88)` }}>
    <defs><linearGradient id="brainG" x1="0" x2="1"><stop stopColor={theme.colors.primary}/><stop offset="1" stopColor={theme.colors.accent}/></linearGradient></defs>
    <circle cx="260" cy="260" r="205" fill="none" stroke={theme.colors.accent} strokeOpacity=".22" strokeWidth="2" strokeDasharray="5 14" />
    <path d="M260 90 C215 54 158 91 163 143 C112 151 99 213 131 244 C91 286 118 347 165 354 C161 415 222 442 260 407 C300 442 359 414 355 355 C406 341 426 286 389 246 C421 202 397 153 356 143 C359 91 302 55 260 90Z" fill="url(#brainG)" fillOpacity=".13" stroke="url(#brainG)" strokeWidth="8" />
    <path d="M260 92 V408 M260 140 C222 111 189 145 203 180 C166 182 157 220 187 240 C153 272 177 315 214 310 C206 350 235 377 260 361 M260 140 C299 111 331 145 317 180 C354 182 363 220 333 240 C367 272 343 315 306 310 C314 350 285 377 260 361" fill="none" stroke={theme.colors.accent} strokeWidth="5" strokeLinecap="round" />
    {[ [180,150],[340,150],[145,260],[375,260],[205,365],[315,365],[260,115] ].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="8" fill={theme.colors.accent} />)}
    <path d="M110 260 H65 M410 260 H455 M260 40 V10 M260 480 V510" stroke={theme.colors.primary} strokeWidth="3" strokeLinecap="round" />
  </svg>;
};

const Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const fps = useVideoConfig().fps;
  const p = enter(frame, fps, 4, 105);
  return <AbsoluteFill>
    <Mesh />
    <div style={{ position: "absolute", inset: 0, opacity: .4, background: "linear-gradient(90deg, transparent, rgba(255,255,255,.035), transparent)" }} />
    <Brain />
    <div dir="rtl" lang="ar" style={{ position: "absolute", right: 170, top: 275, width: 930, textAlign: "right", opacity: p, transform: `translateY(${rise(p, 70)}px) scale(${.9 + p * .1})` }}>
      <div style={{ color: theme.colors.accent, fontSize: 27, fontWeight: 700, marginBottom: 26 }}>دليلك إلى عصر جديد من الإنتاجية</div>
      <div style={{ color: theme.colors.text, fontSize: 86, lineHeight: 1.22, fontWeight: 800 }}>كيف يغيّر الذكاء الاصطناعي</div>
      <div style={{ color: theme.colors.primary, fontSize: 90, lineHeight: 1.25, fontWeight: 800, textShadow: `0 0 42px ${theme.colors.primary}66` }}>مستقبل أعمالك؟</div>
      <div style={{ marginTop: 34, color: theme.colors.muted, fontSize: 26 }}>من المهام المتكررة… إلى قرارات تصنع الفرق</div>
    </div>
    <Texture />
  </AbsoluteFill>;
};

const Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const fps = useVideoConfig().fps;
  const objects = [
    { x: 270, y: 260, r: -13, label: "ملفات", type: "file" },
    { x: 560, y: 570, r: 9, label: "مواعيد", type: "clock" },
    { x: 930, y: 230, r: 14, label: "مهام", type: "task" },
    { x: 1200, y: 590, r: -8, label: "تقارير", type: "file" },
  ];
  return <AbsoluteFill>
    <Mesh variant={1} />
    <Copy eyebrow="المشكلة • وقتك يتسرّب" title="المهام لا تنتهي…" detail="إدخال البيانات، متابعة الرسائل، التقارير، والمواعيد؛ تفاصيل صغيرة تستهلك ساعات ثمينة من يومك." />
    {objects.map((o,i)=>{
      const p=enter(frame, fps, 4+i*5, 90);
      const bob=Math.sin(frame/8+i)*13;
      return <div key={o.label} style={{ position:"absolute", left:o.x, top:o.y+bob, width:190, height:170, borderRadius:28, border:"1px solid rgba(255,255,255,.16)", background:"linear-gradient(145deg, rgba(34,50,78,.9), rgba(12,21,39,.85))", display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:14, opacity:p, transform:`translateY(${rise(p,60)}px) rotate(${o.r+Math.sin(frame/5+i)*2}deg)`, boxShadow:"0 22px 50px rgba(0,0,0,.24)" }}>
        <svg width="66" height="66" viewBox="0 0 64 64" fill="none" stroke={theme.colors.accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          {o.type==="file" ? <><path d="M17 7h21l10 10v40H17z"/><path d="M38 7v12h10M24 30h17M24 39h17M24 48h11"/></> : o.type==="clock" ? <><circle cx="32" cy="32" r="23"/><path d="M32 17v16l12 7"/></> : <><rect x="11" y="12" width="42" height="40" rx="6"/><path d="m20 32 8 8 17-19"/></>}
        </svg>
        <span dir="rtl" style={{ color:theme.colors.text, fontSize:23, fontWeight:700 }}>{o.label}</span>
      </div>;
    })}
    <div style={{ position:"absolute", left:760, top:425, width:92, height:92, borderRadius:22, border:"3px solid ${theme.colors.warning}", display:"grid", placeItems:"center", transform:`rotate(45deg) scale(${1+Math.sin(frame/6)*.05})`, background:"${theme.colors.warningSurface}" }}>
      <svg viewBox="0 0 48 48" width="48" height="48" style={{ transform:"rotate(-45deg)" }}><path d="M24 5 45 42H3Z" fill="none" stroke="${theme.colors.warning}" strokeWidth="3"/><path d="M24 17v12M24 35v1" stroke="${theme.colors.warning}" strokeWidth="4" strokeLinecap="round"/></svg>
    </div>
    <Texture />
  </AbsoluteFill>;
};

const Gear: React.FC<{x:number;y:number;size:number;reverse?:boolean}> = ({x,y,size,reverse=false}) => {
  const frame=useCurrentFrame();
  const fps=useVideoConfig().fps;
  return <g transform={`translate(${x} ${y}) rotate(${(reverse?-1:1)*frame*1.5})`}>
    <circle r={size*.34} fill="none" stroke={theme.colors.primary} strokeWidth={size*.13} strokeDasharray="14 7" />
    <circle r={size*.17} fill="none" stroke={theme.colors.accent} strokeWidth={size*.055}/>
    <circle r={size*.055} fill={theme.colors.accent}/>
    {Array.from({length:10}).map((_,i)=><rect key={i} x={-size*.065} y={-size*.49} width={size*.13} height={size*.19} rx={3} fill={theme.colors.primary} transform={`rotate(${i*36})`}/>)}
  </g>;
};

const Solution: React.FC = () => {
  const frame=useCurrentFrame();
  const fps = useVideoConfig().fps;
  const nodes=Array.from({length:9}).map((_,i)=>({x:260+(i%3)*115,y:280+Math.floor(i/3)*115}));
  const cards=[{t:"سرعة أعلى",d:"إنجاز في دقائق",n:"01"},{t:"دقة أكبر",d:"أخطاء أقل",n:"02"},{t:"توفير ذكي",d:"وقت وتكلفة",n:"03"}];
  return <AbsoluteFill>
    <Mesh variant={2}/>
    <div dir="rtl" style={{position:"absolute",right:190,top:220,width:850,textAlign:"right"}}>
      <div style={{color:theme.colors.accent,fontSize:24,fontWeight:700}}>الحل • أتمتة تفكر معك</div>
      <div style={{color:theme.colors.text,fontSize:75,fontWeight:800,marginTop:16}}>دع الذكاء يعمل عنك</div>
      <div style={{color:theme.colors.muted,fontSize:28,marginTop:20}}>اربط أدواتك، نظّم سير العمل، واترك للأنظمة الذكية المهام المتكررة.</div>
    </div>
    <svg viewBox="0 0 720 650" width="720" height="650" style={{position:"absolute",left:110,top:210}}>
      {nodes.map((a,i)=>nodes.slice(i+1).filter((_,j)=>(i+j)%3===0).map((b,j)=><line key={i+"-"+j} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={theme.colors.accent} strokeWidth="2" strokeOpacity={.22+((frame+i*8)%40)/90}/>))}
      {nodes.map((a,i)=><circle key={i} cx={a.x} cy={a.y} r={8+(i%3)*2} fill={theme.colors.accent} opacity={.6+Math.sin(frame/8+i)*.25}/>)}
      <Gear x={430} y={390} size={220}/><Gear x={570} y={280} size={155} reverse/>
    </svg>
    <div style={{position:"absolute",right:190,bottom:130,display:"flex",gap:22}}>
      {cards.map((c,i)=>{const p=enter(frame, fps,22+i*5);return <div key={c.n} style={{width:245,padding:"24px 25px",borderRadius:24,background:"rgba(20,34,57,.92)",border:"1px solid rgba(255,255,255,.12)",opacity:p,transform:`translateY(${rise(p,44)}px) scale(${.94+p*.06})`,boxShadow:"0 18px 44px rgba(0,0,0,.22)"}}>
        <svg width="54" height="54" viewBox="0 0 64 64" fill="none" stroke={theme.colors.accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">{i===0 ? <path d="M36 5 15 34h14l-3 25 24-34H35z"/> : i===1 ? <><circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="3"/><path d="m44 20 8-8"/></> : <><path d="M9 20h42a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5V16a7 7 0 0 1 7-7h35"/><path d="M42 34h14"/><circle cx="43" cy="34" r="2" fill={theme.colors.accent}/><path d="m19 32 6 6 12-14"/></>}</svg><div dir="rtl" style={{color:theme.colors.text,fontSize:27,fontWeight:800,marginTop:8}}>{c.t}</div><div dir="rtl" style={{color:theme.colors.muted,fontSize:19,marginTop:8}}>{c.d}</div>
      </div>})}
    </div>
    <Sequence from={20}><Audio src={staticFile("sfx/pop.wav")} volume={0.45}/></Sequence>
    <Sequence from={25}><Audio src={staticFile("sfx/pop.wav")} volume={0.45}/></Sequence>
    <Sequence from={30}><Audio src={staticFile("sfx/pop.wav")} volume={0.45}/></Sequence>
    <Texture/>
  </AbsoluteFill>;
};

const Results: React.FC = () => {
  const frame=useCurrentFrame();
  const fps = useVideoConfig().fps;
  const p=enter(frame, fps,10,75);
  const count=interpolate(spring({frame:frame-16,fps,config:{damping:22,stiffness:55}}),[0,1],[0,340],{easing:Easing.out(Easing.cubic),extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const bars=[42,58,49,72,66,91,100];
  const points=bars.map((v,i)=>`${80+i*86},${270-v*1.65}`).join(" ");
  return <AbsoluteFill>
    <Mesh variant={3}/>
    <div dir="rtl" style={{position:"absolute",right:150,top:130,width:600}}>
      <div style={{color:theme.colors.accent,fontSize:24,fontWeight:700}}>النتائج • أثر يمكن قياسه</div>
      <div style={{color:theme.colors.text,fontSize:70,fontWeight:800,marginTop:18}}>نتائج تتحدث بالأرقام</div>
      <div style={{color:theme.colors.muted,fontSize:26,marginTop:20}}>عندما تتولى الأتمتة الأعمال المتكررة، يتفرغ فريقك لما يصنع النمو.</div>
    </div>
    <div style={{position:"absolute",left:130,top:175,width:830,height:650,borderRadius:30,background:"linear-gradient(145deg,rgba(24,39,65,.96),rgba(10,18,34,.94))",border:"1px solid rgba(255,255,255,.14)",padding:36,opacity:p,transform:`translateY(${rise(p,40)}px)`,boxShadow:"0 30px 90px rgba(0,0,0,.3)"}}>
      <div dir="rtl" style={{color:theme.colors.muted,fontSize:22}}>لوحة أداء الأعمال <span style={{float:"left",color:theme.colors.accent}}>LIVE • 2026</span></div>
      <div style={{display:"flex",alignItems:"baseline",gap:15,marginTop:34}}><div style={{color:theme.colors.primary,fontSize:86,fontWeight:800,fontVariantNumeric:"tabular-nums"}}>+{Math.round(count)}%</div><div dir="rtl" style={{color:theme.colors.text,fontSize:24}}>كفاءة تشغيلية</div></div>
      <svg viewBox="0 0 700 330" width="100%" height="330" style={{marginTop:12}}>
        {[0,1,2,3].map(i=><line key={i} x1="40" y1={55+i*65} x2="680" y2={55+i*65} stroke="rgba(255,255,255,.1)" strokeDasharray="5 8"/>)}
        {bars.map((v,i)=>{const h=v*1.65*interpolate(enter(frame, fps,24+i*3,100),[0,1],[0,1],{easing:Easing.out(Easing.cubic),extrapolateLeft:"clamp",extrapolateRight:"clamp"});return <rect key={i} x={55+i*86} y={270-h} width="44" height={h} rx="8" fill={theme.colors.primary} opacity=".85"/>})}
        <polyline points={points} fill="none" stroke={theme.colors.accent} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="900" strokeDashoffset={interpolate(enter(frame, fps,36,75),[0,1],[900,0],{easing:Easing.out(Easing.cubic),extrapolateLeft:"clamp",extrapolateRight:"clamp"})}/>
        <circle cx="596" cy="105" r="8" fill={theme.colors.accent}/>
      </svg>
      <div dir="rtl" style={{display:"flex",justifyContent:"space-between",color:theme.colors.muted,fontSize:18}}><span>قبل الأتمتة</span><span>بعد الأتمتة</span><span>نمو مستمر</span></div>
    </div>
    <Texture/>
  </AbsoluteFill>;
};

const CircleMaskPresentation = ({
  children,
  presentationDirection,
  presentationProgress,
}: TransitionPresentationComponentProps<Record<string, never>>) => {
  if (presentationDirection === "exiting") return <>{children}</>;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: `circle(${presentationProgress * 155}% at 50% 50%)` }}>
      {children}
    </div>
  );
};

const Finale: React.FC = () => {
  const frame=useCurrentFrame();
  const fps = useVideoConfig().fps;
  const p=enter(frame, fps,3,90);
  const reveal=interpolate(enter(frame, fps,0,80),[0,1],[0,155],{easing:Easing.out(Easing.cubic),extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return <AbsoluteFill>
    <Mesh variant={4}/>
    <div style={{position:"absolute",left:0,right:0,top:0,bottom:0,clipPath:`circle(${reveal}% at 50% 48%)`,background:"radial-gradient(circle at 50% 45%, rgba(33,75,130,.6), rgba(5,10,20,.88) 60%)"}}/>
    <div style={{position:"absolute",left:"50%",top:360,width:220,height:220,transform:`translate(-50%,-50%) scale(${p}) rotate(${frame*.35}deg)`,filter:`drop-shadow(0 0 38px ${theme.colors.primary}88)`}}>
      <svg viewBox="0 0 220 220" width="220" height="220">
        <path d="M110 8 202 61 202 159 110 212 18 159 18 61Z" fill="none" stroke={theme.colors.accent} strokeWidth="3"/>
        <path d="M110 30 180 70 180 150 110 190 40 150 40 70Z" fill={theme.colors.primary} fillOpacity=".18" stroke={theme.colors.primary} strokeWidth="5"/>
        <path d="M110 58 154 83 154 137 110 162 66 137 66 83Z" fill={theme.colors.accent} fillOpacity=".22" stroke={theme.colors.accent} strokeWidth="4"/>
        <circle cx="110" cy="110" r="16" fill={theme.colors.text}/>
      </svg>
    </div>
    <div dir="rtl" lang="ar" style={{position:"absolute",top:535,left:0,right:0,textAlign:"center",opacity:p,transform:`translateY(${rise(p,30)}px)`}}>
      <div style={{fontSize:62,color:theme.colors.text,fontWeight:800}}>ابدأ التحوّل اليوم</div>
      <div style={{fontSize:28,color:theme.colors.accent,marginTop:20,fontWeight:700}}>اجعل الذكاء الاصطناعي شريك نموّك القادم</div>
      <div style={{fontSize:20,color:theme.colors.muted,marginTop:35}}>وقتك أثمن من أن تقضيه في المهام المتكررة</div>
    </div>
    <Texture/>
  </AbsoluteFill>;
};

export const MainVideo: React.FC = () => {
  return <AbsoluteFill style={{fontFamily:theme.fonts.arabic}}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={SCENE}><Opening/></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({direction:"from-left"})} timing={linearTiming({durationInFrames:TRANSITION})}/>
      <TransitionSeries.Sequence durationInFrames={SCENE}><Problem/></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={flip({direction:"from-left"})} timing={linearTiming({durationInFrames:TRANSITION})}/>
      <TransitionSeries.Sequence durationInFrames={SCENE}><Solution/></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({direction:"from-right"})} timing={linearTiming({durationInFrames:TRANSITION})}/>
      <TransitionSeries.Sequence durationInFrames={SCENE}><Results/></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={{component:CircleMaskPresentation,props:{}}} timing={linearTiming({durationInFrames:TRANSITION})}/>
      <TransitionSeries.Sequence durationInFrames={LAST_SCENE}><Finale/></TransitionSeries.Sequence>
    </TransitionSeries>
    <Sequence from={0}><Audio src={staticFile("sfx/impact.wav")} volume={0.72}/></Sequence>
    <Sequence from={SCENE-TRANSITION-3}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.55}/></Sequence>
    <Sequence from={SCENE*2-TRANSITION*2-3}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.5}/></Sequence>
    <Sequence from={SCENE*3-TRANSITION*3-3}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.5}/></Sequence>
    <Sequence from={SCENE*4-TRANSITION*4-3}><Audio src={staticFile("sfx/impact.wav")} volume={0.45}/></Sequence>
  </AbsoluteFill>;
};
