"use client";
import {useEffect,useRef,useState} from "react";
import {byId,edges,records,search,sources,type Entity} from "../data/atlas";
import Pathway from "./Pathway";

const groups=[
  ["Anatomy & cells","pancreas","tissue","islet","beta"],
  ["Gene & protein","ins","insulin","1mso"],
  ["Mechanisms","signal","diabetes"]
];
const stages=["pancreas","tissue","islet","beta","ins","insulin","1mso","signal","diabetes"];
const names:Record<string,string>={beta:"Beta cell",ins:"INS gene",insulin:"Insulin protein","1mso":"1MSO structure"};
const label=(id:string)=>names[id]??byId.get(id)!.name;
function Credit({organ}:{organ:boolean}){
  return <figcaption><a href={sources[organ?"anatomy":"histology"][1]} target="_blank" rel="noreferrer">{organ?"Blausen Medical · Anatomical illustration":"Polarlys · H&E micrograph · Species unspecified"} ↗</a> · <a href={"https://creativecommons.org/licenses/"+(organ?"by":"by-sa")+"/3.0/"} target="_blank" rel="noreferrer">{organ?"CC BY 3.0":"CC BY-SA 3.0"}</a></figcaption>
}
function Plate({id}:{id:string}){
  const organ=id==="pancreas";
  const [zoom,setZoom]=useState(id==="islet"?150:100);
  const [failed,setFailed]=useState(false);
  const frame=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const node=frame.current!;
    node.scrollLeft=(node.scrollWidth-node.clientWidth)/2;
    node.scrollTop=(node.scrollHeight-node.clientHeight)/2;
  },[zoom]);
  return <figure>
    <div className="toolbar"><span>{organ?"Anatomical plate":"Histology · H&E"}</span>
      <button aria-label="Zoom out" disabled={zoom<=100} onClick={()=>setZoom(zoom-25)}>−</button>
      <button aria-label="Reset zoom" onClick={()=>setZoom(100)}>{zoom}%</button>
      <button aria-label="Zoom in" disabled={zoom>=300} onClick={()=>setZoom(zoom+25)}>+</button>
    </div>
    <div className="frame" ref={frame}>
      {failed?<p>Image unavailable. See the original plate below.</p>:<img draggable={false} onError={()=>setFailed(true)} style={{width:zoom+"%",height:zoom+"%"}} src={organ?"/assets/Blausen_0698_PancreasAnatomy.png":"/assets/islet.jpg"} alt={organ?"Labelled pancreas, ducts, duodenum and tail":"Pale endocrine islet among darker exocrine tissue"}/>}
    </div><Credit organ={organ}/>
  </figure>
}
function Visual({item,sequence}:{item:Entity,sequence:string}){
  const {id}=item;
  if(["pancreas","tissue","islet"].includes(id))return <Plate id={id}/>;
  if(id==="1mso")return <div className="molecule">
    <iframe title="Interactive 1MSO structure" src="/viewer.html"/>
    <small>Drag to rotate · Scroll to zoom · Shift-drag to pan · Select residues in the sequence strip</small>
    <a href="https://www.rcsb.org/3d-view/1MSO" target="_blank" rel="noreferrer">Open at RCSB ↗</a>
  </div>;
  if(id==="signal")return <Pathway/>;
  if(id==="ins"||id==="insulin")return <article>
    <small>UniProt · P01308</small><h2>From precursor to hormone</h2>
    <p>Human preproinsulin · 110 amino acids</p>
    {[[0,24,"Signal peptide"],[24,54,"B chain"],[54,56,"Cleavage site"],[56,87,"C-peptide"],[87,89,"Cleavage site"],[89,110,"A chain"]].map(([start,end,title])=>
      <div className={String(title).includes("chain")?"segment mature":"segment"} key={start}>
        <span>{title} · {Number(start)+1}–{end}</span><code>{sequence.slice(Number(start),Number(end))}</code>
      </div>)}
    <p>Green marks the two chains retained in mature insulin.</p><a download href="/assets/insulin.fasta">Download precursor FASTA ↓</a>
  </article>;
  const steps=id==="beta"?["Glucose metabolism raises ATP relative to ADP","ATP-sensitive K⁺ channels close","Membrane depolarization opens Ca²⁺ channels","Ca²⁺ entry triggers insulin release"]:id==="diabetes"?["Target tissues respond less to insulin","Beta cells may initially compensate by secreting more insulin","Blood glucose rises if secretion falls short of demand"]:null;
  return <article><small>{steps?"Educational schematic":"Signalling component"}</small>
    <h2>{id==="beta"?"Glucose-stimulated secretion":id==="diabetes"?"When compensation falls short":item.name}</h2>
    {steps?steps.map((step,index)=><div key={step}>{index>0&&<div className="arrow">↓</div>}<div className="step">{step}</div></div>):<>
      <p>{item.detail}</p>{pathLinks(id).map(edge=><p key={edge.context}><a href={"#"+(edge.from===id?edge.to:edge.from)}>{edge.from.toUpperCase()} → {edge.to.toUpperCase()}</a><br/>{edge.context}</p>)}
      <a href="#signal">View pathway →</a></>}
  </article>
}
function pathLinks(id:string){return edges.filter(e=>(e.from===id||e.to===id)&&["ACTIVATES","RECRUITS","REGULATES"].includes(e.kind))}
export default function Explorer({sequence}:{sequence:string}){
  const [id,setId]=useState("pancreas");
  const [panel,setPanel]=useState("");
  const [left,setLeft]=useState(true);
  const [right,setRight]=useState(true);
  const [query,setQuery]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const update=()=>{
      const key=location.hash.slice(1);
      setId(byId.has(key)?key:"pancreas");
      setPanel("");dialog.current?.close();
    };
    const keyboard=(e:KeyboardEvent)=>{
      if((e.metaKey||e.ctrlKey)&&e.key==="k"){e.preventDefault();dialog.current?.showModal()}
      if(e.key==="Escape")setPanel("");
    };
    update();window.addEventListener("hashchange",update);window.addEventListener("keydown",keyboard);
    return ()=>{window.removeEventListener("hashchange",update);window.removeEventListener("keydown",keyboard)};
  },[]);
  const item=byId.get(id)!;
  const next=stages[stages.indexOf(id)+1];
  const related=edges.filter(e=>e.from===id||e.to===id);
  const parent=stages.includes(id)?stages[stages.indexOf(id)-1]:"signal";
  return <div className="shell">
    <header><button className="mobile" onClick={()=>setPanel("tree")} aria-label="Open navigation">☰</button>
      <a href="#pancreas" className="brand"><span>✳</span> BioVerse</a>
      <button className="search" onClick={()=>dialog.current?.showModal()}>⌕　Search atlas <kbd>⌘ K</kbd></button>
      <span className="desktop">Human biology</span>
    </header>
    <div className="crumb">
      <button className="desktop" aria-label="Toggle navigation" onClick={()=>setLeft(!left)}>◧</button>
      <button aria-label="Back" onClick={()=>history.back()}>←</button><button aria-label="Forward" onClick={()=>history.forward()}>→</button>
      <a href="#pancreas">Atlas</a>{parent&&<><span> / </span><a href={"#"+parent}>{label(parent)}</a></>}<span> / </span><strong>{label(id)}</strong>
      <button className="desktop ml-auto" aria-label="Toggle context" onClick={()=>setRight(!right)}>◨</button>
    </div>
    <div className="workspace">
      {panel&&<button className="shade mobile" aria-label="Close panel" onClick={()=>setPanel("")}/>}
      <nav className={(left?"":"collapsed ")+(panel==="tree"?"open":"")}>
        <button className="mobile close" onClick={()=>setPanel("")}>Close ×</button>
        {groups.map(([group,...ids])=><section key={group}><h3>{group}</h3>{ids.map(key=>
          <a key={key} aria-current={id===key?"page":undefined} onClick={()=>setPanel("")} href={"#"+key}>{label(key)}</a>)}</section>)}
      </nav>
      <main key={id}>
        <div className="title"><small>{item.type}　/　<i>{item.organism}</i></small><h1>{item.name}</h1></div>
        <Visual item={item} sequence={sequence}/>
        <footer><button className="mobile" onClick={()=>setPanel("context")}>Evidence & details</button>
          <a className="next" href={"#"+(stages.includes(id)?next||"pancreas":"signal")}>{stages.includes(id)?next?label(next):"Pancreas":"Insulin signalling"}　→</a>
        </footer>
      </main>
      <aside key={"context"+id} className={(right?"":"collapsed ")+(panel==="context"?"open":"")}>
        <button className="mobile close" onClick={()=>setPanel("")}>Close ×</button>
        <h3>Overview</h3><h2>{item.name}</h2><p>{item.summary}</p><p>{item.detail}</p>
        <section><h3>Evidence & sources</h3>
          {item.refs.map(key=><a className="source" key={key} href={sources[key][1]} target="_blank" rel="noreferrer">{sources[key][0]} ↗<small>{sources[key][2]}</small></a>)}
          <small>Curated 23 Dec 2026</small>
        </section>
        <section><h3>Connections</h3>{related.map(edge=>{
          const target=edge.from===id?edge.to:edge.from;
          return <details key={target}><summary>{label(target)}</summary>
            <p>{edge.context}</p><a href={"#"+target}>Explore {label(target)} →</a>
            <a className="source" href={sources[edge.source][1]} target="_blank" rel="noreferrer">{sources[edge.source][0]} ↗</a>
          </details>
        })}</section>
      </aside>
    </div>
    <dialog ref={dialog} onClose={()=>setQuery("")} aria-label="Search atlas">
      <div className="flex"><input autoFocus placeholder="Search by name, symbol or identifier" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={()=>dialog.current?.close()}>Close ×</button></div>
      {search(query).map(result=><a className="result" key={result.id} href={"#"+result.id} onClick={()=>{dialog.current?.close();setPanel("")}}>{result.name}<small>{result.type} {result.external.join(" · ")}</small></a>)}
      {!search(query).length&&<p>No matching atlas records.</p>}
    </dialog>
  </div>
}
