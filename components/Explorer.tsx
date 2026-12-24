"use client";
import {useEffect,useRef,useState} from "react";
import {byId,edges,search,sources,type Entity} from "../data/atlas";
import {proteins} from "../data/proteins";
import Pathway from "./Pathway";

const groups=[
  ["Anatomy & cells","pancreas","tissue","islet","beta"],
  ["Gene & protein","ins","insulin"],
  ["Molecular workbench","1mso","1irk","1ir3"],
  ["Mechanisms","signal","diabetes"],
  ["Signal proteins",...proteins.map(p=>p.id)]
];
const stages=["pancreas","tissue","islet","beta","ins","insulin","1mso","signal","diabetes"];
const names:Record<string,string>={"1irk":"1IRK · Inactive","1ir3":"1IR3 · Active",beta:"Beta cell",ins:"INS gene",insulin:"Insulin protein","1mso":"1MSO structure"};
const label=(id:string)=>names[id]??byId.get(id)!.name;
const plates = {
  pancreas: {
    title:"Anatomical plate", file:"Blausen_0698_PancreasAnatomy.png",
    alt:"Labelled pancreas, ducts, duodenum and tail",
    credit:"Blausen Medical · Illustration", source:sources.anatomy[1],
    note:"Follow the branching duct from the tail toward the head, inside the curve of the duodenum."
  },
  tissue: {
    title:"Histology · H&E", file:"islet.jpg",
    alt:"Pale endocrine islet among darker exocrine tissue",
    credit:"Polarlys · Species unspecified", source:sources.histology[1],
    note:"Find the pale islet among darker acini. This stain shows tissue organization. Identifying hormone-producing cells requires another stain."
  },
  islet: {
    title:"Human islet · Double stain", file:"human-islet.jpg",
    alt:"Human islet stained blue for insulin and red for glucagon",
    credit:"Afferent · Human pancreas", source:sources.stain[1],
    note:"A separate human specimen stained with antibodies against insulin and glucagon. Select a marker to explore its function."
  }
};
type PlateId = keyof typeof plates;
function Plate({id}:{id:PlateId}){
  const plate=plates[id];
  const [zoom,setZoom]=useState(100);
  const [failed,setFailed]=useState(false);
  const [marker,setMarker]=useState("");
  const frame=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const node=frame.current!;
    node.scrollLeft=(node.scrollWidth-node.clientWidth)/2;
    node.scrollTop=(node.scrollHeight-node.clientHeight)/2;
  },[zoom]);
  return <figure>
    <div className="toolbar"><span>{plate.title}</span>
      <button aria-label="Zoom out" disabled={zoom<=100} onClick={()=>setZoom(zoom-25)}>−</button>
      <button aria-label="Reset zoom" onClick={()=>setZoom(100)}>{zoom}%</button>
      <button aria-label="Zoom in" disabled={zoom>=300} onClick={()=>setZoom(zoom+25)}>+</button>
    </div>
    <div className="frame" ref={frame} tabIndex={0} aria-label="Scrollable atlas image">
      {failed?<p>Image unavailable. <a href={plate.source}>Open original ↗</a></p>:<img draggable={false} onError={()=>setFailed(true)} style={{width:zoom+"%",height:zoom+"%"}} src={"/assets/"+plate.file} alt={plate.alt}/>}
    </div>
    <figcaption><a href={plate.source} target="_blank" rel="noreferrer">{plate.credit} ↗</a> · <a href={"https://creativecommons.org/licenses/"+(id==="pancreas"?"by":"by-sa")+"/3.0/"} target="_blank" rel="noreferrer">{id==="pancreas"?"CC BY 3.0":"CC BY-SA 3.0"}</a></figcaption>
    {id==="islet"&&<div className="markers">
      <button aria-pressed={marker==="beta"} onClick={()=>setMarker("beta")}>Blue · Insulin</button>
      <button aria-pressed={marker==="alpha"} onClick={()=>setMarker("alpha")}>Red · Glucagon</button>
    </div>}
    <div className="plate-note" aria-live="polite">
      {marker==="beta"?<>Insulin staining identifies beta cells. They release insulin as glucose rises. <a href="#beta">Explore secretion →</a></>:
       marker==="alpha"?<>Glucagon staining identifies alpha cells. Glucagon helps raise circulating glucose by acting on the liver. <a href="https://openstax.org/books/anatomy-and-physiology/pages/17-9-the-endocrine-pancreas" target="_blank" rel="noreferrer">OpenStax ↗</a></>:plate.note}
    </div>
  </figure>
}
function Secretion(){
  const steps=[
    ["Glucose sensing","Glucose metabolism raises ATP relative to ADP in the beta cell."],
    ["Membrane response","ATP-sensitive potassium channels close. Less potassium leaves the cell, depolarizing its membrane."],
    ["Calcium entry","Voltage-gated calcium channels open and calcium flows into the cell."],
    ["Granule fusion","Calcium triggers insulin-containing granules to fuse with the membrane and release insulin."]
  ];
  const [selected,setSelected]=useState(0);
  return <article><small>Educational schematic · Triggering pathway</small>
    <h2>How glucose triggers secretion</h2>
    {steps.map(([name,description],i)=><div key={name} className="phase">
      <button aria-expanded={selected===i} onClick={()=>setSelected(i)}>{i+1}　{name}</button>
      {selected===i&&<p>{description}</p>}
    </div>)}
    <p>These steps release stored insulin. The <a href="#ins">INS gene</a> directs production of its precursor.</p>
    <a href="#islet">← Return to stained cells</a>
  </article>
}
function Visual({item,sequence}:{item:Entity,sequence:string}){
  const {id}=item;
  if(id==="beta")return <Secretion/>;
  if(id==="pancreas"||id==="tissue"||id==="islet")return <Plate id={id}/>;
  if(item.type==="Molecular structure"){
    const insulin=id==="1mso";
    const code=id.toUpperCase();
    return <section className="molecule">
      <div className="structures" aria-label="Experimental structures">
        {["1mso","1irk","1ir3"].map(key=><a key={key} href={"#"+key} aria-current={key===id?"page":undefined}>{key==="1mso"?"1MSO · Insulin":label(key)}</a>)}
      </div>
      <div className="structure-meta">
        <span>X-ray · {insulin?"1.00 Å · Mature insulin":id==="1irk"?"2.10 Å · Kinase domain":"1.90 Å · Kinase domain · 5 mutations"}</span>
        <a href={insulin?"#insulin":"#insr"}>{insulin?"Insulin":"INSR"} protein →</a>
      </div>
      <iframe title={"Interactive "+code+" structure"} src={insulin?"/viewer.html":"/viewer.html?id="+id}/>
      <small>Drag to rotate · Scroll or pinch to zoom · Shift-drag to pan</small>
      <div className="structure-meta">
        <a href={"https://www.rcsb.org/structure/"+code} target="_blank" rel="noreferrer">RCSB PDB ↗</a>
        <a href={sources[item.refs[1]][1]} target="_blank" rel="noreferrer">Primary paper ↗</a>
        <a href={"/assets/"+id+".cif"} download>mmCIF ↓</a>
      </div>
    </section>
  }
  if(id==="signal")return <Pathway/>;
  if(id==="ins"||id==="insulin")return <article>
    <div className="record-links"><a href={id==="ins"?"#insulin":"#ins"}>{id==="ins"?"Insulin protein":"INS gene"}</a><a href="#signal">Signalling pathway</a><a href="#1mso">3D · 1MSO</a></div>
    <small>UniProt · P01308</small><h2>From precursor to hormone</h2>
    <p>Human preproinsulin · 110 amino acids</p>
    {[[0,24,"Signal peptide"],[24,54,"B chain"],[54,56,"Cleavage site"],[56,87,"C-peptide"],[87,89,"Cleavage site"],[89,110,"A chain"]].map(([start,end,title])=>
      <div className={String(title).includes("chain")?"segment mature":"segment"} key={start}>
        <span>{title} · {Number(start)+1}–{end}</span><code>{sequence.slice(Number(start),Number(end))}</code>
      </div>)}
    <p>Green marks the two chains retained in mature insulin.</p><a download href="/assets/insulin.fasta">Download precursor FASTA ↓</a>
  </article>;
  if(id==="diabetes")return <article>
    <small>Educational schematic</small><h2>When compensation falls short</h2>
    {["Target tissues respond less to insulin","Beta cells may initially compensate by secreting more insulin","Blood glucose rises if secretion falls short of demand"].map((step,index)=><div key={step}>{index>0&&<div className="arrow">↓</div>}<div className="step">{step}</div></div>)}
  </article>;
  const protein=proteins.find(p=>id===p.id||id==="gene-"+p.id);
  const product=protein?.id??id;
  const isGene=item.type==="Gene";
  const links=edges.filter(e=>(e.from===product||e.to===product)&&!["ENCODES","PARTICIPATES_IN"].includes(e.kind));
  return <article className="record">
    <div className="record-links">
      <a href="#signal">← Pathway</a>
      {protein&&<a href={isGene?"#"+protein.id:"#gene-"+protein.id}>{isGene?protein.label+" protein":protein.symbol+" gene"} →</a>}
    </div>
    {product==="insr"&&<div className="structures"><a href="#1irk">1IRK · Inactive</a><a href="#1ir3">1IR3 · Active</a></div>}
    <h2>{item.summary}</h2>
    <p>{item.detail}</p>
    {protein&&<>
      <div className="identifiers">
        <a href={sources[protein.gene][1]} target="_blank" rel="noreferrer">NCBI Gene · {protein.gene} ↗</a>
        <a href={sources[protein.accession][1]} target="_blank" rel="noreferrer">UniProt · {protein.accession} ↗</a>
      </div>
      {!isGene&&<details className="sequence">
        <summary>Canonical sequence · {protein.sequence.length} amino acids</summary>
        <code>{protein.sequence.match(/.{1,10}/g)?.join(" ")}</code>
        <a download={protein.accession+".fasta"} href={"data:text/plain;charset=utf-8,"+encodeURIComponent(">sp|"+protein.accession+"|"+protein.symbol+" Homo sapiens\n"+protein.sequence.match(/.{1,60}/g)?.join("\n")+"\n")}>Download FASTA ↓</a>
      </details>}
    </>}
    <h3>{isGene?"Encoded protein in the pathway":"Pathway connections"}</h3>
    {links.map(edge=><div className="connection" key={edge.context}>
      <a href={"#"+(edge.from===product?edge.to:edge.from)}>{label(edge.from)} {edge.kind.toLowerCase().replaceAll("_"," ")} {label(edge.to)}</a>
      <p>{edge.context} <a href={sources[edge.source][1]} target="_blank" rel="noreferrer">Evidence ↗</a></p>
    </div>)}
  </article>
}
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
  const parent=id==="1ir3"||id==="1irk"?"insr":stages.includes(id)?stages[stages.indexOf(id)-1]:"signal";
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
          <small>Atlas reviewed 24 Dec 2026</small>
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
