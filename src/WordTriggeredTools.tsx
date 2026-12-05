import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath, interpolatePath } from "@remotion/paths";
import { Circle, Rect, Star } from "@remotion/shapes";
import {
  BrainCircuit, Cloud, PanelsTopLeft, Code2, Image as ImageIcon, Database, Lightbulb,
  ChartNoAxesCombined, TrendingUp, GraduationCap, Rocket, Workflow, Sparkles, Globe2,
  Network, Layers3, Cpu, ShieldCheck, Terminal, Smartphone, Bot, type LucideIcon,
} from "lucide-react";
import { siOpenai, siAnthropic, siGooglegemini, siPython, siTypescript, siGithub } from "simple-icons";
import { generatedWordTriggers } from "./generated-captions";

type Trigger = typeof generatedWordTriggers[number];
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const icons:Record<string,LucideIcon>={BrainCircuit,Cloud,PanelsTopLeft,Code2,Image:ImageIcon,Database,Lightbulb,ChartNoAxesCombined,TrendingUp,GraduationCap,Rocket,Workflow,Sparkles,Globe2,Network,Layers3,Cpu,ShieldCheck,Terminal,Smartphone,Bot};
const brands:Record<string,{path:string;hex:string;title:string}>={openai:siOpenai,anthropic:siAnthropic,gemini:siGooglegemini,python:siPython,typescript:siTypescript,github:siGithub};
const pathA="M 16 80 C 16 25 70 10 100 42 C 130 74 105 132 62 126 C 20 120 14 75 48 55";
const pathB="M 18 18 L 142 18 L 142 142 L 18 142 Z";
const AnimatedMark:React.FC<{item:Trigger;progress:number}> = ({item,progress})=>{
 const brand=brands[item.icon];
 if(brand) return <svg viewBox="0 0 160 160" width="100%" height="100%" role="img" aria-label={brand.title}><path d={brand.path} fill={"#"+brand.hex}/></svg>;
 const Icon=icons[item.icon]??Sparkles;
 const morph=interpolatePath(progress,pathA,pathB);
 const evolved=evolvePath(progress,morph);
 return <svg viewBox="0 0 160 160" width="100%" height="100%" fill="none">
   <g opacity={.18+progress*.12}><Circle radius={64} fill={item.color}/><Circle radius={78} fill="none" stroke={item.color} strokeWidth={2}/></g>
   <path d={morph} stroke={item.color} strokeWidth={3} fill="none" strokeDasharray={evolved.strokeDasharray} strokeDashoffset={evolved.strokeDashoffset}/>
   <foreignObject x="25" y="25" width="110" height="110"><div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",color:item.color}}><Icon size={90} strokeWidth={1.7}/></div></foreignObject>
   <g transform={"translate(80 80)"}><Star points={8} innerRadius={49} outerRadius={58} fill="none" stroke={item.color} strokeWidth={2} opacity={progress*.55}/><Rect width={112} height={112} cornerRadius={24} fill="none" stroke={item.color} strokeWidth={1.5} opacity={progress*.25}/></g>
 </svg>;
};
const ToolBadge:React.FC<{item:Trigger;index:number;frame:number;fps:number}> = ({item,index,frame,fps})=>{
 const local=frame-item.startFrame;
 const p=spring({frame:local-index*2,fps,config:{damping:item.kind==="brand"?13:17,stiffness:item.kind==="brand"?150:115,mass:.72}});
 const styleIndex=item.startFrame%4;
 const rotate=styleIndex===0?interpolate(p,[0,1],[-150,0]):styleIndex===1?interpolate(p,[0,1],[18,0]):styleIndex===2?interpolate(p,[0,1],[-35,0]):0;
 const enterX=styleIndex===1?interpolate(p,[0,1],[520,0]):styleIndex===3?interpolate(p,[0,1],[-420,0]):0;
 const enterY=styleIndex===2?interpolate(p,[0,1],[220,0]):interpolate(p,[0,1],[48,0]);
 const scale=styleIndex===2?interpolate(p,[0,.65,1],[.2,1.18,1]):interpolate(p,[0,1],[.55,1]);
 const exit=interpolate(frame,[item.endFrame+20,item.endFrame+32],[1,0],clamp);
 const accent=item.color;
 return <div style={{position:"absolute",left:112,right:112,top:570,height:470,display:"flex",alignItems:"center",justifyContent:"center",gap:36,
  opacity:exit,transform:"translate("+enterX+"px,"+enterY+"px) rotate("+rotate+"deg) scale("+scale+")",transformOrigin:"center center"}}>
  <div style={{position:"absolute",width:520,height:420,borderRadius:"50%",background:"radial-gradient(ellipse,"+accent+"30,transparent 70%)",filter:"blur(24px)"}}/>
  <div style={{position:"relative",width:250,height:250,flex:"0 0 250px",padding:28,boxSizing:"border-box",borderRadius:58,
   background:"linear-gradient(145deg,rgba(19,43,72,.98),rgba(5,15,31,.98))",border:"2px solid "+accent+"AA",
   boxShadow:"0 22px 65px rgba(0,0,0,.3),0 0 36px "+accent+"38,inset 0 0 24px "+accent+"16"}}>
   <AnimatedMark item={item} progress={p}/>
  </div>
  <div dir="rtl" lang="ar" style={{position:"relative",minWidth:320,maxWidth:470,textAlign:"right"}}>
   <div style={{fontFamily:"Cairo,sans-serif",fontSize:56,fontWeight:800,color:"#fff",textShadow:"0 0 24px "+accent+"55",lineHeight:1.25}}>{item.label}</div>
   <div dir="ltr" style={{fontSize:26,fontWeight:700,color:accent,marginTop:9}}>{item.kind==="brand"?item.label:"KEY CONCEPT"}</div>
   <div style={{marginTop:20,width:210,height:5,borderRadius:5,background:accent,transformOrigin:"right",transform:"scaleX("+p+")"}}/>
   <div style={{marginTop:17,color:"#A7B8D3",fontSize:22,fontWeight:600}}>مفهوم من النص المنطوق</div>
  </div>
 </div>;
};
export const WordTriggeredTools:React.FC=()=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const active=generatedWordTriggers.filter(item=>frame>=item.startFrame && frame<item.endFrame+32).sort((a,b)=>b.startFrame-a.startFrame)[0];
 if(!active)return <AbsoluteFill style={{zIndex:35,pointerEvents:"none"}}/>;
 return <AbsoluteFill style={{zIndex:35,pointerEvents:"none",overflow:"hidden"}}><ToolBadge item={active} index={0} frame={frame} fps={fps}/></AbsoluteFill>;
};
