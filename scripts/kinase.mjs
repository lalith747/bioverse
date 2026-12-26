import {readFileSync,writeFileSync} from "node:fs";
import {Vector3,Quaternion} from "three";

// Only the digest-verified wwPDB files in scripts/structures.mjs are supported.
function chain(id){
  const file=readFileSync("public/assets/"+id+".cif","utf8");
  const fields=file.match(/^_atom_site\.\w+/gm).map(x=>x.slice(11));
  const rows=new Map();
  for(const line of file.split("\n")){
    if(!/^(ATOM|HETATM)\s/.test(line))continue;
    const row=line.trim().split(/\s+/),get=k=>row[fields.indexOf(k)];
    if(get("auth_asym_id")!=="A"||get("label_atom_id")!=="CA")continue;
    const n=+get("auth_seq_id");
    if(n!==981+rows.size||get("pdbx_PDB_ins_code")!=="?")throw Error("Unexpected residue "+n);
    if([1158,1162,1163].includes(n)&&get("auth_comp_id")!==(id==="1irk"?"TYR":"PTR"))throw Error("Check activation sites");
    rows.set(n,new Vector3(...Array.from("xyz",k=>+get("Cartn_"+k))));
  }
  if(rows.size!==303)throw Error("Incomplete chain");
  return rows;
}
const a=chain("1irk"), b=chain("1ir3"),ids=[...a.keys()];
const core=ids.filter(n=>n<1150||n>1172);
for(const set of [a,b]){
  const center=core.reduce((v,n)=>v.add(set.get(n)),new Vector3()).divideScalar(core.length);
  set.forEach(v=>v.sub(center));
}
// Horn's symmetric quaternion matrix, moving B onto fixed A.
const s=Array(9).fill(0);
for(const n of core)b.get(n).toArray().forEach((v,i)=>a.get(n).toArray().forEach((w,j)=>s[3*i+j]+=v*w));
const [xx,xy,xz,yx,yy,yz,zx,zy,zz]=s;
const k=[
 [xx+yy+zz,yz-zy,zx-xz,xy-yx],
 [yz-zy,xx-yy-zz,xy+yx,zx+xz],
 [zx-xz,xy+yx,yy-xx-zz,yz+zy],
 [xy-yx,zx+xz,yz+zy,zz-xx-yy]
];
const shift=Math.hypot(...k.flat());
let q=[1,0,0,0];
for(let step=0;step<256;step++){
  const next=k.map((row,i)=>row.reduce((t,x,j)=>t+x*q[j],shift*q[i]));
  const length=Math.hypot(...next);
  q=next.map(x=>x/length);
}
const rot=new Quaternion(q[1],q[2],q[3],q[0]);
b.forEach(v=>v.applyQuaternion(rot));
const rmsd=Math.sqrt(core.reduce((sum,n)=>sum+a.get(n).distanceToSquared(b.get(n)),0)/core.length);
const points=ids.map(n=>[n,...a.get(n).toArray(),...b.get(n).toArray()].map(x=>+x.toFixed(5)));
console.log("Core fit",core.length,rmsd,"A:1162",points[181]);
if(!(rmsd>0&&rmsd<4))throw Error("Unexpected superposition");
writeFileSync("public/kinase.json",JSON.stringify({points,rmsd,count:core.length}));
