import {useEffect,useState,useRef,Fragment} from "react";
import {createPortal} from "react-dom";
const targets=[["hero",".stage-hero"],["nav",".navbar-container"],["trust",".trustbar"],["ceo",".ceo-header"],["services",".services-header"],["technology",".technology-header"],["about",".about-header"],["events",".event-header"],["contact",".contact-header"],["promo",".promo-header"],["footer",".footer"]];
function Fireworks(){
 const ref=useRef(null);
 useEffect(()=>{
  const canvas=ref.current, ctx=canvas.getContext("2d");
  if(!ctx)return;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const colors=["#f2d88e","#bda7d8","#9de0d2","#fff4dc"];
  let w=0,h=0,frame=0,last=0,next=0,visible=false,particles=[],rockets=[],serial=0;
  const random=(a,b)=>a+Math.random()*(b-a);
  const resize=()=>{const d=Math.min(devicePixelRatio||1,1.5);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);particles=[];rockets=[];next=0;};
  const burst=(r)=>{
   const count=w<768?18:36, speed=Math.min(w,h)*.28;
   for(let i=0;i<count;i++){
    const angle=(i/count)*Math.PI*2+random(-.1,.1),v=speed*random(.45,1.3);
    particles.push({x:r.x,y:r.y,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v,life:random(1.3,2.2),age:0,color:r.color,id:r.id});
   }
  };
  const tick=t=>{
   frame=0;if(!visible||document.hidden||motion.matches)return;
   const dt=last?Math.min((t-last)/1000,.05):0;last=t;
   ctx.clearRect(0,0,w,h);
   const active=new Set([...rockets.map(r=>r.id),...particles.map(p=>p.id)]);
   if(t>=next&&w&&h&&active.size<3){
    const id=serial++, side=id%2;
    const x=w*(side?random(.77,.90):random(.10,.23));
    rockets.push({id,x,y:h*.95,target:h*random(.16,.48),speed:random(.85,1.2),color:colors[id%colors.length]});
    next=t+random(550,850);
   }
   for(let j=rockets.length-1;j>=0;j--){
    const r=rockets[j],old=r.y;r.y-=h*r.speed*dt;
    ctx.globalAlpha=.9;ctx.strokeStyle=r.color;ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(r.x,old+10);ctx.lineTo(r.x,r.y);ctx.stroke();
    if(r.y<=r.target){burst(r);rockets.splice(j,1);}
   }
   for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.age+=dt;if(p.age>=p.life){particles.splice(i,1);continue;}
    const x=p.x,y=p.y;p.vx*=Math.exp(-1.1*dt);p.vy=p.vy*Math.exp(-1.1*dt)+h*.10*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    ctx.globalAlpha=Math.pow(1-p.age/p.life,.65);ctx.strokeStyle=p.color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-p.vx*.075,y-p.vy*.075);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,1.5,0,Math.PI*2);ctx.fill();
   }
   ctx.globalAlpha=1;frame=requestAnimationFrame(tick);
  };
  const sync=()=>{if(visible&&!document.hidden&&!motion.matches){if(!frame){last=0;frame=requestAnimationFrame(tick);}}else{cancelAnimationFrame(frame);frame=0;last=0;particles=[];rockets=[];next=0;ctx.clearRect(0,0,w,h);}};
  const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});io.observe(canvas);
  document.addEventListener("visibilitychange",sync);motion.addEventListener("change",sync);
  return()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();document.removeEventListener("visibilitychange",sync);motion.removeEventListener("change",sync);};
 },[]);
 return <canvas ref={ref} aria-hidden="true" style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}/>;
}
function Scene({type}){
 const large=type==="hero"||type==="footer";
 return <><div className={"aurora-scene aurora-scene--"+type} aria-hidden="true"><div className="aurora-back"/><div className="aurora-mid">{large&&<><Fireworks/></>}</div><div className="aurora-front">{Array.from({length:large?32:12},(_,i)=><i key={i} style={{left:(i%2?3+i*11%19:78+i*13%19)+"%",top:(i*31%90+5)+"%","--tone":["#e7c778","#bda7d8","#9de0d2"][i%3],animationDelay:-i*.37+"s",rotate:i*37+"deg"}}/>)}</div></div>{type==="footer"&&<div className="aurora-greeting">Feliz Año Nuevo · 2027</div>}{!large&&type!=="nav"&&type!=="trust"&&<div className="aurora-rule" aria-hidden="true"><span>✦</span></div>}</>;
}
export default function AuroraTheme(){
 const [nodes,setNodes]=useState([]);
 useEffect(()=>{let frame=0;const scan=()=>{frame=0;const next=targets.map(([type,s])=>({type,node:document.querySelector(s)})).filter(x=>x.node);setNodes(prev=>prev.length===next.length&&prev.every((x,i)=>x.node===next[i].node)?prev:next)};scan();const mo=new MutationObserver(()=>{if(!frame)frame=requestAnimationFrame(scan)});mo.observe(document.getElementById("root")||document.body,{childList:true,subtree:true});return()=>{mo.disconnect();cancelAnimationFrame(frame)}},[]);
 useEffect(()=>{const clean=[];const reduced=matchMedia("(prefers-reduced-motion: reduce)");for(const {node,type} of nodes){node.dataset.aurora=type;let frame=0;const reset=()=>{cancelAnimationFrame(frame);node.style.removeProperty("--ax");node.style.removeProperty("--ay");node.style.removeProperty("--arx");node.style.removeProperty("--ary")};const move=e=>{if(reduced.matches||e.pointerType!=="mouse")return;cancelAnimationFrame(frame);const {clientX,clientY}=e;frame=requestAnimationFrame(()=>{const r=node.getBoundingClientRect();node.style.setProperty("--ax",Math.max(-1,Math.min(1,(clientX-r.left)/Math.max(r.width,1)*2-1))*12+"px");node.style.setProperty("--ay",Math.max(-1,Math.min(1,(clientY-r.top)/Math.max(r.height,1)*2-1))*9+"px");node.style.setProperty("--arx",Math.max(-1,Math.min(1,(clientX-r.left)/Math.max(r.width,1)*2-1))*7+"deg");node.style.setProperty("--ary",Math.max(-1,Math.min(1,(clientY-r.top)/Math.max(r.height,1)*2-1))*-5+"deg")})};node.addEventListener("pointermove",move,{passive:true});node.addEventListener("pointerleave",reset);clean.push(()=>{reset();delete node.dataset.aurora;node.removeEventListener("pointermove",move);node.removeEventListener("pointerleave",reset)})}const io="IntersectionObserver" in window?new IntersectionObserver(entries=>entries.forEach(e=>e.target.dataset.auroraVisible=String(e.isIntersecting))):null;nodes.forEach(({node})=>io?.observe(node));return()=>{io?.disconnect();clean.forEach(fn=>fn());nodes.forEach(({node})=>delete node.dataset.auroraVisible)}},[nodes]);
 return nodes.map(({type,node})=><Fragment key={type}>{createPortal(<Scene type={type}/>,node)}{type==="hero"&&node.querySelector(".hero-overlay")&&createPortal(<div className="aurora-greeting aurora-greeting--hero">2027 · Un nuevo año en equilibrio</div>,node.querySelector(".hero-overlay"))}</Fragment>);
}
