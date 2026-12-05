import "@fontsource/cairo/400.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import React from "react";
import {
  AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming, type TransitionPresentationComponentProps } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { slide } from "@remotion/transitions/slide";
import { flip } from "@remotion/transitions/flip";
import { fade } from "@remotion/transitions/fade";
import { theme } from "./theme";

const FPS = 30;
const TRANSITION = 12;
const DURATIONS = [192, 252, 282, 282, 222, 180] as const;
const enter = (frame: number, delay = 0, stiffness = 135) =>
  spring({ frame: frame - delay, fps: FPS, config: { damping: 16, stiffness, mass: 0.78 } });
const lift = (p: number, distance = 54) =>
  interpolate(p, [0, 1], [distance, 0], { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const Backdrop: React.FC<{variant?: number}> = ({ variant = 0 }) => {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 46 + variant * 0.8) * 54;
  return <AbsoluteFill style={{ overflow: "hidden", background: theme.colors.background }}>
    <div style={{ position: "absolute", inset: -120, background:
      "radial-gradient(ellipse at " + (24 + drift / 18) + "% " + (22 + variant * 9) + "%," + theme.colors.primary + "55,transparent 42%)," +
      "radial-gradient(ellipse at " + (82 - drift / 24) + "% 78%," + theme.colors.violet + "35,transparent 39%)," +
      "linear-gradient(150deg," + theme.colors.background + "," + theme.colors.backgroundMid + " 52%," + theme.colors.backgroundDeep + ")",
      transform: "scale(1.12) rotate(" + (Math.sin(f / 100) * 1.4) + "deg)" }} />
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0,opacity:0.18}}>
      {Array.from({length:13}).map((_,i)=><line key={"v"+i} x1={i*100-120} y1="0" x2={i*100+240} y2="1920" stroke={theme.colors.grid} strokeWidth="1"/>)}
      {Array.from({length:17}).map((_,i)=><line key={"h"+i} x1="0" y1={i*120+((f*0.18)%120)} x2="1080" y2={i*120+((f*0.18)%120)} stroke={theme.colors.grid} strokeWidth="1" opacity=".35"/>)}
      {Array.from({length:22}).map((_,i)=><circle key={"p"+i} cx={(i*173+f*0.42)%1160-40} cy={(i*283+f*0.2)%1980} r={2+(i%3)} fill={theme.colors.accent} opacity=".65"/>)}
    </svg>
  </AbsoluteFill>;
};

const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const grain = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.88' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\")";
  return <AbsoluteFill style={{pointerEvents:"none",zIndex:30}}>
    <AbsoluteFill style={{background: "linear-gradient(180deg,rgba(4,7,17,.10),transparent 25%,transparent 75%,rgba(4,7,17,.30))",mixBlendMode:"soft-light"}}/>
    <AbsoluteFill style={{backgroundImage:grain,backgroundSize:"180px",backgroundPosition:(f*5%180)+"px "+(f*9%180)+"px",opacity:.045,mixBlendMode:"screen"}}/>
    <AbsoluteFill style={{background:"radial-gradient(ellipse at center,transparent 48%,rgba(0,0,0,.38) 100%)"}}/>
  </AbsoluteFill>;
};

const BrandMark: React.FC<{size?:number}> = ({size=210}) => {
  const f=useCurrentFrame();
  const p=enter(f,2,165);
  return <div style={{width:size,height:size,transform:"scale("+p+") rotate("+(Math.sin(f/35)*2)+"deg)",filter:"drop-shadow(0 0 24px "+theme.colors.primary+"66)"}}>
    <svg viewBox="0 0 220 220" width="100%" height="100%">
      <defs><linearGradient id="brandG" x1="0" y1="0" x2="1" y2="1"><stop stopColor={theme.colors.accent}/><stop offset="1" stopColor={theme.colors.primary}/></linearGradient></defs>
      <path d="M110 8 202 61 202 159 110 212 18 159 18 61Z" fill="#101d36" stroke="url(#brandG)" strokeWidth="5"/>
      <path d="M72 78 43 110 72 142 M148 78 177 110 148 142" fill="none" stroke={theme.colors.accent} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="m124 66-28 88" stroke={theme.colors.text} strokeWidth="9" strokeLinecap="round"/>
      <rect x="88" y="20" width="44" height="20" rx="8" fill={theme.colors.primary}/>
      {Array.from({length:5}).map((_,i)=><path key={i} d={"M"+(91+i*10)+" 20 V"+(8+(i%2)*5)} stroke={theme.colors.accent} strokeWidth="3" strokeLinecap="round"/>)}
      <circle cx="110" cy="181" r="5" fill={theme.colors.accent}/>
    </svg>
  </div>;
};

const Header: React.FC<{tag:string;title:string;subtitle?:string;delay?:number}> = ({tag,title,subtitle,delay=5}) => {
  const f=useCurrentFrame(); const p=enter(f,delay);
  return <div dir="rtl" lang="ar" style={{position:"absolute",top:145,left:70,right:70,textAlign:"center",opacity:p,transform:"translateY("+lift(p,42)+"px) scale("+(0.96+p*.04)+")"}}>
    <div style={{display:"inline-block",padding:"12px 26px",borderRadius:40,border:"1px solid "+theme.colors.primary+"77",background:theme.colors.surface,color:theme.colors.accent,fontSize:25,fontWeight:700}}>{tag}</div>
    <div style={{color:theme.colors.text,fontSize:66,fontWeight:800,lineHeight:1.25,marginTop:28,textShadow:"0 8px 35px rgba(0,0,0,.28)"}}>{title}</div>
    {subtitle?<div style={{color:theme.colors.muted,fontSize:29,lineHeight:1.7,marginTop:18}}>{subtitle}</div>:null}
  </div>;
};

const Opening: React.FC = () => {
  const f=useCurrentFrame(); const p=enter(f,5,155);
  const glow=0.45+Math.sin(f/8)*0.16;
  return <AbsoluteFill>
    <Backdrop variant={0}/>
    <div style={{position:"absolute",top:270,left:0,right:0,display:"flex",justifyContent:"center"}}><BrandMark size={280}/></div>
    <div dir="rtl" lang="ar" style={{position:"absolute",top:630,left:65,right:65,textAlign:"center",opacity:p,transform:"translateY("+lift(p,90)+"px) scale("+(0.88+p*.12)+")"}}>
      <div style={{fontSize:32,fontWeight:700,color:theme.colors.accent,marginBottom:25}}>مرحباً بك في عالم المعرفة الرقمية</div>
      <div style={{fontSize:92,fontWeight:800,color:theme.colors.text,lineHeight:1.25}}>أبو محمد <span style={{color:theme.colors.primary,textShadow:"0 0 42px "+theme.colors.primary+Math.round(glow*255).toString(16)}}>تك</span></div>
      <div style={{fontSize:43,fontWeight:700,color:theme.colors.text,marginTop:38,lineHeight:1.5}}>التقنية تتطور… <span style={{color:theme.colors.accent}}>كن في المقدمة</span></div>
      <div style={{fontSize:27,color:theme.colors.muted,marginTop:28}}>تقنية • ذكاء اصطناعي • برمجة</div>
    </div>
    <Finish/>
  </AbsoluteFill>;
};

const DeviceIllustration: React.FC = () => {
  const f=useCurrentFrame(); const bob=Math.sin(f/13)*12;
  return <svg viewBox="0 0 900 700" width="900" height="700" style={{position:"absolute",top:620,left:90,overflow:"visible"}}>
    <defs><linearGradient id="phone" x1="0" y1="0" x2="1" y2="1"><stop stopColor={theme.colors.primary}/><stop offset="1" stopColor={theme.colors.violet}/></linearGradient></defs>
    <g transform={"translate(0 "+bob+")"}>
      <rect x="330" y="95" width="250" height="480" rx="42" fill="#0c1730" stroke="url(#phone)" strokeWidth="9"/>
      <rect x="350" y="135" width="210" height="385" rx="22" fill="#142542" stroke="#49618b" strokeWidth="2"/>
      <rect x="415" y="112" width="80" height="8" rx="4" fill="#6680ad"/>
      <circle cx="455" cy="542" r="13" fill="none" stroke={theme.colors.accent} strokeWidth="3"/>
      <path d="M390 230h130 M390 270h90 M390 310h115" stroke={theme.colors.accent} strokeWidth="10" strokeLinecap="round" opacity=".8"/>
      <rect x="388" y="360" width="132" height="90" rx="14" fill={theme.colors.primary} fillOpacity=".18" stroke={theme.colors.primary} strokeWidth="3"/>
      <path d="m415 405 25 22 50-48" fill="none" stroke={theme.colors.accent} strokeWidth="7" strokeLinecap="round"/>
      <path d="M270 210 C190 135 115 175 120 250 C45 260 55 365 130 375 H255" fill="none" stroke={theme.colors.accent} strokeWidth="5" strokeDasharray="12 12"/>
      <path d="M615 235 C690 155 770 185 770 255 C845 270 835 365 765 375 H625" fill="none" stroke={theme.colors.primary} strokeWidth="5" strokeDasharray="12 12"/>
      <path d="M100 370c-30-25-20-70 20-80 10-42 75-45 95-8 42-6 70 40 48 75 25 38-5 80-45 77H135c-38 0-57-33-35-64Z" fill="#142947" stroke={theme.colors.accent} strokeWidth="4"/>
      <path d="M700 380c-28-24-18-65 20-75 10-40 70-43 90-8 40-5 65 38 45 70 23 36-5 75-42 72H735c-35 0-53-30-35-59Z" fill="#142947" stroke={theme.colors.primary} strokeWidth="4"/>
      <path d="M150 330h35m-17-17v34 M760 330h35m-17-17v34" stroke={theme.colors.text} strokeWidth="5" strokeLinecap="round"/>
      <g transform="translate(450 60)"><path d="M0 0 18-18 36 0 18 18Z" fill={theme.colors.accent}/><path d="M18-18v-34 M18 18v34 M0 0h-34 M36 0h34" stroke={theme.colors.accent} strokeWidth="3"/></g>
      <g transform="translate(790 120) rotate(24)"><rect x="-24" y="-15" width="48" height="30" rx="7" fill="#182e50" stroke={theme.colors.accent} strokeWidth="3"/><path d="M-35-24 35 24 M-35 24 35-24" stroke={theme.colors.accent} strokeWidth="2"/></g>
    </g>
  </svg>;
};

const FeatureCard: React.FC<{title:string;detail:string;index:number}> = ({title,detail,index}) => {
  const f=useCurrentFrame(); const p=enter(f,18+index*5,145); const bob=Math.sin((f+index*11)/10)*6;
  return <div style={{width:285,minHeight:175,padding:"28px 22px",borderRadius:26,background:"linear-gradient(145deg,"+theme.colors.surface+",#0b1428)",border:"1px solid "+theme.colors.border,boxShadow:"0 22px 45px rgba(0,0,0,.24)",opacity:p,transform:"translateY("+(lift(p,65)+bob)+"px) scale("+(0.94+p*.06)+")",textAlign:"center"}}>
    <div style={{width:56,height:5,borderRadius:5,background:index===1?theme.colors.violet:theme.colors.primary,margin:"0 auto 20px"}}/>
    <div dir="rtl" style={{color:theme.colors.text,fontSize:29,fontWeight:800}}>{title}</div>
    <div dir="rtl" style={{color:theme.colors.muted,fontSize:21,marginTop:12,lineHeight:1.5}}>{detail}</div>
  </div>;
};

const Technology: React.FC = () => (
  <AbsoluteFill>
    <Backdrop variant={1}/>
    <Header tag="01 / عالم التقنية" title="كل جديد… في مكان واحد" subtitle="نقرّب لك أحدث الابتكارات ونشرح كيف تستفيد منها في حياتك اليومية."/>
    <DeviceIllustration/>
    <div style={{position:"absolute",left:55,right:55,bottom:185,display:"flex",justifyContent:"center",gap:20}}>
      <FeatureCard title="مواكبة التطور" detail="أخبار واتجاهات التقنية" index={0}/>
      <FeatureCard title="أدوات مفيدة" detail="حلول توفر وقتك وجهدك" index={1}/>
      <FeatureCard title="اتصال ومعرفة" detail="افهم العالم الرقمي" index={2}/>
    </div>
    <Finish/>
  </AbsoluteFill>
);

const NeuralNetwork: React.FC = () => {
  const f=useCurrentFrame();
  const nodes:[number,number][]=[[125,170],[125,340],[125,510],[320,100],[320,255],[320,410],[320,565],[520,170],[520,340],[520,510],[715,255],[715,425]];
  const links:[number,number][]=[[0,3],[0,4],[1,3],[1,4],[1,5],[2,5],[2,6],[3,7],[3,8],[4,7],[4,8],[4,9],[5,8],[5,9],[6,9],[7,10],[8,10],[8,11],[9,11]];
  return <svg viewBox="0 0 850 680" width="850" height="680" style={{position:"absolute",top:590,left:115}}>
    {links.map(([a,b],i)=><g key={i}>
      <line x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={theme.colors.primary} strokeWidth="3" opacity=".42"/>
      <circle
        cx={nodes[a][0] + (nodes[b][0] - nodes[a][0]) * (((f + i * 9) % 48) / 48)}
        cy={nodes[a][1] + (nodes[b][1] - nodes[a][1]) * (((f + i * 9) % 48) / 48)}
        r="7"
        fill={theme.colors.accent}
        opacity={0.35 + Math.sin((f + i * 9) / 4) * 0.3}
      />
    </g>)}
    {nodes.map(([x,y],i)=><g key={"n"+i}><circle cx={x} cy={y} r="18" fill="#102747" stroke={i%3===0?theme.colors.violet:theme.colors.accent} strokeWidth="4"/><circle cx={x} cy={y} r="5" fill={theme.colors.text}/></g>)}
    <g transform="translate(425 340)">
      <circle r="120" fill="#0c1a33" stroke={theme.colors.violet} strokeWidth="4" strokeDasharray="12 12"/>
      <path d="M0-72c-30-35-83-12-76 28-37 8-38 59-4 73-4 43 45 58 80 33 35 25 84 10 80-33 34-14 33-65-4-73 7-40-46-63-76-28Z" fill={theme.colors.primary} fillOpacity=".16" stroke={theme.colors.accent} strokeWidth="5"/>
      <path d="M0-68v130 M0-35c-24-24-52-7-42 16-27 11-14 45 12 42-4 26 18 35 30 20 M0-35c24-24 52-7 42 16 27 11 14 45-12 42 4 26-18 35-30 20" fill="none" stroke={theme.colors.accent} strokeWidth="4" strokeLinecap="round"/>
    </g>
  </svg>;
};

const Intelligence: React.FC = () => {
  const f=useCurrentFrame(); const p=enter(f,8);
  const points=[{t:"يفهم سؤالك",d:"يحلّل اللغة والسياق"},{t:"يقترح الحل",d:"يولّد أفكاراً وخيارات"},{t:"يسرّع عملك",d:"يساعدك على الإنجاز"}];
  return <AbsoluteFill>
    <Backdrop variant={2}/>
    <Header tag="02 / الذكاء الاصطناعي" title="ذكاء يحوّل الفكرة إلى إنجاز" subtitle="نشرح الأدوات الذكية ببساطة، ونحوّل المفاهيم إلى استخدامات عملية."/>
    <NeuralNetwork/>
    <div style={{position:"absolute",bottom:170,left:65,right:65,display:"flex",justifyContent:"center",gap:18}}>
      {points.map((item,i)=>{const q=enter(f,24+i*5);return <div key={item.t} style={{width:290,padding:"24px 20px",borderRadius:22,background:theme.colors.surface,border:"1px solid "+theme.colors.border,opacity:q,transform:"translateY("+lift(q,40)+"px) scale("+(0.95+q*.05)+")",textAlign:"center"}}>
        <div style={{fontSize:30,fontWeight:800,color:theme.colors.text}} dir="rtl">{item.t}</div>
        <div style={{fontSize:21,color:theme.colors.muted,marginTop:10}} dir="rtl">{item.d}</div>
      </div>})}
    </div>
    <Finish/>
  </AbsoluteFill>;
};

const CodeEditor: React.FC = () => {
  const f=useCurrentFrame();
  const ts='const assistant = await ai.create({\n  model: "smart-helper",\n  language: "ar",\n  tools: ["search", "analyze"]\n});';
  const py='result = model.generate("حلّل البيانات")\nprint(result)';
  const a=ts.slice(0,Math.max(0,Math.min(ts.length,Math.floor((f-28)*1.25))));
  const b=py.slice(0,Math.max(0,Math.min(py.length,Math.floor((f-125)*1.3))));
  const cursor=Math.floor(f/15)%2===0;
  return <div style={{position:"absolute",top:590,left:65,right:65}}>
    <div style={{borderRadius:26,overflow:"hidden",background:"#0a1324",border:"1px solid "+theme.colors.border,boxShadow:"0 30px 75px rgba(0,0,0,.42)"}}>
      <div style={{height:64,background:"#172742",display:"flex",alignItems:"center",padding:"0 24px",gap:12}}>
        <i style={{width:13,height:13,borderRadius:20,background:"#f07178"}}/><i style={{width:13,height:13,borderRadius:20,background:"#e8b45b"}}/><i style={{width:13,height:13,borderRadius:20,background:"#54c69a"}}/>
        <span style={{color:"#b8c9e4",fontSize:20,marginLeft:16}}>assistant.ts</span>
        <span style={{marginLeft:"auto",color:theme.colors.accent,fontSize:18}}>TYPESCRIPT</span>
      </div>
      <div style={{padding:"30px 34px 22px",fontFamily:"monospace",fontSize:25,lineHeight:1.9,color:"#d8e5f8",direction:"ltr",textAlign:"left",minHeight:220}}>
        <div style={{whiteSpace:"pre-wrap"}}>{a}<span style={{opacity:cursor?1:0,color:theme.colors.accent}}>▌</span></div>
        <div style={{height:1,background:"#263956",margin:"15px 0"}}/>
        <div style={{color:"#91a8c9",fontSize:18}}># Python • تحليل سريع</div>
        <div style={{whiteSpace:"pre-wrap",color:"#a9d98b"}}>{b}{cursor?"▌":""}</div>
      </div>
      <div style={{height:52,background:"#101d34",display:"flex",alignItems:"center",padding:"0 24px",color:"#8ca3c8",fontSize:18}}>● Connected <span style={{marginLeft:"auto"}}>UTF-8  |  Ln 08, Col 24</span></div>
    </div>
    <div style={{marginTop:18,borderRadius:20,overflow:"hidden",background:"#080f1e",border:"1px solid "+theme.colors.border,opacity:enter(f,155,145),transform:"translateY("+lift(enter(f,155,145),32)+"px)",boxShadow:"0 18px 42px rgba(0,0,0,.28)"}}>
      <div style={{height:42,display:"flex",alignItems:"center",padding:"0 22px",background:"#172742",color:"#9fb3d1",fontSize:17}}>
        <span style={{color:theme.colors.accent,marginRight:12}}>●</span> TERMINAL — طرفية النظام
        <span style={{marginLeft:"auto",fontSize:15}}>bash</span>
      </div>
      <div style={{padding:"14px 24px 18px",fontFamily:"monospace",fontSize:19,lineHeight:1.65,color:"#d7e5f7",direction:"ltr",textAlign:"left"}}>
        <div><span style={{color:theme.colors.accent}}>$</span> python run.py</div>
        <div style={{color:"#9bd7b1"}}>✓ Build completed — 6 scenes rendered</div>
        <div style={{color:"#9fb3d1"}}>45.00s  |  1080 × 1920  |  30 FPS</div>
      </div>
    </div>
    <div style={{marginTop:22,display:"flex",justifyContent:"center",gap:18}}>
      <div style={{padding:"16px 24px",borderRadius:18,background:theme.colors.surface,border:"1px solid "+theme.colors.border,color:theme.colors.accent,fontSize:22}}>TypeScript</div>
      <div style={{padding:"16px 24px",borderRadius:18,background:theme.colors.surface,border:"1px solid "+theme.colors.border,color:theme.colors.accent,fontSize:22}}>Python</div>
      <div style={{padding:"16px 24px",borderRadius:18,background:theme.colors.surface,border:"1px solid "+theme.colors.border,color:theme.colors.accent,fontSize:22}}>Automation</div>
    </div>
  </div>;
};

const Gear: React.FC<{x:number;y:number;r:number;reverse?:boolean}> = ({x,y,r,reverse=false}) => {
  const f=useCurrentFrame();
  return <g transform={"translate("+x+" "+y+") rotate("+(f*(reverse?-1:1)*1.1)+")"}>
    <circle r={r*.33} fill="none" stroke={theme.colors.primary} strokeWidth={r*.13} strokeDasharray="12 7"/>
    <circle r={r*.13} fill="none" stroke={theme.colors.accent} strokeWidth={r*.06}/>
    {Array.from({length:8}).map((_,i)=><rect key={i} x={-r*.07} y={-r*.48} width={r*.14} height={r*.2} rx="4" fill={theme.colors.primary} transform={"rotate("+(i*45)+")"}/>)}
  </g>;
};

const Development: React.FC = () => (
  <AbsoluteFill>
    <Backdrop variant={3}/>
    <Header tag="03 / البرمجة والتطوير" title="من سطر كود… إلى مشروع حقيقي" subtitle="نتعلّم البرمجة ونبني أدوات وتطبيقات خطوة بخطوة."/>
    <CodeEditor/>
    <svg viewBox="0 0 1080 250" width="100%" height="250" style={{position:"absolute",bottom:110}}>
      <Gear x={170} y={125} r={95}/><Gear x={850} y={125} r={78} reverse/>
      <path d="M290 125h500" stroke={theme.colors.accent} strokeWidth="3" strokeDasharray="8 15" opacity=".55"/>
      <circle cx="540" cy="125" r="12" fill={theme.colors.violet}/>
    </svg>
    <Finish/>
  </AbsoluteFill>
);

const WhyCard: React.FC<{title:string;detail:string;index:number}> = ({title,detail,index}) => {
  const f=useCurrentFrame(); const p=enter(f,16+index*6,145); const rotate=Math.sin((f+index*9)/17)*1.2;
  return <div style={{width:285,height:250,borderRadius:28,background:"linear-gradient(145deg,"+theme.colors.surface+",#0b1428)",border:"1px solid "+theme.colors.border,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",opacity:p,transform:"translateY("+lift(p,75)+"px) rotate("+rotate+"deg) scale("+(0.93+p*.07)+")",boxShadow:"0 24px 50px rgba(0,0,0,.24)"}}>
    <svg width="90" height="90" viewBox="0 0 90 90" fill="none" stroke={index===1?theme.colors.violet:theme.colors.accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      {index===0?<><rect x="18" y="12" width="54" height="66" rx="8"/><path d="M30 30h30M30 44h30M30 58h18"/></>:index===1?<><circle cx="45" cy="45" r="31"/><path d="M45 25v22l16 10"/><path d="M45 7v8M45 75v8"/></>:<><path d="M15 20h60v48H15z"/><path d="m26 42 12 12 26-27"/></>}
    </svg>
    <div dir="rtl" style={{fontSize:29,fontWeight:800,color:theme.colors.text,marginTop:22}}>{title}</div>
    <div dir="rtl" style={{fontSize:20,color:theme.colors.muted,marginTop:10}}>{detail}</div>
  </div>;
};

const Value: React.FC = () => {
  const f=useCurrentFrame();
  const count=interpolate(enter(f,18,65),[0,1],[0,100],{easing:Easing.out(Easing.cubic),...clamp});
  const bars=[38,58,47,78,66,92,100];
  return <AbsoluteFill>
    <Backdrop variant={4}/>
    <Header tag="04 / لماذا أبو محمد تك؟" title="محتوى يقرّب لك المستقبل" subtitle="هدفنا أن تخرج من كل فيديو بمعرفة تستطيع استخدامها."/>
    <div style={{position:"absolute",top:650,left:85,right:85,display:"flex",justifyContent:"center",gap:22}}>
      <WhyCard title="شروحات عملية" detail="خطوات واضحة قابلة للتطبيق" index={0}/>
      <WhyCard title="تغطية أسبوعية" detail="أبرز جديد التقنية والذكاء" index={1}/>
      <WhyCard title="مشاريع حقيقية" detail="تعلّم بالبناء والتجربة" index={2}/>
    </div>
    <div style={{position:"absolute",top:1050,left:95,right:95,height:330,padding:34,borderRadius:28,background:"#101d34",border:"1px solid "+theme.colors.border}}>
      <div dir="rtl" style={{fontSize:25,color:theme.colors.muted}}>رحلة التعلّم المستمرة</div>
      <div style={{display:"flex",alignItems:"baseline",gap:12,marginTop:12}}>
        <span style={{fontSize:76,fontWeight:800,color:theme.colors.accent,fontVariantNumeric:"tabular-nums"}}>{Math.round(count)}%</span>
        <span dir="rtl" style={{fontSize:23,color:theme.colors.text}}>فضولك هو نقطة البداية</span>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:18}}>
        <svg viewBox="0 0 120 120" width="120" height="120">
          <circle cx="60" cy="60" r="47" fill="none" stroke="#293b5a" strokeWidth="10"/>
          <circle cx="60" cy="60" r="47" fill="none" stroke={theme.colors.accent} strokeWidth="10" strokeLinecap="round"
            strokeDasharray="295.3" strokeDashoffset={295.3 * (1 - count / 100)} transform="rotate(-90 60 60)"/>
          <text x="60" y="67" textAnchor="middle" fill={theme.colors.text} fontSize="22" fontWeight="700">{Math.round(count)}%</text>
        </svg>
        <svg viewBox="0 0 640 125" width="640" height="125">
          {bars.map((v,i)=>{const h=v*0.9*interpolate(enter(f,28+i*4),[0,1],[0,1],{easing:Easing.out(Easing.cubic),...clamp});return <rect key={i} x={20+i*88} y={115-h} width="48" height={h} rx="9" fill={i===6?theme.colors.violet:theme.colors.primary} opacity=".88"/>})}
        </svg>
      </div>
    </div>
    <Finish/>
  </AbsoluteFill>;
};

const CircleReveal = ({children,presentationDirection,presentationProgress}:TransitionPresentationComponentProps<Record<string,never>>) => {
  if(presentationDirection==="exiting") return <>{children}</>;
  return <div style={{position:"absolute",inset:0,overflow:"hidden",clipPath:"circle("+(presentationProgress*155)+"% at 50% 48%)"}}>{children}</div>;
};

const Finale: React.FC = () => {
  const f=useCurrentFrame(); const p=enter(f,4,115);
  const bell=f<92?0:interpolate(spring({frame:f-92,fps:FPS,config:{damping:7,stiffness:250,mass:0.45}}),[0,1],[-18,0]);
  return <AbsoluteFill>
    <Backdrop variant={5}/>
    <div style={{position:"absolute",top:275,left:0,right:0,display:"flex",justifyContent:"center"}}><BrandMark size={300}/></div>
    <div dir="rtl" lang="ar" style={{position:"absolute",top:650,left:45,right:45,textAlign:"center",opacity:p,transform:"translateY("+lift(p,50)+"px) scale("+(0.95+p*.05)+")"}}>
      <div style={{fontSize:78,fontWeight:800,color:theme.colors.text}}>أبو محمد <span style={{color:theme.colors.accent}}>تك</span></div>
      <div style={{fontSize:33,color:theme.colors.muted,marginTop:18}}>معاً نكتشف ونفهم ونصنع التقنية</div>
      <div style={{margin:"68px auto 0",width:510,height:110,borderRadius:28,background:"linear-gradient(100deg,"+theme.colors.primary+","+theme.colors.violet+")",display:"flex",alignItems:"center",justifyContent:"center",gap:22,boxShadow:"0 20px 55px "+theme.colors.primary+"55",transform:"scale("+(1+Math.sin(f/10)*.012)+")"}}>
        <svg width="52" height="52" viewBox="0 0 64 64"><path d="M10 19h44v31H10z" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round"/><path d="m25 28 15 7-15 7z" fill="#fff"/></svg>
        <span style={{fontSize:38,fontWeight:800,color:"#fff"}}>اشترك الآن</span>
      </div>
      <div style={{margin:"40px auto 0",width:82,height:82,transform:"rotate("+bell+"deg)",transformOrigin:"50% 15%"}}>
        <svg viewBox="0 0 80 80" width="82" height="82" fill="none" stroke={theme.colors.accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 55h46l-7-10V32a16 16 0 0 0-32 0v13z"/><path d="M32 64a9 9 0 0 0 16 0M40 7v7"/>
          <path d="M9 24 3 18M71 24l6-6" stroke={theme.colors.violet}/>
        </svg>
      </div>
      <div style={{fontSize:30,lineHeight:1.7,color:theme.colors.text,fontWeight:700,marginTop:22}}>اشترك الآن وفعّل الجرس ليصلك كل جديد في عالم التقنية</div>
    </div>
    <Finish/>
    <Sequence from={88}><Audio src={staticFile("sfx/chime.wav")} volume={0.7}/></Sequence>
  </AbsoluteFill>;
};

export const MainVideo: React.FC = () => (
  <AbsoluteFill style={{fontFamily:theme.fonts.arabic,background:theme.colors.background}}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={DURATIONS[0]}><Opening/></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={wipe({direction:"from-left"})} timing={linearTiming({durationInFrames:TRANSITION})}/>
      <TransitionSeries.Sequence durationInFrames={DURATIONS[1]}><Technology/></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({direction:"from-top"})} timing={linearTiming({durationInFrames:TRANSITION})}/>
      <TransitionSeries.Sequence durationInFrames={DURATIONS[2]}><Intelligence/></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={flip({direction:"from-left"})} timing={linearTiming({durationInFrames:TRANSITION})}/>
      <TransitionSeries.Sequence durationInFrames={DURATIONS[3]}><Development/></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={{component:CircleReveal,props:{}}} timing={linearTiming({durationInFrames:TRANSITION})}/>
      <TransitionSeries.Sequence durationInFrames={DURATIONS[4]}><Value/></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames:TRANSITION})}/>
      <TransitionSeries.Sequence durationInFrames={DURATIONS[5]}><Finale/></TransitionSeries.Sequence>
    </TransitionSeries>
    <Sequence from={0}><Audio src={staticFile("sfx/impact.wav")} volume={0.78}/></Sequence>
    <Sequence from={177}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.58}/></Sequence>
    <Sequence from={417}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.56}/></Sequence>
    <Sequence from={687}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.56}/></Sequence>
    <Sequence from={957}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.56}/></Sequence>
    <Sequence from={1167}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.48}/></Sequence>
    <Sequence from={714}><Audio src={staticFile("sfx/keyboard.wav")} volume={0.32}/></Sequence>
    <Sequence from={760}><Audio src={staticFile("sfx/click.wav")} volume={0.42}/></Sequence>
    <Sequence from={965}><Audio src={staticFile("sfx/pop.wav")} volume={0.48}/></Sequence>
    <Sequence from={981}><Audio src={staticFile("sfx/pop.wav")} volume={0.48}/></Sequence>
    <Sequence from={997}><Audio src={staticFile("sfx/pop.wav")} volume={0.48}/></Sequence>
  </AbsoluteFill>
);
