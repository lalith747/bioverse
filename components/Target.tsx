import LinkArrow from "./LinkArrow";
import {useContext,useEffect,useRef,useState} from "react";
import {gsap} from "gsap";
import {sources} from "../data/atlas";
import {targets} from "../data/targets";
import {MotionOff} from "./Journey";

export default function Target({id}:{id:string}){
  const tissue=targets.find(t=>t.id===id||t.cell===id)!;
  const cell=id===tissue.cell;
  const frame=useRef<HTMLIFrameElement>(null);
  const reduced=useContext(MotionOff);
  const [value,set]=useState(0),[running,play]=useState(false);
  const time=useRef(0);
  function change(n:number){
    time.current=n;set(n);
    frame.current?.contentWindow?.postMessage({type:"bioverse-response",value:n},location.origin);
  }
  useEffect(()=>{
    if(!cell)return;
    function sync(e:MessageEvent){
      if(e.origin===location.origin&&e.source===frame.current?.contentWindow&&e.data==="bioverse-ready")change(time.current);
    }
    window.addEventListener("message",sync);
    return ()=>window.removeEventListener("message",sync);
  },[cell]);
  useEffect(()=>{
    if(!running)return;
    if(reduced){change(100);play(false);return}
    const state={progress:time.current};
    const tween=gsap.to(state,{progress:100,duration:(100-state.progress)*.065,ease:"none",
      onUpdate:()=>{const n=Math.round(state.progress);if(n!==time.current)change(n)},
      onComplete:()=>play(false)});
    const pause=()=>{if(document.hidden)play(false)};
    document.addEventListener("visibilitychange",pause);
    return ()=>{tween.kill();document.removeEventListener("visibilitychange",pause)};
  },[running,reduced]);
  const ref=sources[tissue.ref];
  return <section className="targets" data-target={tissue.id}>
    <div className="target-tabs">
      {targets.map(t=><a key={t.id} aria-current={t===tissue?"page":undefined} href={"#"+(cell?t.cell:t.id)}>{t.name}</a>)}
    </div>
    <div className="target-tabs scale-choice">
      <a href={"#"+tissue.id} aria-current={!cell?"page":undefined}>Body location</a>
      <a href={"#"+tissue.cell} aria-current={cell?"page":undefined}>{tissue.label} · response</a>
    </div>
    {cell?<div className="response">
      <div className="state-controls">
        <button onClick={()=>{play(false);change(0)}} aria-pressed={value===0}>Basal</button>
        <button onClick={()=>{if(value===100)change(0);play(!running)}}>{running?"Pause":reduced?"Show response":value===100?"Replay":value>0?"Resume":"Add insulin"}</button>
        <button onClick={()=>{play(false);change(100)}} aria-pressed={value===100}>With insulin</button>
      </div>
      <input aria-label="Response progress" type="range" value={value} min="0" max="100" onChange={e=>{play(false);change(+e.target.value)}}/>
      <p role="status">{value<15?tissue.baseline:value<75?tissue.signal:tissue.response}</p>
    </div>:<div className="target-intro"><p>{tissue.location}</p><a href={"#"+tissue.cell}>Explore the insulin response →</a></div>}
    <iframe ref={frame} title={"Interactive 3D "+(cell?tissue.label:tissue.name)} allowFullScreen
      src={cell?"/space.html?scene="+id:"/space.html?scene=body&focus="+tissue.focus}/>
    <small>{cell?"Schematic cutaway · Illustrative timing and counts · Slider shows progress, not a dose.":"Adapted BodyParts3D meshes · Illustrative fat layer · "} {!cell&&<a href={sources.bp[1]} target="_blank" rel="noreferrer"><LinkArrow label="© Database Center for Life Science"/></a>} · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>
    <div className="target-summary">
      <h2>How insulin changes {tissue.process.toLowerCase()}</h2>
      <strong>{tissue.effect} · {tissue.storage}</strong>
      <p>{cell?tissue.detail:tissue.response}</p>
      <a href={ref[1]} target="_blank" rel="noreferrer"><LinkArrow label={ref[0]}/></a>
    </div>
    <div className="record-links">
      {tissue.id!=="liver"&&<a href="#glut4">GLUT4 protein →</a>}
      {tissue.id==="muscle"&&<a href="#signal">GLUT4 trafficking →</a>}
      {tissue.id==="liver"&&<a href="#adipocyte">Adipose input →</a>}
      {tissue.id==="adipose"&&<a href="#hepatocyte">Effect on liver →</a>}
      <a href="#insr">Insulin receptor →</a>
    </div>
    <details><summary>Compare all three tissues</summary>
      {targets.map(t=><p key={t.id}><a href={"#"+t.cell}>{t.name}</a> · {t.response}</p>)}
    </details>
  </section>
}
