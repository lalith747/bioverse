import {useEffect,useRef,useState,type PointerEvent} from "react";
import {byId} from "../../data/atlas";
import {portraitPositions,colours,nameOf,relation,short,type Edge,type Point,type Route} from "../../data/network";

type Props={
  pathway:boolean; positions:Record<string,Point>;links:Edge[];active:string;focus:boolean;
  route:Route|null;chosen:Edge|null;onNode:(id:string)=>void;onEdge:(edge:Edge)=>void;
  target:{id:string;zoom:boolean}
};
function segment(a:Point,b:Point){
  const x=b.x-a.x,y=b.y-a.y;
  const t=1/Math.max(Math.abs(x)/72,Math.abs(y)/26);
  const unit=Math.max(1,Math.hypot(x,y));
  return {x1:a.x+x*t,y1:a.y+y*t,x2:b.x-x*(t+4/unit),y2:b.y-y*(t+4/unit)};
}
export default function MapView({pathway,positions:original,links,active,focus,route,chosen,onNode,onEdge,target}:Props){
  const [size,resize]=useState({w:930,h:715});
  const portrait=pathway&&size.w<590;
  const w=pathway?portrait?390:930:1340,h=pathway?portrait?765:715:855;
  const positions=portrait?portraitPositions:original;
  const home={x:w/2,y:h/2,z:1};
  const [cam,set]=useState(home);
  const screen=useRef<SVGSVGElement>(null);
  const drag=useRef(new Map<number,Point>()),moved=useRef(false),travel=useRef(0);
  const scale=Math.min(size.w/w,size.h/h)*cam.z;
  const vw=size.w/scale,vh=size.h/scale;
  const x=cam.x-vw/2,y=cam.y-vh/2;
  function view(cx:number,cy:number,z=cam.z){
    const level=Math.min(6,Math.max(1,z));
    const px=Math.min(w/2,vw*cam.z/(2*level)),py=Math.min(h/2,vh*cam.z/(2*level));
    set({x:Math.max(px,Math.min(w-px,cx)),y:Math.max(py,Math.min(h-py,cy)),z:level});
  }
  function zoom(factor:number,dx=0,dy=0){
    const z=Math.max(1,Math.min(6,cam.z*factor));
    const offset=(1-cam.z/z)/scale;
    view(cam.x+dx*offset,cam.y+dy*offset,z);
  }
  useEffect(()=>{
    const el=screen.current!;
    const observer=new ResizeObserver(([e])=>{
      if(e.contentRect.width&&e.contentRect.height)resize({w:e.contentRect.width,h:e.contentRect.height});
    });
    observer.observe(el);return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    const p=positions[target.id];
    if(p&&target.zoom)view(p.x,p.y,Math.max(1.65,Math.min(4,1/Math.min(size.w/w,size.h/h))));
    else set(home);
  },[target,portrait]);
  const small=!pathway&&size.w<610;
  useEffect(()=>{
    if(small){
      const p=positions[active];
      view(p.x,p.y,Math.min(4,1000/size.w));
    }
  },[small]);
  useEffect(()=>{
    const el=screen.current!;
    function wheel(e:WheelEvent){
      if(e.ctrlKey||e.metaKey)return;
      e.preventDefault();
      const r=el.getBoundingClientRect();
      zoom(e.deltaY>0?.86:1/.86,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
    }
    el.addEventListener("wheel",wheel,{passive:false});
    return ()=>el.removeEventListener("wheel",wheel);
  });
  function move(e:PointerEvent<SVGSVGElement>){
    const points=drag.current,prev=points.get(e.pointerId);
    if(!prev)return;
    const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
    travel.current+=Math.hypot(dx,dy);
    if(travel.current>4)moved.current=true;
    if(points.size===2){
      const other=Array.from(points.values()).find(p=>p!==prev)!;
      const gap=(cx:number,cy:number)=>Math.hypot(other.x-cx,other.y-cy);
      zoom(gap(e.clientX,e.clientY)/Math.max(1,gap(prev.x,prev.y)));
    }else if(moved.current)view(cam.x-dx/scale,cam.y-dy/scale);
    points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  }
  const marked=new Set(route?.nodes??(chosen?[chosen.from,chosen.to]:[active]));
  if(!route&&!chosen)for(const e of links){
    if(e.from===active)marked.add(e.to);
    if(e.to===active)marked.add(e.from);
  }
  const ids=Object.keys(positions);
  const shown=(e:Edge)=>route?route.links.includes(e):chosen?e===chosen:e.from===active||e.to===active;
  return <div className={pathway?"net-stage net-diagram":"net-stage"}>
    <svg ref={screen} className="net-svg" viewBox={[x,y,vw,vh].join(" ")} role="group" tabIndex={0}
      aria-label="Interactive diagram. Arrow keys pan, plus and minus zoom, zero fits the map."
      onKeyDown={e=>{
        const d=65/scale;
        switch(e.key){
          case "ArrowUp":view(cam.x,cam.y-d);break;
          case "ArrowDown":view(cam.x,cam.y+d);break;
          case "ArrowLeft":view(cam.x-d,cam.y);break;
          case "ArrowRight":view(cam.x+d,cam.y);break;
          case "+":case "=":zoom(1.35);break;
          case "-":zoom(1/1.35);break;
          case "0":set(home);break;
          default:return;
        }
        e.preventDefault();
      }}
      onPointerDown={e=>{
        if(e.button!==0)return;
        if(!drag.current.size){moved.current=false;travel.current=0}
        drag.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
        (e.target as Element).setPointerCapture(e.pointerId);
      }}
      onPointerMove={move} onPointerCancel={e=>drag.current.delete(e.pointerId)} onPointerUp={e=>drag.current.delete(e.pointerId)}
      onClickCapture={e=>{if(moved.current&&e.detail){e.preventDefault();e.stopPropagation()}}}>
      <defs>{["#8a9f9e","#007469","#bc5425"].map((color,i)=>
        <marker key={i} id={"tip"+i} markerWidth="10" markerHeight="10" refX="9" refY="5" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10Z" fill={color}/></marker>)}</defs>
      {pathway&&!portrait&&<g fill="#496760" fontSize="14" letterSpacing="2" fontWeight="600">
        <text x="29" y="29">01 · BINDING</text><text x="262" y="75">02 · RECRUITMENT</text>
        <text x="71" y="552">03 · AKT ACTIVATION</text><text x="679" y="315">04 · TRAFFICKING</text>
      </g>}
      {[...links].sort((a,b)=>Number(shown(a))-Number(shown(b))).map(e=>{
        const match=shown(e),line=segment(positions[e.from],positions[e.to]);
        const ink=route||chosen?2:1;
        return <g key={e.from+":"+e.to} data-edge={e.from+"-"+e.to} data-lit={match}
          opacity={match?1:(route||focus ? .22 : .8)} onClick={()=>onEdge(e)}>
          <title>{nameOf(e.from)+" "+relation(e)+" "+nameOf(e.to)}</title>
          <line {...line} stroke="transparent" strokeWidth="19"/>
          <line {...line} stroke={match?ink===2?"#bc5425":"#007469":"#8a9f9e"} strokeWidth={match?4:2}
            markerEnd={"url(#tip"+(match?ink:0)+")"} strokeDasharray={e.kind==="RECRUITS"?"7 5":undefined}/>
        </g>;
      })}
      {ids.map(id=>{
        const r=byId.get(id)!,p=positions[id],selected=id===active,lit=marked.has(id);
        const idx=route?.nodes.indexOf(id)??-1;
        return <g key={id} data-node={id} transform={"translate("+p.x+" "+p.y+")"}
          role={pathway?"link":"button"} tabIndex={0} aria-label={r.name+" · "+r.type} aria-current={selected?"true":undefined}
          opacity={(focus||route)&&!lit ? .42 : 1}
          onClick={()=>onNode(id)}
          onFocus={e=>{if(e.currentTarget.matches(":focus-visible")&&(p.x<x+76||p.x>x+vw-76||p.y<y+30||p.y>y+vh-30))view(p.x,p.y)}}
          onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onNode(id)}}}>
          <title>{r.name+" · "+r.type}</title>
          <rect x="-72" y="-26" width="144" height="52" rx="12" fill={selected?"#133e3b":idx>=0?"#fff1dc":"white"}
            stroke={idx>=0?"#bc5425":lit?"#16867a":"#c1d2d0"} strokeWidth={lit?2.8:1.6}/>
          <circle cx="-56" cy="-8" r="5.5" fill={colours[r.type]} stroke="white"/>
          <text x="6" y="-2" textAnchor="middle" fontSize={short(id).length>12?13:17} fontWeight="650" fill={selected?"white":"#163f3b"}>{short(id)}</text>
          <text x="0" y="16" textAnchor="middle" fontSize="12" fill={selected?"#c1eee3":"#486463"}>{r.type}</text>
          {idx>=0&&<g transform="translate(63 -22)"><circle r="13" fill="#a64015"/><text textAnchor="middle" y="5" fontWeight="700" fontSize="14" fill="white">{idx+1}</text></g>}
        </g>;
      })}
    </svg>
    <div className="net-zoom">
      <button aria-label="Zoom out" disabled={cam.z<=1} onClick={()=>zoom(.75)}>−</button>
      <button aria-label="Fit map" title="Fit map" onClick={()=>set(home)}>{Math.round(cam.z*100)}%</button>
      <button aria-label="Zoom in" disabled={cam.z>=6} onClick={()=>zoom(4/3)}>+</button>
      <button onClick={()=>view(positions[active].x,positions[active].y,Math.max(2,Math.min(4,cam.z/scale)))}>Locate</button>
    </div>
    <svg className="net-mini" role="img" aria-label="Minimap. Select a position to centre the map" viewBox={"0 0 "+w+" "+h} preserveAspectRatio="none"
      onClick={e=>{const r=e.currentTarget.getBoundingClientRect();view((e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height,Math.max(cam.z,2))}}>
      {links.map(e=><line key={e.from+e.to} {...segment(positions[e.from],positions[e.to])} stroke={shown(e)?"#077566":"#abc1c0"} strokeWidth="10"/>)}
      {ids.map(id=><rect key={id} x={positions[id].x-50} y={positions[id].y-20} width="100" height="40" rx="10" fill={marked.has(id)?"#b4491a":"#658784"}/>)}
      <rect x={Math.max(0,x)} y={Math.max(0,y)} width={Math.min(w,vw)} height={Math.min(h,vh)} stroke="#067361" fill="#068c7422" strokeWidth="17"/>
    </svg>
  </div>
}
