import {edges,records,byId,pathway,type Entity} from "./atlas";
import {proteins} from "./proteins";

export type Edge=typeof edges[number];
export type Mode="guided"|"shortest"|"directed";
export type Point={x:number;y:number};
export type Route={nodes:string[];links:Edge[]};
export const nodeTypes=Array.from(new Set(records.map(r=>r.type)));
export const colours:Record<Entity["type"],string>={
  Publication:"#486274",Body:"#8a6053",Organ:"#ba533e",Tissue:"#945a2a","Anatomical structure":"#a47117",
  "Cell type":"#937615",Organelle:"#b4577c",Gene:"#8255ba",Protein:"#007b73",
  "Molecular structure":"#4953b2",Pathway:"#2461a6",Disease:"#ba3657",
  "Protein complex":"#07759d",Compound:"#577c25"
};
export const nameOf=(id:string)=>byId.get(id)!.name;
export const short=(id:string)=>({
  body:"Human body",tissue:"Pancreatic tissue",islet:"Islet",beta:"β cell",granule:"Granule",
  "1irk":"1IRK","1ir3":"1IR3","1mso":"1MSO",signal:"Signalling",diabetes:"Type 2 diabetes"
} as Record<string,string>)[id]??nameOf(id);
export const relation=(e:Edge)=>e.kind.toLowerCase().replaceAll("_"," ");
export function modelFor(id:string){
  if(["muscle","liver","adipose","fibre","hepatocyte","adipocyte"].includes(id))return "/#"+(({muscle:"fibre",liver:"hepatocyte",adipose:"adipocyte"} as Record<string,string>)[id]||id);
  if(["body","pancreas","beta"].includes(id))return "/?view=3d#"+id;
  if(["1irk","1ir3","1mso"].includes(id))return "/#"+id;
  if(id==="insulin"||id==="ins")return "/#1mso";
  if(id==="insr"||id==="gene-insr")return "/#1irk";
  const protein=proteins.find(p=>id===p.id||id==="gene-"+p.id);
  return protein?"/viewer.html?af="+protein.accession:undefined;
}
// Positive costs. A tie keeps the first curated route. Edges retain their
// original direction even when traversed from target to source.
export function findPath(start:string,end:string,mode:Mode="guided"):Route|null{
  if(!byId.has(start)||!byId.has(end))return null;
  const cost=new Map([[start,0]]);
  const previous=new Map<string,{parent:string;link:Edge}>();
  const open=new Set([start]);
  while(open.size){
    let here=[...open].reduce((a,b)=>cost.get(a)!<=cost.get(b)!?a:b);
    open.delete(here);
    if(here===end){
      const route:Route={nodes:[end],links:[]};
      while(here!==start){
        const {parent,link}=previous.get(here)!;
        route.nodes.unshift(parent);route.links.unshift(link);here=parent;
      }
      return route;
    }
    for(const link of edges){
      const next=link.from===here?link.to:mode!=="directed"&&link.to===here?link.from:null;
      if(!next)continue;
      const indirect=link.kind==="ASSOCIATED_WITH"||link.kind==="PARTICIPATES_IN";
      const d=cost.get(here)!+(mode==="guided"&&indirect?records.length:1);
      if(d<(cost.get(next)??Infinity)){
        cost.set(next,d);previous.set(next,{parent:here,link});open.add(next);
      }
    }
  }
  return null;
}

export const pathwayIds=Array.from(new Set(pathway.flatMap(e=>[e.from,e.to])));
const track:Record<string,[number,number]>={
  insulin:[100,85],insr:[100,235],irs1:[282,155],irs2:[282,315],
  pi3k:[464,235],pip3:[464,400],pdpk1:[464,552],
  akt1:[646,475],akt:[646,628],tbc1d4:[828,552],glut4:[828,390]
};
export const pathwayPositions=Object.fromEntries(Object.entries(track).map(([id,[x,y]])=>[id,{x,y}]));

// Deterministic force layout. Seed by biological neighbourhood, then
// relax edge springs, pair repulsion and rectangular label collisions.
export function layout(){
  const anchors:Record<string,[number,number]>={
    muscle:[95,172],fibre:[240,214],adipose:[425,280],adipocyte:[262,380],
    liver:[638,295],hepatocyte:[931,172],
    body:[82,72],pancreas:[252,72],tissue:[426,72],islet:[600,72],beta:[610,211],
    granule:[444,207],ins:[788,88],insulin:[799,214],"1mso":[970,133],
    "1irk":[1110,72],"1ir3":[1230,203],insr:[999,284],
    irs1:[836,392],irs2:[1120,413],pi3k:[944,536],pik3r1:[1100,652],pik3ca:[815,666],
    pip3:[652,539],pdpk1:[466,568],akt1:[276,497],akt:[369,701],
    tbc1d4:[153,605],glut4:[126,432],signal:[595,378],diabetes:[273,290]
  };
  const genes:Record<string,[number,number]>={
    insr:[1220,313],irs1:[799,306],irs2:[1250,511],pik3r1:[1210,779],pik3ca:[922,798],
    akt:[498,796],akt1:[127,518],tbc1d4:[100,767],glut4:[96,300],pdpk1:[638,739]
  };
  const nodes=records.map(({id},i)=>{
    const [x,y]=anchors[id]??genes[id.replace(/^gene-/,"")]??[80+160*(i%8),60+120*Math.floor(i/8)];
    return {x,y,id,ax:x,ay:y,dx:0,dy:0};
  });
  const map=new Map(nodes.map(n=>[n.id,n]));
  for(let pass=0;pass<200;pass++){
    for(const n of nodes){n.dx=(n.ax-n.x)*.14;n.dy=(n.ay-n.y)*.14}
    for(const e of edges){
      const a=map.get(e.from)!,b=map.get(e.to)!;
      const x=b.x-a.x,y=b.y-a.y;
      const f=(1-174/Math.max(1,Math.hypot(x,y)))*(e.kind==="PARTICIPATES_IN"?.012:.063);
      a.dx+=x*f;a.dy+=y*f;b.dx-=x*f;b.dy-=y*f;
    }
    for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
      const a=nodes[i],b=nodes[j],x=a.x-b.x,y=a.y-b.y;
      const k=38000/Math.pow(Math.max(65,Math.hypot(x,y)),3);
      a.dx+=x*k;a.dy+=y*k;b.dx-=x*k;b.dy-=y*k;
      const ox=166-Math.abs(x),oy=83-Math.abs(y);
      if(ox>0&&oy>0){
        if(ox<oy){const dx=Math.sign(x||1)*ox*.52;a.dx+=dx;b.dx-=dx}
        else{const dy=Math.sign(y||1)*oy*.52;a.dy+=dy;b.dy-=dy}
      }
    }
    const rate=.44*(1-pass/215);
    for(const n of nodes){
      n.x=Math.max(83,Math.min(1257,n.x+n.dx*rate));
      n.y=Math.max(47,Math.min(808,n.y+n.dy*rate));
    }
  }
  return Object.fromEntries(nodes.map(n=>[n.id,{x:Math.round(n.x),y:Math.round(n.y)}]));
}

export const portraitPositions=Object.fromEntries(Object.entries({
  insulin:[195,42],insr:[195,127],irs1:[96,212],irs2:[294,212],
  pi3k:[195,297],pip3:[195,382],pdpk1:[195,467],
  akt1:[96,552],akt:[294,552],tbc1d4:[195,637],glut4:[195,722]
}).map(([id,[x,y]])=>[id,{x,y}]));
