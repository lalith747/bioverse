import {useEffect,useRef,useState} from "react";
import Cascade from "./Cascade";
import type {Core} from "cytoscape";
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
export default function Pathway({selection,setSelection,tissue,setTissue}:{
  selection:number; setSelection:(index:number)=>void;
  tissue:keyof typeof tissues; setTissue:(name:keyof typeof tissues)=>void
}){
  const container=useRef<HTMLDivElement>(null);
  const [graph,setGraph]=useState<Core>();
  const [error,setError]=useState(false);
  useEffect(()=>{
    let disposed=false;
    let cleanup=()=>{};
    import("cytoscape").then(({default:cytoscape})=>{
      if(disposed || !container.current)return;
      const cy=cytoscape({
        container:container.current,layout:{name:"preset",padding:10},autoungrabify:true,
        userZoomingEnabled:false,userPanningEnabled:false,
        elements:[
          ...Object.entries(positions).map(([id,[x,y]])=>({data:{id,label:name(id)},position:{x,y}})),
          ...pathway.map(({from,to,kind},i)=>({data:{id:"edge"+i,source:from,target:to,index:i,kind}}))
        ],
        style:[
          {selector:"node",style:{shape:"round-rectangle",width:100,height:44,"background-color":"#e6eee9",color:"#284c3c",label:"data(label)","text-valign":"center","font-size":18,"font-weight":600}},
          {selector:"#insulin, #glut4, #pip3",style:{"background-color":"#e1eaf1",color:"#32546c"}},
          {selector:"edge",style:{width:2,"line-color":"#83978c","target-arrow-color":"#607868","target-arrow-shape":"triangle","curve-style":"bezier"}},
          {selector:'edge[kind="RECRUITS"]',style:{"line-style":"dashed"}},
          {selector:"node.active",style:{"background-color":"#355c4b",color:"white"}},
          {selector:"edge.active",style:{width:4,"line-color":"#a74d48","target-arrow-color":"#a74d48"}}
        ]
      });
      cy.on("tap","node",e=>{location.hash=e.target.id()});
      cy.on("tap","edge",e=>setSelection(e.target.data("index")));
      const resize=new ResizeObserver(()=>cy.resize().fit(undefined,10));
      resize.observe(container.current);
      cleanup=()=>{resize.disconnect();cy.destroy()};
      setGraph(cy);
    }).catch(()=>setError(true));
    return ()=>{disposed=true;cleanup()};
  },[]);
  const edge=pathway[selection];
  useEffect(()=>{
    if(!graph)return;
    graph.elements().removeClass("active");
    graph.getElementById("edge"+selection).addClass("active").connectedNodes().addClass("active");
  },[graph,selection]);
  const source=sources[edge.source];
  return <div className="pathway">
    <div className="record-links"><a href="/network?map=pathway">Interactive pathway map ↗</a><a href="/network?path=1&focus=pancreas&to=glut4">Pancreas to GLUT4 ↗</a></div>
    <div className="record-links" aria-label="Insulin targets"><a href="#fibre">Muscle fibre</a><a href="#hepatocyte">Hepatocyte</a><a href="#adipocyte">Adipocyte</a></div>
    <Cascade onReaction={setSelection}/>
    <h2>Explore individual reactions</h2>
    <div className="switches">
      {(["Muscle","Adipose"] as const).map(key=><button key={key} aria-pressed={key===tissue} onClick={()=>setTissue(key)}>{key==="Muscle"?"Skeletal muscle":"Adipose tissue"}</button>)}
    </div>
    <p>{tissues[tissue]} <a href={sources.tissues[1]} target="_blank" rel="noreferrer">Review ↗</a></p>
    {error?<p>Graph unavailable. Use the relationship list below.</p>:<div ref={container} className="graph" role="group" aria-label="Insulin pathway. Choose a node to open its record or inspect a reaction below."/>}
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
      <a href={source[1]} target="_blank" rel="noreferrer">{source[0]} ↗</a>
    </section>
  </div>
}
