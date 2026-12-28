import LinkArrow from "./LinkArrow";
import {useEffect,useRef} from "react";
import Cascade from "./Cascade";

import {byId,pathway,sources} from "../data/atlas";

const positions:Record<string,[number,number]>={
  insulin:[115,30],insr:[115,108],irs1:[55,194],irs2:[175,194],
  pi3k:[115,280],pip3:[115,365],pdpk1:[390,365],
  akt1:[330,280],akt:[450,280],tbc1d4:[390,194],glut4:[390,108]
};
const tissues={
  Muscle:"In skeletal muscle, insulin promotes glucose uptake. Contraction can also mobilize GLUT4 through partly distinct signals.",
  Adipose:"In fat cells, insulin mobilizes stored GLUT4 vesicles. Rab10 participates in their delivery to the cell surface."
};
const name=(id:string)=>byId.get(id)!.name;
// Native links above a single connector layer keep the diagram keyboard accessible.
function ReactionMap({selection,pick}:{selection:number;pick:(i:number)=>void}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const active=pathway[selection];
  useEffect(()=>{
    const el=canvas.current!,root=el.parentElement!;
    const ctx=el.getContext("2d");
    if(!ctx)return;
    const segments:number[][]=[];
    function draw(){
      const w=root.clientWidth,h=root.clientHeight,ratio=Math.min(devicePixelRatio,2);
      if(!w||!h)return;
      el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);
      const g=ctx!;
      g.scale(ratio,ratio);g.lineCap="round";
      const box=root.querySelector("a")!;
      const point=(id:string)=>[positions[id][0]*w/505,positions[id][1]*h/408];
      pathway.forEach(({from,to,kind},i)=>{
        const [x,y]=point(from),[u,v]=point(to),a=Math.atan2(v-y,u-x);
        const c=Math.cos(a),s=Math.sin(a);
        const pad=Math.min(box.offsetWidth/2/Math.abs(c),box.offsetHeight/2/Math.abs(s))+2;
        const l=x+c*pad,t=y+s*pad,r=u-c*pad,b=v-s*pad;
        segments[i]=[l,t,r,b];
        const ink=selection===i?"#ac451c":"#567773";
        g.strokeStyle=ink;g.fillStyle=ink;g.lineWidth=i===selection?3:1.7;
        g.setLineDash(kind==="RECRUITS"?[4,4]:[]);
        g.beginPath();g.moveTo(l,t);g.lineTo(r-c*5,b-s*5);g.stroke();
        g.beginPath();g.moveTo(r,b);g.lineTo(r-c*8-s*4,b-s*8+c*4);g.lineTo(r-c*8+s*4,b-s*8-c*4);g.fill();
      });
    }
    function hit(e:MouseEvent){
      let nearest=13,index=-1;
      segments.forEach(([x,y,u,v],i)=>{
        const dx=u-x,dy=v-y;
        const t=Math.min(1,Math.max(0,((e.offsetX-x)*dx+(e.offsetY-y)*dy)/(dx*dx+dy*dy||1)));
        const d=Math.hypot(e.offsetX-x-dx*t,e.offsetY-y-dy*t);
        if(d<nearest){nearest=d;index=i}
      });
      if(index>=0)pick(index);
    }
    const observer=new ResizeObserver(draw);observer.observe(root);
    el.addEventListener("click",hit);
    return ()=>{observer.disconnect();el.removeEventListener("click",hit)};
  },[selection,pick]);
  return <div className="graph" role="group" aria-label="Insulin pathway. Open a record or choose a reaction in the list below.">
    <canvas aria-hidden="true" ref={canvas}/>
    {Object.entries(positions).map(([id,[x,y]])=>
      <a key={id} href={"#"+id} data-lit={id===active.from||id===active.to} style={{left:x*100/505+"%",top:y*100/408+"%"}}>{name(id)}</a>)}
  </div>
}
export default function Pathway({selection,setSelection,tissue,setTissue}:{
  selection:number; setSelection:(index:number)=>void;
  tissue:keyof typeof tissues; setTissue:(name:keyof typeof tissues)=>void
}){
  const edge=pathway[selection];
  const source=sources[edge.source];
  return <div className="pathway">
    <div className="record-links"><a href="/network?map=pathway"><LinkArrow label="Interactive pathway map"/></a><a href="/network?path=1&focus=pancreas&to=glut4"><LinkArrow label="Pancreas to GLUT4"/></a></div>
    <div className="record-links" aria-label="Insulin targets"><a href="#fibre">Muscle fibre</a><a href="#hepatocyte">Hepatocyte</a><a href="#adipocyte">Adipocyte</a></div>
    <Cascade onReaction={setSelection}/>
    <h2>Explore individual reactions</h2>
    <div className="switches">
      {(["Muscle","Adipose"] as const).map(key=><button key={key} aria-pressed={key===tissue} onClick={()=>setTissue(key)}>{key==="Muscle"?"Skeletal muscle":"Adipose tissue"}</button>)}
    </div>
    <p>{tissues[tissue]} <a href={sources.tissues[1]} target="_blank" rel="noreferrer"><LinkArrow label="Review"/></a></p>
    <ReactionMap selection={selection} pick={setSelection}/>
    <small>Arrows show signal direction · Dashed lines show recruitment · IRS and AKT branches can operate in parallel</small>
    <div className="inspect">
      <button aria-label="Previous reaction" disabled={!selection} onClick={()=>setSelection(selection-1)}>←</button>
      <select aria-label="Inspect relationship" value={selection} onChange={e=>setSelection(Number(e.target.value))}>
        {pathway.map((item,i)=><option key={i} value={i}>{name(item.from)} → {name(item.to)}</option>)}
      </select>
      <button aria-label="Next reaction" disabled={selection===pathway.length-1} onClick={()=>setSelection(selection+1)}>→</button>
    </div>
    <section className="reaction" aria-live="polite">
      <strong><a href={"#"+edge.from}>{name(edge.from)}</a> {edge.kind.toLowerCase()} <a href={"#"+edge.to}>{name(edge.to)}</a></strong>
      <p>{edge.context}</p>
      <a href={source[1]} target="_blank" rel="noreferrer"><LinkArrow label={source[0]}/></a>
    </section>
  </div>
}
