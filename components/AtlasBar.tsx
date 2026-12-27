import {useEffect,useRef,useState} from "react";
import {records,search} from "../data/atlas";

const paths={
 menu:"M3 5h18M3 12h18M3 19h18",
 search:"M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5",
 papers:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
 saved:"M6 3h12v18l-6-4-6 4Z",
 left:"M3 4h18v16H3zM9 4v16",
 right:"M3 4h18v16H3zM15 4v16",
 back:"m10 5-7 7 7 7M3 12h17",
 next:"m14 5 7 7-7 7M21 12H4",
 cube:"m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10",
 graph:"M6 7a3 3 0 1 0-.01 0M18 12a3 3 0 1 0-.01 0M6 22a3 3 0 1 0-.01 0M9 5l6 3m1 4-8 5M6 7v9",
 map:"M3 4h6v5H3zM15 15h6v5h-6zM9 6h9v6m-3-3 3 3 3-3M6 9v9h6"
};
export function Icon({name}:{name:keyof typeof paths}){
  return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
export function AtlasBar({open,menu,research,find}:{open:boolean;menu:()=>void;research:(section:string)=>void;find:()=>void}){
  return <header>
    <button id="show-tree" aria-controls="atlas-tree" aria-expanded={open} className="mobile" onClick={menu} aria-label="Open navigation"><Icon name="menu"/></button>
    <a href="#pancreas" className="brand">
      <svg aria-hidden="true" width="34" height="34" viewBox="0 0 36 36">
        <rect width="36" height="36" rx="11" fill="#11564f"/>
        <path d="M9 7c0 13 18 9 18 22M27 7c0 13-18 9-18 22" fill="none" stroke="#a3f1d1" strokeWidth="2.4" strokeLinecap="round"/>
        <path d="M13 10h10m-8 4h6m-6 8h6m-8 4h10" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>BioVerse
    </a>
    <button className="search" onClick={find} aria-label="Search atlas" aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K">
      <Icon name="search"/><span>Search atlas</span><kbd aria-hidden="true">Ctrl / ⌘ K</kbd>
    </button>
    <div className="research-actions">
      <button aria-haspopup="dialog" onClick={()=>research("papers")}><Icon name="papers"/><span>Literature</span></button>
      <button aria-haspopup="dialog" onClick={()=>research("saved")}><Icon name="saved"/><span>Collections</span></button>
    </div>
  </header>
}

export function AtlasSearch({dismiss}:{dismiss:()=>void}){
  const [query,setQuery]=useState(""),[filter,setFilter]=useState("");
  const results=search(query).filter(r=>!filter||r.type===filter);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal()},[]);
  return <dialog ref={dialog} className="atlas-search" onClose={dismiss} aria-label="Search atlas" onKeyDown={e=>{
      if(e.key==="Escape"){e.preventDefault();dialog.current?.close();return}
      const links=Array.from(dialog.current!.querySelectorAll<HTMLAnchorElement>(".result"));
      if(!links.length||e.target instanceof HTMLSelectElement||e.target instanceof HTMLButtonElement)return;
      if((e.key==="Home"||e.key==="End")&&e.target instanceof HTMLAnchorElement){
        e.preventDefault();links[e.key==="Home"?0:links.length-1].focus();return
      }
      const index=links.indexOf(e.target as HTMLAnchorElement);
      if(e.key==="Enter"&&e.target instanceof HTMLInputElement){e.preventDefault();links[0].click()}
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){
        e.preventDefault();
        const next=index<0?(e.key==="ArrowDown"?0:links.length-1):(index+(e.key==="ArrowDown"?1:-1)+links.length)%links.length;
        links[next].focus();
      }
    }}>
      <div className="flex"><Icon name="search"/><input autoFocus aria-label="Search biological records" type="search" placeholder="Name, function or identifier" value={query} onChange={e=>setQuery(e.target.value)}/><button onClick={()=>dialog.current?.close()}>Close ×</button></div>
      <div className="bar">
        <select aria-label="Record type" value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="">All types</option>
          {Array.from(new Set(records.map(r=>r.type))).sort().map(type=><option key={type}>{type}</option>)}
        </select>
        <small role="status">{results.length} results</small>
      </div>
      {results.map(result=><a className="result" key={result.id} href={"#"+result.id} onClick={()=>{dialog.current?.close()}}>{result.name}<small>{result.type} · {result.external.join(" · ")||result.organism}</small><span>{result.summary}</span></a>)}
      {!results.length&&<p>No matching records. Try a gene symbol, protein accession or PDB ID.</p>}
    </dialog>
}
