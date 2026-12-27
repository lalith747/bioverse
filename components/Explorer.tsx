"use client";
import {useEffect,useRef,useState} from "react";
import {byId,edges,records,search,sources,type Entity} from "../data/atlas";
import {proteins} from "../data/proteins";
import {Journey,Trail} from "./Journey";
import dynamic from "next/dynamic";
import {getImageProps} from "next/image";
const Target=dynamic(()=>import("./Target"),{loading:()=> <p role="status">Loading tissue…</p>});
const Cascade=dynamic(()=>import("./Cascade"),{loading:()=> <p role="status">Loading comparison…</p>});
const Pathway=dynamic(()=>import("./Pathway"),{loading:()=> <p role="status">Loading pathway…</p>});
const Research=dynamic(()=>import("./Research"),{ssr:false,loading:()=> <p role="status">Opening workspace…</p>});

const groups=[
  ["Anatomy & cells","body","pancreas","tissue","islet","beta","granule"],
  ["Gene & protein","ins","insulin"],
  ["Molecular workbench","1mso","1irk","1ir3"],
  ["Mechanisms","signal","diabetes"],
  ["Insulin targets","muscle","fibre","liver","hepatocyte","adipose","adipocyte"],
  ["Signal proteins",...proteins.map(p=>p.id)]
];
const stages=["pancreas","tissue","islet","beta","ins","insulin","1mso","signal","diabetes"];
const names:Record<string,string>={"1irk":"1IRK · Inactive","1ir3":"1IR3 · Active",beta:"Beta cell",ins:"INS gene",insulin:"Insulin protein","1mso":"1MSO structure"};
const label=(id:string)=>names[id]??byId.get(id)!.name;
const plates = {
  body:{
    title:"Human anatomy · Anterior view",file:"body-location.png",
    alt:"Medical illustration of a human torso showing the pancreas in gold below the stomach, beside the liver.",
    credit:"BruceBlaus · Pancreas Location",source:sources.location[1],
    note:"Find the gold pancreas beneath the stomach. Follow it into the organ view to see its head, tail and ducts."
  },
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
  const [original,setOriginal]=useState(false);
  const preview=id==="pancreas"&&zoom===100&&!original;
  const image={src:"/assets/"+plate.file,alt:plate.alt};
  const imageProps=preview?getImageProps({...image,width:1600,height:1600,
    loading:"eager",fetchPriority:"high",sizes:"(max-width: 900px) 96vw, 55vw"}).props:image;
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
      {failed?<p>Image unavailable. <a href={plate.source}>Open original ↗</a></p>:<img {...imageProps} draggable={false} onError={()=>preview?setOriginal(true):setFailed(true)} style={{width:zoom+"%",height:zoom+"%"}}/>}
    </div>
    <figcaption><a href={plate.source} target="_blank" rel="noreferrer">{plate.credit} ↗</a> · {id==="body"?<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>:<a href={"https://creativecommons.org/licenses/"+(id==="pancreas"?"by":"by-sa")+"/3.0/"} target="_blank" rel="noreferrer">{id==="pancreas"?"CC BY 3.0":"CC BY-SA 3.0"}</a>}</figcaption>
    {id==="islet"&&<div className="markers">
      <button aria-pressed={marker==="beta"} onClick={()=>setMarker("beta")}>Blue · Insulin</button>
      <button aria-pressed={marker==="alpha"} onClick={()=>setMarker("alpha")}>Red · Glucagon</button>
    </div>}
    <div className="plate-note" aria-live="polite">
      {marker==="beta"?<>Blue staining marks insulin in beta cells. They release insulin as glucose rises. <a href="#beta">Explore secretion →</a></>:
       marker==="alpha"?<>Red staining marks glucagon in alpha cells. Glucagon helps raise circulating glucose by acting on the liver. <a href="https://openstax.org/books/anatomy-and-physiology/pages/17-9-the-endocrine-pancreas" target="_blank" rel="noreferrer">OpenStax ↗</a></>:plate.note}
    </div>
  </figure>
}
function Microscopy(){
  const [full,setFull]=useState(false);
  const [failed,setFailed]=useState(false);
  return <figure className="micro">
    <div className="toolbar"><span>Human pancreas · Electron microscopy</span><button aria-pressed={full} onClick={()=>setFull(!full)}>{full?"β cell detail":"Full figure"}</button></div>
    {failed?<a href={sources.nanotomy[1]}>Open figure in the paper ↗</a>:full?
      <div className="frame"><img src="/assets/human-em.png" alt="Figure 1 shows human pancreatic islets, secretory cells and granules at progressively higher magnification." style={{width:"100%",height:"100%"}}/></div>:
      <div className="micro-detail"><img src="/assets/human-em.png" onError={()=>setFailed(true)} alt="Electron micrograph of the human beta cell from figure 1c, showing secretory granules with dense centres and lighter halos."/></div>}
    <figcaption><a href={sources.nanotomy[1]} target="_blank" rel="noreferrer">de Boer et al. · Nature Communications (2020) ↗</a> · {full?"Fig. 1":"Fig. 1c · β panel detail"} · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
    <div className="plate-note">Look for the dense centres of the granules and the lighter space around them. Compare the β column with the other cell types in the full figure.</div>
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
    <a className="em-strip" href="#granule"><span><img alt="Electron microscopy sequence from islet tissue to individual secretory vesicles" src="/assets/human-em.png"/></span>
      <small>Human pancreas · de Boer et al. · Fig. 1b detail · CC BY 4.0 · Explore granules →</small></a>
    <h2>How glucose triggers secretion</h2>
    {steps.map(([name,description],i)=><div key={name} className="phase">
      <button aria-expanded={selected===i} onClick={()=>setSelected(i)}>{i+1}　{name}</button>
      {selected===i&&<p>{description}</p>}
    </div>)}
    <p>These steps release stored insulin. The <a href="#ins">INS gene</a> directs production of its precursor.</p>
    <a href="#islet">← Return to stained cells</a>
  </article>
}
function SpatialView({id}:{id:string}){
  const cell=id==="beta";
  return <section className="spatial">
    <iframe title={cell?"3D beta cell":id==="body"?"3D human torso":"3D pancreas"} src={"/space.html?scene="+id} allowFullScreen/>
    <small>{cell?<>BioVerse · 3D teaching model · CC BY 4.0 · <a href={sources.biogenesis[1]} target="_blank" rel="noreferrer">Granule biology ↗</a> · <a href="#granule">Human microscopy →</a></>:<>
      <a href={sources.bp[1]} target="_blank" rel="noreferrer">BodyParts3D, © The Database Center for Life Science ↗</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a> · Adapted meshes · {id==="body"?"Illustrative fat layer":"Illustrative regions and enlarged islets"}
    </>}</small>
  </section>
}
function Prediction({accession}:{accession:string}){
  const [show,setShow]=useState(false);
  return <div className="prediction">
    <button aria-expanded={show} onClick={()=>setShow(!show)}>{show?"Close":"Explore"} AlphaFold prediction · {accession}</button>
    {show&&<>
      <p>Predicted single chain · {accession==="P01308"?"Full precursor, including the signal peptide and C-peptide. ":""}Local confidence does not establish domain orientation or an active state.</p>
      <iframe title={"Predicted "+accession} src={"/viewer.html?af="+accession}/>
      <small><a href={"https://alphafold.ebi.ac.uk/entry/"+accession} target="_blank" rel="noreferrer">AlphaFold DB v6 ↗</a> · Google DeepMind &amp; EMBL-EBI · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>
    </>}
  </div>
}

function Workbench({id,code}:{id:string,code:string}){
  const [compare,setCompare]=useState(false);
  return <>
    <div className="bench-tabs">
      <button aria-pressed={!compare} onClick={()=>setCompare(false)}>{code} · Atomic view</button>
      <button aria-pressed={compare} onClick={()=>setCompare(true)}>Compare 1IRK ↔ 1IR3</button>
      <a href={compare?"/compare.html":"/viewer.html?id="+id} target="_blank" rel="noreferrer">Full view ↗</a>
    </div>
    {compare?<><small>Insulin receptor kinase · Matched experimental backbones · 1IRK 2.10 Å / 1IR3 1.90 Å</small><iframe title="Receptor comparison" src="/compare.html"/></>:
    <iframe title={"Interactive "+code+" structure"} src={id==="1mso"?"/viewer.html":"/viewer.html?id="+id}/>}
  </>
}

function Visual({item,sequence}:{item:Entity,sequence:string}){
  const {id}=item;
  if(["muscle","fibre","liver","hepatocyte","adipose","adipocyte"].includes(id))return <Target key={id} id={id}/>;
  if(id==="body")return <Plate id="body"/>;
  if(id==="granule")return <Microscopy/>;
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
      <Workbench key={id} id={id} code={code}/>
      <small>Drag to rotate · Scroll or pinch to zoom · Shift-drag to pan</small>
      <div className="structure-meta">
        <a href={"https://www.rcsb.org/structure/"+code} target="_blank" rel="noreferrer">RCSB PDB ↗</a>
        <a href={sources[item.refs[1]][1]} target="_blank" rel="noreferrer">Primary paper ↗</a>
        <a href={"/assets/"+id+".cif"} download>mmCIF ↓</a>
      </div>
    </section>
  }

  if(id==="ins"||id==="insulin")return <article>
    <div className="record-links"><a href={id==="ins"?"#insulin":"#ins"}>{id==="ins"?"Insulin protein":"INS gene"}</a><a href="#signal">Signalling pathway</a><a href="#1mso">3D · 1MSO</a></div>
    {id==="insulin"&&<Prediction accession="P01308"/>}
    <small>UniProt · P01308</small><h2>From precursor to hormone</h2>
    <p>Human preproinsulin · 110 amino acids</p>
    {[[0,24,"Signal peptide"],[24,54,"B chain"],[54,56,"Cleavage site"],[56,87,"C-peptide"],[87,89,"Cleavage site"],[89,110,"A chain"]].map(([start,end,title])=>
      <div className={String(title).includes("chain")?"segment mature":"segment"} key={start}>
        <span>{title} · {Number(start)+1}–{end}</span><code>{sequence.slice(Number(start),Number(end))}</code>
      </div>)}
    <p>Green marks the two chains retained in mature insulin.</p><a download href="/assets/insulin.fasta">Download precursor FASTA ↓</a>
  </article>;
  if(id==="diabetes")return <article className="disease-page">
    <Cascade comparison/>
    <p>Insulin resistance can occur without diabetes. Type 2 diabetes develops when insulin production cannot compensate for the body’s needs. The balance varies from person to person.</p>
    <a href="#signal">Inspect the signalling pathway →</a>
    <small>Educational schematic · One possible course</small><h2>When compensation falls short</h2>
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
    {protein&&!isGene&&<Prediction key={protein.id} accession={protein.accession}/>}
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
  const [model,setModel]=useState(false);
  function switchView(on:boolean){
    setModel(on);
    const url=new URL(location.href);
    if(on)url.searchParams.set("view","3d");else url.searchParams.delete("view");
    history.replaceState(history.state,"",url);
  }
  const [resolved,setResolved]=useState(false);
  const [selection,setSelection]=useState(0);
  const [tissue,setTissue]=useState<"Muscle"|"Adipose">("Muscle");
  const [id,setId]=useState("pancreas");
  const [panel,setPanel]=useState("");
  const [left,setLeft]=useState(true);
  const [right,setRight]=useState(true);
  const [query,setQuery]=useState("");
  const [research,setResearch]=useState("");
  const [returnLink,setReturnLink]=useState<{token:string}>();
  const [opened,setOpened]=useState(false);
  const [filter,setFilter]=useState("");
  const results=search(query).filter(r=>!filter||r.type===filter);
  const researchTrigger=useRef<HTMLElement|null>(null);
  function openResearch(section:string){
    researchTrigger.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
    setOpened(true);setResearch(section);
  }
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const update=()=>{
      const key=location.hash.slice(1);
      const callback=new URLSearchParams(key);
      if(["access_token","error","error_description","refresh_token"].some(k=>callback.has(k))){
        setReturnLink({token:callback.has("error")||callback.has("error_description")?"":callback.get("access_token")||""});
        history.replaceState(null,"",location.pathname);
        openResearch("saved");
        return;
      }
      setModel(new URLSearchParams(location.search).get("view")==="3d");
      setId(byId.has(key)?key:"pancreas");
      setPanel("");setResearch("");dialog.current?.close();
    };
    const keyboard=(e:KeyboardEvent)=>{
      if((e.metaKey||e.ctrlKey)&&e.key==="k"&&!document.querySelector("dialog[open]")){e.preventDefault();setPanel("");dialog.current?.showModal()}
      if(e.key==="Escape")setPanel("");
    };
    update();setResolved(true);window.addEventListener("hashchange",update);window.addEventListener("keydown",keyboard);
    return ()=>{window.removeEventListener("hashchange",update);window.removeEventListener("keydown",keyboard)};
  },[]);
  useEffect(()=>{
    if(location.hash)document.querySelector<HTMLElement>("main h1")?.focus({preventScroll:true});
  },[id]);
  useEffect(()=>{
    if(!panel)return;
    const sheet=document.querySelector<HTMLElement>(".open");
    sheet?.querySelector("button")?.focus();
    const trap=(e:KeyboardEvent)=>{
      if(e.key!=="Tab"||!sheet)return;
      const links=Array.from(sheet.querySelectorAll<HTMLElement>("button,a,summary")).filter(el=>el.getClientRects().length);
      if(!links.length)return;
      const first=links[0],last=links[links.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    };
    const media=matchMedia("(max-width:900px)");
    const resize=()=>setPanel("");
    media.addEventListener("change",resize);
    document.addEventListener("keydown",trap);
    return ()=>{
      media.removeEventListener("change",resize);
      document.removeEventListener("keydown",trap);
      document.getElementById("show-"+panel)?.focus({preventScroll:true});
    };
  },[panel]);
  const hasModel=["body","pancreas","beta"].includes(id);
  const item=byId.get(id)!;
  const next=stages[stages.indexOf(id)+1];
  const related=edges.filter(e=>e.from===id||e.to===id);
  const parent=({muscle:"body",liver:"body",adipose:"body",fibre:"muscle",hepatocyte:"liver",adipocyte:"adipose"} as Record<string,string>)[id]??(id==="signal"?"insulin":id==="1ir3"||id==="1irk"?"insr":stages.includes(id)?stages[stages.indexOf(id)-1]:"signal");
  return <div className="shell">
    <a className="skip" href="#content" onClick={e=>{e.preventDefault();document.getElementById("content")?.focus()}}>Skip to atlas</a>
    <header><button id="show-tree" aria-controls="atlas-tree" aria-expanded={panel==="tree"} className="mobile" onClick={()=>setPanel("tree")} aria-label="Open navigation">☰</button>
      <a href="#pancreas" className="brand"><span>✳</span> BioVerse</a>
      <button className="search" onClick={()=>dialog.current?.showModal()}><span>Search<span className="desktop"> atlas</span></span> <kbd>⌘ K</kbd></button>
      <div className="research-actions"><button onClick={()=>openResearch("papers")}>Literature</button><button onClick={()=>openResearch("saved")}>Collections</button></div>
    </header>
    <div className="crumb" role="navigation" aria-label="Atlas history">
      <button className="desktop" aria-expanded={left} aria-label="Toggle navigation" onClick={()=>setLeft(!left)}>◧</button>
      <button aria-label="Back" onClick={()=>history.back()}>←</button><button aria-label="Forward" onClick={()=>history.forward()}>→</button>
      <Trail id={id} parent={parent}/>
      <button className="desktop ml-auto" aria-expanded={right} aria-label="Toggle context" onClick={()=>setRight(!right)}>◨</button>
    </div>
    <div className="workspace">
      {panel&&<button className="shade mobile" tabIndex={-1} aria-label="Close panel" onClick={()=>setPanel("")}/>}
      <nav id="atlas-tree" aria-label="Biological navigation" className={(left?"":"collapsed ")+(panel==="tree"?"open":"")}>
        <button className="mobile close" onClick={()=>setPanel("")}>Close ×</button>
        <section className="map-links"><h3>Explore connections</h3><a href={"/network?focus="+id}>Knowledge graph</a><a href="/network?map=pathway">Pathway map</a></section>
        {groups.map(([group,...ids])=><section key={group}><h3>{group}</h3>{ids.map(key=>
          <a key={key} aria-current={id===key?"page":undefined} onClick={()=>setPanel("")} href={"#"+key}>{label(key)}</a>)}</section>)}
      </nav>
      <Journey id={id} blocked={Boolean(panel||research)}>
      <main key={id} id="content" tabIndex={-1}>
        {id==="pancreas"&&<a className="start-body" href="#body">From body to atoms <span>Start exploring →</span></a>}
        <div className="title"><small>{item.type}　/　<i>{item.organism}</i></small><h1 tabIndex={-1}>{item.name}</h1></div>
        {hasModel&&<div className="modebar" role="group" aria-label="View mode">
          <button aria-pressed={!model} onClick={()=>switchView(false)}>{id==="beta"?"Microscopy & secretion":"Anatomical plate"}</button>
          <button aria-pressed={model} onClick={()=>switchView(true)}>◇　Interactive 3D</button>
        </div>}
        {resolved&&(hasModel&&model?<SpatialView id={id}/>:id==="signal"?<Pathway {...{selection,setSelection,tissue,setTissue}}/>:<Visual item={item} sequence={sequence}/>)}
        <footer><button id="show-context" aria-controls="atlas-context" aria-expanded={panel==="context"} className="mobile" onClick={()=>setPanel("context")}>Evidence & details</button>
          <a className="next" href={"#"+(id==="body"?"pancreas":id==="granule"?"ins":stages.includes(id)?next||"pancreas":"signal")}>{id==="body"?"Pancreas":id==="granule"?"INS gene":stages.includes(id)?next?label(next):"Pancreas":"Insulin signalling"}　→</a>
        </footer>
      </main></Journey>
      <aside id="atlas-context" aria-label="Evidence and details" key={"context"+id} className={(right?"":"collapsed ")+(panel==="context"?"open":"")}>
        <button className="mobile close" onClick={()=>setPanel("")}>Close ×</button>
        <h3>Overview</h3><h2>{item.name}</h2><p>{item.summary}</p><p>{item.detail}</p>
        <section><h3>Evidence & sources</h3>
          {item.refs.map(key=><a className="source" key={key} href={sources[key][1]} target="_blank" rel="noreferrer">{sources[key][0]} ↗<small>{sources[key][2]}</small></a>)}
          <small>{["muscle","fibre","liver","hepatocyte","adipose","adipocyte"].includes(id)?"Sources checked 27 Dec 2026":"Atlas reviewed 24 Dec 2026"}</small>
        </section>
        <section><h3>Connections</h3><a className="source" href={"/network?focus="+id}>Explore in graph →</a>{related.map(edge=>{
          const target=edge.from===id?edge.to:edge.from;
          return <details key={target}><summary>{label(target)}</summary>
            <p>{edge.context}</p><a href={"#"+target}>Explore {label(target)} →</a>
            <a className="source" href={sources[edge.source][1]} target="_blank" rel="noreferrer">{sources[edge.source][0]} ↗</a>
          </details>
        })}</section>
      </aside>
    </div>
    <dialog ref={dialog} onClose={()=>{setQuery("");setFilter("")}} aria-label="Search atlas" onKeyDown={e=>{
      if(e.key==="Escape"){e.preventDefault();dialog.current?.close();return}
      const links=Array.from(dialog.current!.querySelectorAll<HTMLAnchorElement>(".result"));
      if(!links.length||e.target instanceof HTMLSelectElement)return;
      const index=links.indexOf(e.target as HTMLAnchorElement);
      if(e.key==="Enter"&&e.target instanceof HTMLInputElement){e.preventDefault();links[0].click()}
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){
        e.preventDefault();
        const next=index<0?(e.key==="ArrowDown"?0:links.length-1):(index+(e.key==="ArrowDown"?1:-1)+links.length)%links.length;
        links[next].focus();
      }
    }}>
      <div className="flex"><input autoFocus aria-label="Search biological records" type="search" placeholder="Name, function or identifier" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={()=>dialog.current?.close()}>Close ×</button></div>
      <div className="bar">
        <select aria-label="Record type" value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="">All types</option>
          {Array.from(new Set(records.map(r=>r.type))).sort().map(type=><option key={type}>{type}</option>)}
        </select>
        <small role="status">{results.length} results</small>
      </div>
      {results.map(result=><a className="result" key={result.id} href={"#"+result.id} onClick={()=>{dialog.current?.close();setPanel("")}}>{result.name}<small>{result.type} · {result.external.join(" · ")||result.organism}</small><span>{result.summary}</span></a>)}
      {!results.length&&<p>No matching records. Try a gene symbol, protein accession or PDB ID.</p>}
    </dialog>
    {opened&&<Research link={returnLink} clearLink={()=>setReturnLink(undefined)} item={item} view={research} change={setResearch} close={()=>{
      setReturnLink(undefined);setResearch("");
      requestAnimationFrame(()=>researchTrigger.current?.focus({preventScroll:true}));
    }}/>}
  </div>
}
