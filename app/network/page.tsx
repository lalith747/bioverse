"use client";
import LinkArrow from "../../components/LinkArrow";
import {useEffect,useMemo,useState} from "react";
import {byId,edges,pathway,records,sources,search} from "../../data/atlas";
import {colours,findPath,layout,modelFor,nameOf,nodeTypes,pathwayIds,pathwayPositions,relation,short,type Edge,type Mode} from "../../data/network";
import MapView from "./Map";
import "./network.css";

const options=[...records].sort((a,b)=>a.name.localeCompare(b.name,"en"));
function EdgeInfo({edge}:{edge:Edge}){
  const ref=sources[edge.source];
  return <div className="net-fact">
    <strong>{nameOf(edge.from)} {relation(edge)} {nameOf(edge.to)}</strong>
    <p>{edge.context}</p>
    <a href={ref[1]} target="_blank" rel="noreferrer"><LinkArrow label={ref[0]}/></a>
  </div>
}
export default function Network(){
  const [ready,init]=useState(false),[map,mapMode]=useState(false);
  const [active,select]=useState("pancreas"),[focus,narrow]=useState(false);
  const [target,aim]=useState({id:"pancreas",zoom:false});
  const [from,start]=useState("pancreas"),[to,finish]=useState("glut4");
  const [mode,method]=useState<Mode>("guided"),[result,show]=useState(false);
  const [query,filter]=useState(""),[kind,only]=useState("");
  const [edge,inspect]=useState<Edge|null>(null);
  useEffect(()=>{
    const params=new URLSearchParams(location.search),isMap=params.get("map")==="pathway";
    const node=params.get("focus")??"";
    const id=isMap?(pathwayIds.includes(node)?node:"insulin"):byId.has(node)?node:"pancreas";
    mapMode(isMap);select(id);start(id);finish(id==="glut4"?"pancreas":"glut4");
    if(isMap)inspect(pathway.find(e=>e.from===id||e.to===id)??pathway[0]);
    if(!isMap&&params.get("path")==="1"){
      const end=params.get("to")??"",m=params.get("mode");
      if(byId.has(end))finish(end);
      if(m==="shortest"||m==="directed")method(m);
      show(true);
    }
    narrow(!isMap&&!!node);init(true);
  },[]);
  const positions=useMemo(()=>map?pathwayPositions:layout(),[map]);
  const path=useMemo(()=>result?findPath(from,to,mode):null,[from,to,mode,result]);
  const links=map?pathway:edges;
  const adjacent=links.filter(e=>e.from===active||e.to===active);
  const item=byId.get(active)!;
  const url=modelFor(active);
  function pick(id:string,zoom=true){
    select(id);narrow(true);inspect(null);filter("");only("");aim({id,zoom});
  }
  function choose(e:Edge){
    inspect(e);select(e.from);narrow(false);show(false);
  }
  useEffect(()=>{
    document.querySelector(".net-side")?.scrollTo(0,0);
  },[result,edge]);
  const matches=search(query).filter(r=>!kind||r.type===kind);
  const fields=options.map(r=><option key={r.id} value={r.id}>{r.name} · {r.type}</option>);
  if(!ready)return <p role="status">Preparing the atlas…</p>;
  return <div className="network">
    <title>{(map?"Insulin signalling map":"Knowledge graph")+" · BioVerse"}</title>
    <div className="net-header">
      <a className="net-title" href={map?"/#signal":"/#"+active}>← BioVerse</a>
      <div className="net-tabs">
        <a aria-current={!map?"page":undefined} href={"/network?focus="+active}>Knowledge graph</a>
        <a aria-current={map?"page":undefined} href={"/network?map=pathway&focus="+active}>Pathway map</a>
      </div>
      <span>{Object.keys(positions).length} records · {links.length} links</span>
    </div>
    <div className="net-layout">
      <section className="net-art" aria-label="Interactive network">
        <div className="net-head">
          <h1>{map?"Insulin signalling":"Knowledge graph"}</h1>
          {map?<a href="/#signal">Play cascade →</a>:<button onClick={()=>{show(false);narrow(false);inspect(null);filter("");only("");aim({id:active,zoom:false})}}>Show all</button>}
        </div>
        {!map&&<form className="net-path" onSubmit={e=>{e.preventDefault();show(true);inspect(null);select(from);narrow(false);aim({id:from,zoom:false})}}>
          <label>From<select value={from} onChange={e=>{start(e.target.value);show(false)}}>{fields}</select></label>
          <button type="button" aria-label="Swap endpoints" onClick={()=>{start(to);finish(from);show(false)}}><svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6h16l-4-4M18 14H2l4 4"/></svg></button>
          <label>To<select value={to} onChange={e=>{finish(e.target.value);show(false)}}>{fields}</select></label>
          <label>Route<select value={mode} onChange={e=>{method(e.target.value as Mode);show(false)}}>
            <option value="guided">Biological steps</option><option value="shortest">Fewest links</option><option value="directed">Arrows only</option>
          </select></label>
          <button className="net-main">Find a path</button>
        </form>}
        {path&&<div className="net-route" aria-label="Path steps">{path.nodes.map((id,i)=>
          <button key={id} aria-current={active===id?"step":undefined} onClick={()=>pick(id)}>{i+1} · {short(id)}</button>
        )}</div>}
        {result&&!path&&<strong>No route follows the selected direction.</strong>}
        <MapView pathway={map} positions={positions} links={links} active={active} focus={focus} route={path} chosen={edge} target={target}
          onNode={id=>{if(map)location.assign("/#"+id);else pick(id)}} onEdge={choose}/>
        <div className="net-foot">{map?"Open a node for its record. Select an arrow for evidence. Dashed arrows show recruitment.":path?"Select a numbered step to locate it. Arrows keep their original direction.":nameOf(active)+" · "+adjacent.length+" neighbours. Drag to pan or tap the minimap."}</div>
        {!map&&<details className="net-key"><summary>Record types · {nodeTypes.length}</summary>
          <div>{nodeTypes.map(type=><span key={type}><i style={{background:colours[type]}}/>{type}</span>)}</div>
        </details>}
      </section>
      <section className="net-side" aria-label="Network details">
        {result&&<div className="net-result">
          <div className="net-head"><h2>Path</h2><button onClick={()=>{show(false);aim({id:active,zoom:false})}}>Clear path</button></div>
          <strong role="status">{!path?"No route following these arrows. Try Fewest links.":path.links.length===0?"Start and end are the same record.":path.links.length+" links · "+nameOf(from)+" to "+nameOf(to)}</strong>
          <p>{mode==="guided"?"Prefers specific biological links over association and shared pathway membership. ":mode==="directed"?"Only follows stored arrows. ":"Includes associations and shared pathway membership. "}Arrows show recorded relationships. A path alone does not establish causation.</p>
          {path&&<><a href={"/network?path=1&focus="+from+"&to="+to+"&mode="+mode}><LinkArrow label="Permalink to path"/></a>
            <ol>{path.nodes.map((id,i)=>{
              const link=path.links[i];
              return <li key={id}>
                <button aria-current={active===id?"step":undefined} onClick={()=>pick(id)}>{nameOf(id)} · {byId.get(id)!.type}</button>
                {link&&<details><summary>{link.from===id?"→ ":"← "}{relation(link)}</summary><EdgeInfo edge={link}/></details>}
              </li>
            })}</ol></>}
        </div>}
        {map?<label>Inspect a reaction<select value={edge?pathway.indexOf(edge):0} onChange={e=>choose(pathway[Number(e.target.value)])}>
          {pathway.map((e,i)=><option key={i} value={i}>{nameOf(e.from)} → {nameOf(e.to)}</option>)}
        </select></label>:<>
          <div className="net-filter">
            <label>Find a record<input type="search" value={query} placeholder="Name or ID" onChange={e=>filter(e.target.value)}/></label>
            <label>Type<select value={kind} onChange={e=>only(e.target.value)}><option value="">All types</option>
              {nodeTypes.map(t=><option key={t}>{t}</option>)}</select></label>
          </div>
          {(query||kind)&&<div className="net-hits">{matches.length?matches.map(r=><button key={r.id} onClick={()=>{show(false);pick(r.id)}}>{r.name} · {r.type}</button>):<p>No matching records.</p>}</div>}
        </>}
        {edge&&<><EdgeInfo edge={edge}/><div className="net-actions">
          {[edge.from,edge.to].map(id=><a key={id} href={"/#"+id}>{nameOf(id)} →</a>)}
        </div></>}
        <div className="net-record">
          <small><i style={{background:colours[item.type]}}/>{item.type}</small>
          <h2>{item.name}</h2><p>{item.summary}</p>
          <div className="net-actions"><a href={"/#"+active}>Open record →</a>
            {url&&<a href={url}><LinkArrow label={url.includes("af=")?"3D prediction":"3D view"}/></a>}
            {active==="signal"&&<a href="/network?map=pathway">Pathway map →</a>}
            {active==="pi3k"&&<><a href="/viewer.html?af=P27986">p85α prediction</a><a href="/viewer.html?af=P42336">p110α prediction</a></>}
          </div>
          {!map&&<div className="net-actions">
            <button onClick={()=>{start(active);show(false)}}>Start here</button>
            <button onClick={()=>{finish(active);show(false)}}>End here</button>
          </div>}
        </div>
        {!map&&<div className="net-near">
          <h3>Neighbours · {adjacent.length}</h3>
          {adjacent.map(e=>{
            const id=e.from===active?e.to:e.from;
            return <div key={id}><button onClick={()=>{show(false);pick(id)}}><i style={{background:colours[byId.get(id)!.type]}}/>{nameOf(id)}</button>
              <details><summary>{e.from===active?"→ ":"← "}{relation(e)}</summary><EdgeInfo edge={e}/></details></div>
          })}
        </div>}
      </section>
    </div>
  </div>
}
