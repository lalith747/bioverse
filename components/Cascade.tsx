import LinkArrow from "./LinkArrow";
import {useContext,useEffect,useRef,useState} from "react";
import {gsap} from "gsap";
import {MotionOff} from "./Journey";
import {byId,sources} from "../data/atlas";
import {proteins} from "../data/proteins";
import {stages,differences} from "../data/cascade";
import Muscle from "./Muscle";

function Spotlight({index}:{index:number}){
  const actors=stages[index].actors;
  const [choice,choose]=useState(actors[0]);
  const model=choice==="insulin"?"1mso":choice==="insr"?"1ir3":proteins.find(p=>p.id===choice)!.accession;
  const pdb=model.startsWith("1");
  const src="/viewer.html?spot=1&"+(pdb?"id=":"af=")+model;
  return <div className="spotlight">
    <div className="switches">{actors.map(id=><button key={id} aria-pressed={choice===id} onClick={()=>choose(id)}>{byId.get(id)!.name}</button>)}</div>
    <p>{pdb?model==="1mso"?"1MSO · Mature insulin":"1IR3 · Active kinase domain only. The insulin binding site is outside this fragment.":"AlphaFold v6 · "+model+" · Predicted single chain"} · Gold highlights the selected molecule.</p>
    <iframe key={model} title={"3D spotlight · "+model} src={src}/>
    <small><a href={pdb?"https://www.rcsb.org/structure/"+model:"https://alphafold.ebi.ac.uk/entry/"+model} target="_blank" rel="noreferrer"><LinkArrow label={pdb?"RCSB PDB":"AlphaFold DB · Google DeepMind & EMBL-EBI"}/></a>{!pdb&&<> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></>} · <a href={src} target="_blank" rel="noreferrer"><LinkArrow label="Full view"/></a></small>
  </div>
}
export default function Cascade({comparison=false,onReaction}:{comparison?:boolean;onReaction?:(v:number)=>void}){
  const [pair,setPair]=useState(comparison);
  const [time,setTime]=useState(comparison?8:0);
  const [playing,play]=useState(false);
  const [speed,setSpeed]=useState(1);
  const [show,toggle]=useState(false);
  const still=useContext(MotionOff);
  const current=useRef(time);
  const index=Math.min(7,Math.floor(time)),step=stages[index];
  function move(t:number){current.current=t;setTime(t)}
  function jump(i:number){play(false);move(i===7?8:i+.8);onReaction?.(stages[i].edge)}
  useEffect(()=>{
    if(!playing)return;
    const clock={t:current.current};
    const tween=gsap.to(clock,{t:8,ease:"none",duration:(8-clock.t)*3.6/speed,
      onUpdate:()=>{
        const t=Math.min(8,clock.t);
        const n=Math.min(7,Math.floor(t));
        if(Math.min(7,Math.floor(current.current))!==n)onReaction?.(stages[n].edge);
        current.current=t;
        if(!still||t===8||n!==index)setTime(t);
      },onComplete:()=>play(false)});
    const pause=()=>{if(document.hidden||document.querySelector("dialog[open]"))play(false)};
    document.addEventListener("visibilitychange",pause);
    document.addEventListener("focusin",pause);
    return ()=>{tween.kill();document.removeEventListener("visibilitychange",pause);document.removeEventListener("focusin",pause)};
  },[playing,speed,still,onReaction,index]);
  const source=sources[step.ref];
  return <section className="cascade" aria-label="Muscle signalling animation" data-step={index+1} data-motion={still?"steps":"continuous"}>
    <div className="cascade-top"><strong>Skeletal muscle</strong><span>Simplified model</span></div>
    <div className="cascade-tabs">
      <button aria-pressed={!pair} onClick={()=>setPair(false)}>Cascade</button>
      <button aria-pressed={pair} onClick={()=>setPair(true)}>Healthy vs Insulin resistant</button>
    </div>
    <div className={"cells"+(pair?" split":"")}>
      <Muscle time={still?index+.9:time}/>
      {pair&&<Muscle time={still?index+.9:time} resistant/>}
    </div>
    <div className="transport">
      <button className="run" onClick={()=>{
        if(time===8){move(0);onReaction?.(0)}
        play(!playing);
      }}>{playing?"Pause":time===8?"Replay":"Play"}</button>
      <button aria-label="Previous step" disabled={!index} onClick={()=>jump(index-1)}>←</button>
      <button aria-label="Next step" disabled={index===7} onClick={()=>jump(index+1)}>→</button>
      <select aria-label="Cascade speed" value={speed} onChange={e=>setSpeed(+e.target.value)}>
        {[.5,1,1.5,2].map(x=><option key={x} value={x}>{x}×</option>)}
      </select>
      <button onClick={()=>{play(false);move(0);onReaction?.(0)}}>Reset</button>
    </div>
    <div className="cascade-steps">{stages.map((s,i)=><button key={i} onClick={()=>jump(i)} aria-label={"Step "+(i+1)+" · "+s.title} title={s.title} aria-current={i===index?"step":undefined} data-past={i<index}>{i+1}</button>)}</div>
    <div className="narrative" aria-live="polite" aria-atomic="true">
      <strong>{index+1} / 8 · {step.title}</strong>
      <p>{step.caption}</p>
      {pair&&<p className="difference">{differences[index]}</p>}
    </div>
    <div className="cascade-links">
      {step.actors.map(id=><a key={id} href={"#"+id}>{byId.get(id)!.name}</a>)}
      <a href={source[1]} target="_blank" rel="noreferrer"><LinkArrow label="Step evidence"/></a>
      <button aria-expanded={show} onClick={()=>{play(false);toggle(!show)}}>{show?"Hide 3D":"Inspect in 3D"}</button>
    </div>
    {show&&<Spotlight key={index} index={index}/>}
    {pair&&<div className="case-note">
      <strong>Possible differences in type 2 diabetes</strong>
      <p>[1] <a href={sources.muscleIRS[1]} target="_blank" rel="noreferrer"><LinkArrow label="IRS1 and PI3K signalling"/></a> · [2] <a href={sources.muscleGLUT[1]} target="_blank" rel="noreferrer"><LinkArrow label="GLUT4 delivery"/></a></p>
      <p>The same insulin input is shown on both sides. Defects vary and <a href={sources.variableAKT[1]} target="_blank" rel="noreferrer"><LinkArrow label="AKT activity may be preserved"/></a>. Icon counts and timing are illustrative. Insulin resistance can precede diabetes.</p>
    </div>}
    <small>Gold marks the current step or its cargo · P = phosphate · Paired bars = GLUT4 · Hexagons = glucose{still?" · Motion off, static steps":""}</small>
  </section>
}
