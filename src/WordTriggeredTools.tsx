import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { generatedWordTriggers } from "./generated-captions";

type Trigger = typeof generatedWordTriggers[number];
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const Glyph: React.FC<{kind:string;color:string}> = ({kind,color}) => {
  if (kind === "chatgpt") return <svg viewBox="0 0 160 160" width="100%" height="100%" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M80 23c-17-15-43-4-45 18-21 4-29 29-16 45-8 20 8 42 30 40 12 20 41 20 52 1 22 4 40-16 32-37 14-17 5-43-16-48-2-22-25-33-43-19Z"/>
    <path d="M80 23v114M35 41l90 78M25 87l110-16M50 126l60-91"/>
  </svg>;
  if (kind === "claude") return <svg viewBox="0 0 160 160" width="100%" height="100%">
    {Array.from({length:14}).map((_,i)=><path key={i} d="M80 22v-9" stroke={color} strokeWidth="5" strokeLinecap="round" transform={`rotate(${i*25.7} 80 80)`}/>)}
    <circle cx="80" cy="80" r="43" fill={color} fillOpacity=".13" stroke={color} strokeWidth="4"/>
    <path d="M80 45 89 70 115 80 89 90 80 115 71 90 45 80 71 70Z" fill={color}/>
  </svg>;
  if (kind === "gemini") return <svg viewBox="0 0 160 160" width="100%" height="100%">
    <defs><linearGradient id="gemGlow"><stop stopColor="#6DE6FF"/><stop offset=".55" stopColor="#8B7BFF"/><stop offset="1" stopColor="#F3A6FF"/></linearGradient></defs>
    <path d="M80 12C90 52 108 70 148 80 108 90 90 108 80 148 70 108 52 90 12 80 52 70 70 52 80 12Z" fill="url(#gemGlow)"/>
    <path d="M25 28 31 46 49 52 31 58 25 76 19 58 1 52 19 46Z M130 108 136 126 154 132 136 138 130 156 124 138 106 132 124 126Z" fill="#B8C8FF"/>
  </svg>;
  if (kind === "python") return <svg viewBox="0 0 160 160" width="100%" height="100%">
    <path d="M80 15c-38 0-37 17-37 37v19h47v9H29c-19 0-25 16-25 38s11 28 30 28h17v-23c0-18 13-31 31-31h39V49c0-22-12-34-41-34Z" fill="#3776AB"/>
    <path d="M80 145c38 0 37-17 37-37V89H70v-9h61c19 0 25-16 25-38s-11-28-30-28h-17v23c0 18-13 31-31 31H39v43c0 22 12 34 41 34Z" fill="#FFD343"/>
    <circle cx="62" cy="38" r="5" fill="#fff"/><circle cx="98" cy="122" r="5" fill="#fff"/>
  </svg>;
  if (kind === "typescript") return <svg viewBox="0 0 160 160" width="100%" height="100%">
    <rect x="12" y="12" width="136" height="136" rx="16" fill="#3178C6"/>
    <path d="M35 57h90M80 57v64M104 85c-20-15-39 5-19 17 21 12 0 32-21 17" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round"/>
  </svg>;
  if (kind === "github") return <svg viewBox="0 0 160 160" width="100%" height="100%" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M80 17a63 63 0 0 0-20 123c5 1 7-2 7-5v-17c-28 6-34-12-34-12-5-11-11-14-11-14-9-6 1-6 1-6 10 1 15 10 15 10 9 15 23 11 29 8 1-7 4-11 7-14-22-3-45-11-45-50 0-11 4-20 10-27-1-3-4-13 1-27 0 0 9-3 29 10a99 99 0 0 1 53 0c20-13 29-10 29-10 5 14 2 24 1 27 6 7 10 16 10 27 0 39-23 47-45 50 4 4 7 9 7 18v27c0 3 2 6 7 5A63 63 0 0 0 80 17Z" fill={color} fillOpacity=".12"/>
  </svg>;
  return <svg viewBox="0 0 180 150" width="100%" height="100%" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
    {kind==="cloud"?<><path d="M45 110h92c25 0 30-35 7-43-6-34-51-43-70-15-23-6-44 11-40 34-22 5-17 24 11 24Z"/><path d="M90 48v62m-22-22 22 22 22-22"/></>:
    kind==="apps"?<><rect x="26" y="15" width="52" height="52" rx="12"/><rect x="102" y="15" width="52" height="52" rx="12"/><rect x="26" y="91" width="52" height="44" rx="12"/><rect x="102" y="91" width="52" height="44" rx="12"/><path d="M43 41h18m-9-9v18m66-9h18"/></>:
    <><path d="m45 45-30 30 30 30m90-60 30 30-30 30M103 25 77 125"/><circle cx="90" cy="75" r="64" strokeDasharray="7 12" opacity=".5"/></>}
  </svg>;
};

const ToolBadge: React.FC<{item:Trigger;index:number;frame:number;fps:number}> = ({item,index,frame,fps}) => {
  const local = frame - item.startFrame;
  const p = spring({frame:local - index*3,fps,config:{damping:item.kind==="elastic"?11:16,stiffness:item.kind==="burst"?190:125,mass:.7}});
  const spin = item.kind==="spiral" ? interpolate(p,[0,1],[-210,0]) : item.kind==="elastic" ? interpolate(p,[0,1],[-18,0]) : 0;
  const scale = item.kind==="burst" ? interpolate(p,[0,.65,1],[.15,1.22,1]) : interpolate(p,[0,1],[.45,1]);
  const tilt = item.kind==="elastic" ? interpolate(p,[0,1],[-13,0]) : 0;
  const draw = interpolate(p,[0,1],[160,0]);
  const exit = interpolate(frame,[item.endFrame+26,item.endFrame+38],[1,0],clamp);
  const visible = frame >= item.startFrame && frame < item.endFrame+38;
  if (!visible) return null;
  const tool = ["chatgpt","claude","gemini","python","typescript","github"].includes(item.key);
  const top = item.key==="chatgpt" || item.key==="claude" || item.key==="gemini" ? 455 : 520;
  return <div style={{position:"absolute",top,left:tool?190:170,width:tool?700:740,height:tool?430:390,
    display:"flex",alignItems:"center",justifyContent:"center",gap:34,pointerEvents:"none",
    opacity:exit,transform:`translateY(${interpolate(p,[0,1],[55,0])}px) rotate(${spin+tilt}deg) scale(${scale})`}}>
    <div style={{position:"absolute",width:360,height:360,borderRadius:"50%",background:`radial-gradient(circle,${item.color}38,transparent 68%)`,filter:"blur(18px)"}}/>
    <div style={{position:"relative",width:tool?230:250,height:tool?230:250,borderRadius:tool?58:40,
      background:"linear-gradient(145deg,rgba(19,43,72,.97),rgba(5,15,31,.98))",
      border:`2px solid ${item.color}AA`,boxShadow:`0 0 48px ${item.color}44, inset 0 0 28px ${item.color}18`,
      padding:36,boxSizing:"border-box"}}>
      <Glyph kind={item.key} color={item.color}/>
      {item.kind==="draw" && <svg viewBox="0 0 180 150" style={{position:"absolute",inset:36,width:"calc(100% - 72px)",height:"calc(100% - 72px)"}}><path d="M12 130Q35 18 90 75T168 20" fill="none" stroke={item.color} strokeWidth="4" strokeDasharray="160" strokeDashoffset={draw}/></svg>}
      {item.kind==="burst" && <svg viewBox="0 0 300 300" style={{position:"absolute",inset:-25,width:300,height:300}}>{Array.from({length:12}).map((_,i)=><path key={i} d="M150 12v28" stroke={item.color} strokeWidth="4" strokeLinecap="round" transform={`rotate(${i*30} 150 150)`} opacity={p}/>)}</svg>}
    </div>
    <div dir="rtl" style={{position:"relative",minWidth:260,textAlign:"right"}}>
      <div style={{fontFamily:"Cairo,sans-serif",fontSize:58,fontWeight:800,color:"#fff",textShadow:`0 0 24px ${item.color}55`}}>{item.label}</div>
      <div style={{marginTop:12,width:210,height:5,borderRadius:5,background:item.color,transformOrigin:"right",transform:`scaleX(${p})`}}/>
      <div style={{marginTop:17,color:"#A7B8D3",fontSize:22,fontWeight:600}}>{tool?"أداة تصنع فرقاً":"فكرة تتحول إلى تطبيق"}</div>
    </div>
  </div>;
};

export const WordTriggeredTools: React.FC = () => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig();
  const active=generatedWordTriggers.filter((item)=>frame>=item.startFrame && frame<item.endFrame+38);
  return <AbsoluteFill style={{zIndex:35,pointerEvents:"none",overflow:"hidden"}}>
    {active.map((item,index)=><ToolBadge key={item.key+"-"+item.startFrame} item={item} index={index} frame={frame} fps={fps}/>)}
  </AbsoluteFill>;
};
