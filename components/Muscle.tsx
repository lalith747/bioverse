import {useId} from "react";

// All artwork here is symbolic. Time and icon counts are illustrative.
export default function Muscle({time,resistant=false}:{time:number;resistant?:boolean}){
  const id=useId().replace(/[^a-zA-Z0-9]/g,"");
  const at=(step:number)=>Math.max(0,Math.min(1,(time-step)*1.65));
  const stage=Math.min(7,Math.floor(time));
  const name=resistant?"Insulin resistant":"Healthy";
  const lit=(n:number)=>n===stage?"#ffdd91":n<stage?"#7eedcf":"#a3b5c9";
  const glow=(n:number)=>stage===n?"url(#"+id+"halo)":undefined;
  const spot=(x:number,y:number,label:string,n:number,w:number,weak=false)=>
    <g transform={"translate("+x+" "+y+")"} filter={glow(n)}>
      <rect x={-w/2} y="-12" width={w} height="24" rx="12" stroke={weak&&stage>=n?"#ff987d":lit(n)} fill={stage===n?"#ffdd91":"#102c3e"} strokeDasharray={weak&&stage>=n?"4 2":undefined}/>
      <text y="4" fill={stage===n?"#112939":lit(n)}>{label}</text>
    </g>;
  const routes=["M44 47V80","M44 91V122","M47 130L65 155","M91 157Q130 158 128 125","M153 113L180 93L178 158","M159 185Q158 210 127 216","M140 227L214 255"];
  return <div className="muscle" data-cell={resistant?"resistant":"healthy"}>
    <div className="muscle-title">{name}</div>
    <svg className="detailed" viewBox="0 0 310 307" role="img" aria-label={name+" skeletal muscle, "+(stage<6?"signal stage "+(stage+1):resistant?"reduced GLUT4 delivery and uptake":"GLUT4 delivery and uptake")}>
      <defs>
        <pattern width="10" height="18" id={id+"bilayer"} patternUnits="userSpaceOnUse" y="68">
          <path d="M4 3v5m3-5v5M4 15v-5m3 5v-5" stroke="#378991" strokeWidth="1.6"/>
          <circle cx="5" cy="3" r="2.7" fill="#8ce0d8"/><circle cx="5" cy="15" r="2.7" fill="#6db8c5"/>
        </pattern>
        <radialGradient id={id+"ves"} cx=".3" cy=".25" r=".85"><stop stopColor="#4b9aab"/><stop offset="1" stopColor="#173c55"/></radialGradient>
        <filter id={id+"halo"} x="-60%" y="-100%" width="220%" height="300%">
          <feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <path d="M0 0H310V67H0Z" fill="#17364a"/>
      <text x="126" y="22" fill="#bdd5e0" fontSize="11">Outside cell</text>
      <text x="54" y="293" fill="#bdd5e0" fontSize="11">Muscle cell</text>
      <rect y="68" width="310" height="18" fill={"url(#"+id+"bilayer)"}/>
      {routes.map((d,i)=><g key={i} opacity={i===6?1-at(6):1}>
        <path d={d} fill="none" stroke="#466374" strokeWidth="2" strokeDasharray="3 4"/>
        <path d={d} pathLength="1" strokeDasharray="1" strokeDashoffset={1-at(i)} fill="none" stroke={resistant&&(i===3||i===4)?"#ff987d":lit(i)} strokeWidth={resistant&&i===3?1.4:3} strokeLinecap="round"/>
      </g>)}
      <g transform={"translate(44 "+(15+23*at(0))+")"} filter={glow(0)}>
        <rect x="-31" y="-11" width="62" height="22" rx="11" fill={lit(0)}/><text y="4" fill="#0d2737">Insulin</text>
      </g>
      <path d="M19 46Q19 58 36 59V107M69 46Q69 58 52 59V107" fill="none" stroke={lit(1)} strokeWidth="7" strokeLinecap="round"/>
      {spot(44,119,"INSR",1,55)}
      {[26,62].map(x=><g key={x} opacity={at(1)}><circle cx={x} cy="98" r="8" fill="#ffda85"/><text x={x} y="102" fill="#122134" fontSize="11">P</text></g>)}
      <g transform={"translate(0 "+((1-at(2))*27)+")"}>{spot(65,157,"IRS1/2",2,66,resistant)}</g>
      {spot(128,116,"PI3K",3,55,resistant)}
      <text x="126" y="143" fill="#c2dbe6" fontSize="11">p85α / p110α</text>
      {spot(178,79,stage>=3?"PIP₃":"PIP₂",3,52)}
      {spot(175,161,"PDK1",4,55)}
      {spot(158,189,"AKT2",4,58)}
      {spot(107,219,"TBC1D4",5,76)}
      <g opacity={at(5)}><circle cx="64" cy="218" r="8" fill="#ffda85"/><text x="64" y="222" fill="#142637">P</text></g>
      {resistant&&stage>=2&&<g><circle cx="21" cy="155" r="10" fill="#ffa788"/><text x="21" y="159" fill="#291e20">1</text></g>}
      {stage===7&&<path d="M211 52H297" stroke="#ffdd91" strokeWidth="2" strokeDasharray="2 4"/>}
      {[223,254,285].map((x,i)=>{
        const moves=!resistant||i===1;
        const rise=moves?at(6):0;
        const base=i===1?268:234;
        const y=base+(90-base)*rise;
        const glucose=at(7)*(moves?1:0);
        return <g key={i}>
          <g transform={"translate("+x+" "+y+")"} opacity={Math.min(1,(1-rise)*6)}>
            <circle r="16" stroke="#83cad9" strokeWidth="2.5" fill={"url(#"+id+"ves)"}/>
            <path d="M-13 -4L-17 -6M14 -4L18 -6M0 13V18" stroke="#ac9bff" strokeWidth="6" strokeLinecap="round"/>
          </g>
          <g transform={"translate("+x+" "+(y-13)+")"} filter={glow(6)} data-surface={rise===1}>
            <path d="M-9 -11Q-3 0 -9 11M9 -11Q3 0 9 11" fill="none" stroke="#b5a2ff" strokeWidth="7" strokeLinecap="round"/>
          </g>
          <g transform={"translate("+x+" "+(30+i*5+glucose*(125+i*12))+")"} data-entered={glucose===1} filter={glow(7)}>
            <path d="M-8 0L-4 -7H4L8 0L4 7H-4Z" fill="#ffc263" stroke="#fff0bd"/>
          </g>
        </g>
      })}
      <text x="253" y="16" fill="#ffda91" fontSize="11">Glucose</text>
      <text x="253" y={at(6)===1?107:302} fill="#d6caff">GLUT4</text>
      {resistant&&stage>=6&&<g><circle cx="219" cy="126" r="10" fill="#ffa788"/><text x="219" y="130" fill="#291e20">2</text></g>}
    </svg>
    <svg className="compact" viewBox="0 0 154 254" role="img" aria-label={name+" muscle cell. "+(stage<6?"Signal step "+(stage+1):resistant?"Fewer surface transporters":"More surface transporters")}>
      <rect width="154" height="46" fill="#17364a"/>
      <path d="M0 49H154M0 57H154" stroke="#72bdc2" strokeWidth="5" strokeDasharray="4 1"/>
      <path d="M16 34Q40 48 64 34M40 40V210" stroke="#84bac4" strokeWidth="4" fill="none"/>
      <path d="M40 62V210" pathLength="1" strokeDasharray="1" strokeDashoffset={1-Math.min(1,Math.max(0,(time-1)/5))} strokeWidth="3" stroke={resistant&&stage>=2?"#ffa788":"#7eedcf"}/>
      {spot(40,14+10*at(0),"Insulin",0,65)}
      {spot(40,65,"INSR",1,54)}
      {spot(40,99,"IRS1/2",2,64,resistant)}
      {spot(40,133,"PI3K",3,55,resistant)}
      {spot(40,167,"AKT2",4,58)}
      {spot(40,201,"TBC1D4",5,74)}
      <text x="114" y={stage>=6?165:241} fill={stage===6?"#ffdd91":"#d6caff"} fontSize="11">GLUT4</text>
      {[91,117,142].map((x,i)=>{
        const moves=!resistant||i===1;
        const rise=moves?at(6):0;
        const y=53+(1-rise)*(135+(i===1?21:0));
        return <g key={i}>
          <circle cx={x} cy={y+9} r="10" fill="#254c66" stroke="#8bcbdd" strokeWidth="2" opacity={1-rise}/>
          <path d={"M"+(x-5)+" "+(y-8)+"v16m10 -16v16"} stroke={stage===6?"#ffdd91":"#c1abff"} strokeWidth="6" strokeLinecap="round"/>
          <path d="M-6 0L-3 -6H3L6 0L3 6H-3Z" fill="#ffc263" transform={"translate("+x+" "+(20+(moves?110*at(7):0))+")"}/>
        </g>
      })}
      {resistant&&stage>=2&&<g><circle cx="82" cy="111" r="9" fill="#ffae8b"/><text x="82" y="115" fill="#182636">1</text></g>}
      {resistant&&stage>=6&&<g><circle cx="115" cy="83" r="9" fill="#ffae8b"/><text x="115" y="87" fill="#182636">2</text></g>}
    </svg>
    {stage>=6&&<div className="cell-result">{stage===6?(resistant?"Fewer surface transporters":"More surface transporters"):(resistant?"Reduced uptake":"Greater uptake")}</div>}
  </div>
}
