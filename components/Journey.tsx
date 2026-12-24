import {useEffect,useRef,useState,type ReactNode} from "react";
import route from "../data/journey.json";
import {byId} from "../data/atlas";

const levels=route.filter((s,i)=>route.findIndex(t=>s.level===t.level)===i);
const indexOf=(id:string)=>route.findIndex(s=>s.id===id);

export function Trail({id,parent}:{id:string;parent?:string}){
  const i=indexOf(id);
  const entries=i<0?[{id:"body",title:"Body"},...(parent?[{id:parent,title:byId.get(parent)!.name}]:[]),{id,title:byId.get(id)!.name}]:
    i<9?route.slice(0,9):[route[0],route[7],route[9],route[i]].filter((v,j,a)=>a.indexOf(v)===j);
  const active=useRef<HTMLAnchorElement>(null);
  useEffect(()=>{
    const a=active.current;
    if(a&&a.parentElement)a.parentElement.scrollLeft=a.offsetLeft-a.parentElement.clientWidth/2+a.offsetWidth/2;
  },[id]);
  return <div className="trail">{entries.map(s=><a key={s.id} href={"#"+s.id} ref={id===s.id?active:null} aria-current={id===s.id?"page":undefined}>{s.title}</a>)}</div>;
}

export function Journey({id,blocked,children}:{id:string;blocked:boolean;children:ReactNode}){
  const root=useRef<HTMLDivElement>(null);
  const [tour,setTour]=useState(false);
  const [play,setPlay]=useState(false);
  const [still,setStill]=useState(false);
  const [hint,setHint]=useState(false);
  const last=useRef(indexOf(id));
  const i=indexOf(id),stop=route[i],end=i===route.length-1;
  const type=byId.get(id)!.type;
  const level=stop?.level??(type==="Gene"?"Gene":type==="Protein"||type==="Protein complex"?"Protein":"");
  function jump(n:number){
    if(route[n])location.hash=route[n].id;
  }
  function step(d:number){
    setPlay(false);
    if(i>=0)jump(i+d);
  }
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>setStill(media.matches);
    sync();media.addEventListener("change",sync);
    return ()=>media.removeEventListener("change",sync);
  },[]);
  useEffect(()=>{
    const old=last.current;last.current=i;
    if(i<0){setPlay(false);setTour(false)}
    if(end)setPlay(false);
    if(old===i||still||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const view=root.current?.querySelector("main");
    if(!view)return;
    let live=true;
    let cleanup=()=>{};
    import("gsap").then(({gsap})=>{
      if(!live)return;
      const anim=gsap.fromTo(view,{scale:old<i ? .88 : 1.13,opacity:.32,filter:"blur(3px)"},{scale:1,opacity:1,filter:"blur(0px)",duration:.64,ease:"power2.inOut",clearProps:"transform,opacity,filter"});
      cleanup=()=>anim.revert();
    }).catch(()=>{});
    return ()=>{live=false;cleanup()};
  },[i,still,end]);
  useEffect(()=>{
    if(!play||blocked||end||!stop)return;
    const pause=()=>setPlay(false);
    const guard=()=>{if(document.hidden||document.querySelector("dialog[open]"))pause()};
    const tick=window.setTimeout(()=>{
      if(document.hidden||document.querySelector("dialog[open]"))pause();
      else jump(i+1);
    },stop.level==="Atoms"?11000:6800);
    document.addEventListener("visibilitychange",guard);
    document.addEventListener("focusin",guard);
    return ()=>{clearTimeout(tick);document.removeEventListener("visibilitychange",guard);document.removeEventListener("focusin",guard)};
  },[i,play,blocked,end,stop]);
  useEffect(()=>{
    const el=root.current!;
    if(blocked){setPlay(false);return}
    let delta=0,prev=0,dist=0;
    function wheel(e:WheelEvent){
      const target=e.target as HTMLElement;
      if(!stop||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||target.closest("select,input,textarea,.graph,iframe"))return;
      const main=target.closest("main");
      const frame=target.closest(".frame");
      const d=Math.sign(e.deltaY);
      if(frame&&frame.scrollHeight>frame.clientHeight+2)return;
      if(main&&(d>0?main.scrollTop+main.clientHeight<main.scrollHeight-2:main.scrollTop>1))return;
      if(!route[i+d])return;
      e.preventDefault();
      const now=performance.now();
      if(now-prev>200||Math.sign(delta)!==d)delta=0;
      prev=now;delta+=e.deltaY*(e.deltaMode?32:1);
      if(Math.abs(delta)>=75&&now>lock.current){lock.current=now+800;delta=0;step(d)}
    }
    const gap=(e:TouchEvent)=>Math.hypot(e.touches[1].clientX-e.touches[0].clientX,e.touches[1].clientY-e.touches[0].clientY);
    function start(e:TouchEvent){dist=e.touches.length===2&&(e.target as Element).closest(".ruler,.diagram,.frame")?gap(e):0}
    function move(e:TouchEvent){
      if(!stop||!dist||e.touches.length!==2)return;
      const ratio=gap(e)/dist;
      if(e.cancelable)e.preventDefault();
      if(ratio>1.28||ratio<.76){dist=0;step(ratio>1?1:-1)}
    }
    function key(e:KeyboardEvent){
      if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector("dialog[open]")||(e.target as HTMLElement).closest("textarea,select,input,[contenteditable],.graph"))return;
      if(e.key==="Escape"){setPlay(false);setTour(false);setHint(false)}
      if(e.code==="Space"&&tour&&!end&&!(e.target as HTMLElement).closest("button,a,summary")){e.preventDefault();setPlay(v=>!v)}
      if(!stop)return;
      const d=e.key==="ArrowRight"||e.key==="ArrowDown"?1:e.key==="ArrowLeft"||e.key==="ArrowUp"?-1:0;
      if(d&&route[i+d]&&!(e.target as HTMLElement).closest(".frame")){e.preventDefault();step(d)}
    }
    const surface=el.querySelector(".ruler")!;
    const surfaces=[surface,el.querySelector("main")];
    el.addEventListener("wheel",wheel,{passive:false});
    for(const node of surfaces){
      if(!(node instanceof HTMLElement))continue;
      node.addEventListener("touchstart",start,{passive:true});
      node.addEventListener("touchmove",move,{passive:false});
    }
    window.addEventListener("keydown",key);
    return ()=>{
      el.removeEventListener("wheel",wheel);
      for(const node of surfaces){
        if(!(node instanceof HTMLElement))continue;
        node.removeEventListener("touchstart",start);node.removeEventListener("touchmove",move);
      }
      window.removeEventListener("keydown",key);
    };
  },[i,id,tour,blocked,end,stop]);
  const lock=useRef(0);
  return <div className="journey" ref={root}>
    <div className="flight">
      <div className="flightbar">
        {tour&&stop?<><button aria-label="Previous stop" disabled={!i} onClick={()=>step(-1)}>←</button>
          <button onClick={()=>{if(end)jump(0);setPlay(!play)}}>{end?"Replay":play?"Pause":"Play"}</button>
          <button aria-label="Next stop" disabled={end} onClick={()=>step(1)}>→</button>
          <span>{i+1} / {route.length}</span>
          <button onClick={()=>{setPlay(false);setTour(false)}}>End tour</button></>:<>
          <button className="tour-start" aria-label="Guided tour" onClick={()=>{setTour(true);setPlay(true);setHint(false);jump(0)}}>▶　Guided tour</button>
          <button aria-expanded={hint} aria-label="Journey controls" onClick={()=>setHint(!hint)}>?</button>
          <button className="motion" aria-pressed={still} onClick={()=>setStill(!still)}>{still?"Motion off":"Reduce motion"}</button></>}
        <span className="units" title="Reference unit only, not a calibrated measurement">{level||"Context"} {stop&&<b>{stop.unit}</b>}</span>
      </div>
      {tour&&stop&&<div role="status" className="caption">{stop.caption}</div>}
      {hint&&<div className="caption">Scroll over the ruler, pinch it or press arrow keys to change stops. Space pauses the tour. Esc exits. Units indicate scale only. Gene and protein views are conceptual links, not nested images.</div>}
    </div>
    <div className="ruler" role="navigation" aria-label="Scale ruler">
      {levels.map((s,n)=><a key={s.id} aria-label={s.level} href={"#"+s.id} aria-current={level===s.level?"step":undefined} onClick={()=>{setPlay(false);setTour(false)}} title={s.level+" · "+s.unit}>
        <span>0{n+1}</span><strong>{s.level}</strong></a>)}
    </div>
    {children}
  </div>
}

export function Diagram({body}:{body:boolean}){
  return <figure className="diagram">
    <svg viewBox="0 0 500 380" role="img" aria-label={body?"Front view of the body with the pancreas highlighted in the upper abdomen":"Cross section through an insulin granule with a dense core and membrane"}>
      <defs>
        <radialGradient id="aura"><stop stopColor="#318f90" stopOpacity=".4"/><stop offset="1" stopColor="#112633" stopOpacity="0"/></radialGradient>
        <linearGradient id="shell" x2="1" y2="1"><stop stopColor="#8fe4d9" stopOpacity=".55"/><stop offset=".5" stopColor="#4198a4" stopOpacity=".16"/><stop offset="1" stopColor="#75e4ca" stopOpacity=".42"/></linearGradient>
        <radialGradient id="core" cx=".35" cy=".28" r=".8"><stop stopColor="#ffd38b"/><stop offset="1" stopColor="#d35d49"/></radialGradient>
        <pattern id="mesh" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#509b99" opacity=".45"/></pattern>
      </defs>
      <rect width="500" height="380" fill="url(#mesh)"/><circle cx="214" cy="170" r="205" fill="url(#aura)"/>
      {body?<g>
        <path fill="url(#shell)" stroke="#86d7cd" d="M203 61 Q186 36 199 20 Q215 6 231 20 Q244 36 227 61 L228 68 Q239 76 259 78 Q271 81 274 103 L288 151 307 200 Q310 214 298 210 L277 171 256 119 249 151 257 192 Q261 212 251 250 L244 289 239 349 253 360 Q251 366 225 363 L214 224 205 363 Q179 366 177 360 L191 349 185 289 179 250 Q169 212 173 192 L181 151 174 119 153 171 132 210 Q120 214 123 200 L142 151 156 103 Q159 81 171 78 Q191 76 202 68Z"/>
        <path d="M215 74V185 M179 97Q215 81 251 97 M181 110Q215 94 249 110 M183 123Q215 107 247 123 M185 136Q215 120 245 136" fill="none" stroke="#8ed6ca" opacity=".42"/>
        <a href="#pancreas" aria-label="Explore the pancreas"><circle cx="215" cy="145" r="34" stroke="#fabb7d" fill="#ef9d58" fillOpacity=".1" strokeDasharray="2 5"/>
        <path d="M195 143Q203 134 215 140L240 135Q238 145 216 147L203 154Q193 156 195 143" fill="url(#core)" stroke="#ffdcab"/>
        <path d="M240 139L309 113H458" stroke="#f4b981" fill="none"/><text x="321" y="102" fill="#ffdbad" fontSize="19">Pancreas</text></a>
      </g>:<g>
        <circle cx="185" cy="191" r="130" stroke="#9bddd3" fill="url(#shell)" strokeWidth="3"/>
        <circle cx="185" cy="191" r="123" stroke="#96e4d6" fill="none"/>
        <circle cx="185" cy="191" r="81" fill="url(#core)"/>
        {Array.from({length:108},(_,i)=><circle key={i} cx={185+Math.cos(i*2.4)*Math.sqrt(i)*7} cy={191+Math.sin(i*2.4)*Math.sqrt(i)*7} r={2+i%3} fill="#833d38" opacity=".4"/>)}
        <path stroke="#b2e7df" fill="none" d="M283 105L330 77H465M247 202L324 245H465"/>
        <g fill="#ddfff8" fontSize="18"><text x="336" y="66">Membrane</text><text x="336" y="235">Dense core</text></g>
      </g>}
    </svg>
    <figcaption>BioVerse · Schematic · CC BY 4.0 · Not to scale</figcaption>
  </figure>
}
