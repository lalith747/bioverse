import {useEffect,useRef,useState} from "react";
import {byId,pathway,sources} from "../data/atlas";

const positions:Record<string,[number,number]>={
  insulin:[150,25],insr:[150,100],irs1:[70,180],irs2:[230,180],pi3k:[150,260],akt:[150,335],glut4:[150,410]
};
export default function Pathway(){
  const container=useRef<HTMLDivElement>(null);
  const [selection,setSelection]=useState(0);
  const [error,setError]=useState(false);
  useEffect(()=>{
    let disposed=false;
    let cleanup=()=>{};
    import("cytoscape").then(({default:cytoscape})=>{
      if(disposed || !container.current)return;
      const graph=cytoscape({
        container:container.current,layout:{name:"preset",padding:18},autoungrabify:true,
        elements:[
          ...Object.entries(positions).map(([id,[x,y]])=>({data:{id,label:id==="insr"?"INSR":byId.get(id)!.name},position:{x,y}})),
          ...pathway.map(({from,to,kind},i)=>({data:{id:"edge"+i,source:from,target:to,index:i,kind}}))
        ],
        style:[
          {selector:"node",style:{shape:"round-rectangle",width:110,height:38,"background-color":"#355c4b",color:"white",label:"data(label)","text-valign":"center","font-size":15}},
          {selector:"#insulin, #glut4",style:{"background-color":"#526c80"}},
          {selector:"edge",style:{width:2,"line-color":"#668074","target-arrow-color":"#668074","target-arrow-shape":"triangle","curve-style":"bezier"}},
          {selector:'edge[kind="RECRUITS"]',style:{"line-style":"dashed"}},
          {selector:'edge[kind="REGULATES"]',style:{"line-color":"#a74d48","target-arrow-color":"#a74d48"}}
        ]
      });
      graph.on("tap","node",e=>{location.hash=e.target.id()});
      graph.on("tap","edge",e=>setSelection(e.target.data("index")));
      const resize=new ResizeObserver(()=>graph.resize().fit(undefined,18));
      resize.observe(container.current);
      cleanup=()=>{resize.disconnect();graph.destroy()};
    }).catch(()=>setError(true));
    return ()=>{disposed=true;cleanup()};
  },[]);
  const edge=pathway[selection];
  return <div className="pathway">
    <p>Muscle & adipose tissue · simplified pathway</p>
    {error?<p>Graph unavailable. Inspect each link below.</p>:<div ref={container} className="graph" />}
    <small>Solid → activation　 Dashed → recruitment　 Red → trafficking</small>
    <select aria-label="Inspect relationship" value={selection} onChange={e=>setSelection(Number(e.target.value))}>
      {pathway.map((item,i)=><option key={i} value={i}>{item.from.toUpperCase()} → {item.to.toUpperCase()}</option>)}
    </select>
    <p>{edge.context} <a href={sources[edge.source][1]} target="_blank" rel="noreferrer">Evidence ↗</a></p>
  </div>
}
