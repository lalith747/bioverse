import {readFile,writeFile,mkdir} from "node:fs/promises";
import {gzipSync,gunzipSync} from "node:zlib";
import {createHash} from "node:crypto";
const parts={
  "pancreas": [
    "FJ1895_BP22966_FMA63120_Parenchyma of pancreas.obj"
  ],
  "duct": [
    "FJ1896_BP23800_FMA63103_Pancreatic duct tree.obj"
  ],
  "gut": [
    "FJ2573_BP24104_FMA7206_Duodenum.obj"
  ],
  "spleen": [
    "FJ2561_BP21570_FMA7196_Spleen.obj"
  ],
  "liver": [
    "FJ2816_BP23891_FMA13365_Caudate lobe of liver.obj",
    "FJ2818_BP22945_FMA15739_Hepatovenous segment II.obj",
    "FJ2819_BP23896_FMA15741_Hepatovenous segment III.obj",
    "FJ2820_BP22976_FMA15742_Hepatovenous segment IV.obj",
    "FJ2821_BP22003_FMA15743_Hepatovenous segment V.obj",
    "FJ2409_BP19699_FMA15744_Hepatovenous segment VI.obj",
    "FJ1858_BP22920_FMA15747_Hepatovenous segment IX.obj",
    "FJ2824_BP23025_FMA15746_Hepatovenous segment VIII.obj"
  ],
  "muscle": [
    "FJ1446_BP23178_FMA45874_Abdominal part of right pectoralis major.obj",
    "FJ1447_BP23304_FMA34690_Clavicular part of right pectoralis major.obj",
    "FJ1464_BP23276_FMA79979_Sternocostal part of right pectoralis major.obj",
    "FJ1446M_BP23068_FMA45875_Abdominal part of left pectoralis major.obj",
    "FJ1447M_BP23261_FMA34691_Clavicular part of left pectoralis major.obj",
    "FJ1464M_BP24065_FMA79980_Sternocostal part of left pectoralis major.obj"
  ],
  "skin": [
    "FJ2810_BP22617_FMA7163_Skin.obj"
  ],
  "bone": [
    "FJ3225_BP23877_FMA8472_Left tenth rib.obj",
    "FJ3226_BP22277_FMA8532_Left eleventh rib.obj",
    "FJ3227_BP22319_FMA8534_Left twelfth rib.obj",
    "FJ3228_BP22221_FMA7987_Left first rib.obj",
    "FJ3229_BP22527_FMA8012_Left second rib.obj",
    "FJ3230_BP22294_FMA8039_Left third rib.obj",
    "FJ3231_BP22488_FMA8148_Left fourth rib.obj",
    "FJ3232_BP22285_FMA8093_Left fifth rib.obj",
    "FJ3233_BP22298_FMA8202_Left sixth rib.obj",
    "FJ3234_BP22332_FMA8256_Left seventh rib.obj",
    "FJ3235_BP23684_FMA8310_Left eighth rib.obj",
    "FJ3236_BP22343_FMA8391_Left ninth rib.obj",
    "FJ3330_BP22326_FMA8445_Right tenth rib.obj",
    "FJ3331_BP22303_FMA8531_Right eleventh rib.obj",
    "FJ3332_BP22528_FMA8533_Right twelfth rib.obj",
    "FJ3334_BP22293_FMA7857_Right first rib.obj",
    "FJ3336_BP22251_FMA7882_Right second rib.obj",
    "FJ3338_BP22334_FMA7909_Right third rib.obj",
    "FJ3340_BP22336_FMA7957_Right fourth rib.obj",
    "FJ3342_BP22307_FMA8066_Right fifth rib.obj",
    "FJ3344_BP22272_FMA8175_Right sixth rib.obj",
    "FJ3346_BP22330_FMA8229_Right seventh rib.obj",
    "FJ3347_BP23993_FMA8283_Right eighth rib.obj",
    "FJ3348_BP23888_FMA8364_Right ninth rib.obj",
    "FJ3237_BP23283_FMA13323_Left clavicle.obj",
    "FJ3362_BP23174_FMA13322_Right clavicle.obj",
    "FJ3178_BP22232_FMA7487_Body of sternum.obj",
    "FJ3290_BP22794_FMA7486_Manubrium.obj",
    "FJ3153_BP22299_FMA7488_Xiphoid process.obj",
    "FJ3154_BP23555_FMA10037_Tenth thoracic vertebra.obj",
    "FJ3155_BP23648_FMA10059_Eleventh thoracic vertebra.obj",
    "FJ3156_BP23373_FMA10081_Twelfth thoracic vertebra.obj",
    "FJ3158_BP23701_FMA9165_First thoracic vertebra.obj",
    "FJ3160_BP23621_FMA9187_Second thoracic vertebra.obj",
    "FJ3163_BP23513_FMA9209_Third thoracic vertebra.obj",
    "FJ3166_BP23564_FMA9248_Fourth thoracic vertebra.obj",
    "FJ3169_BP23466_FMA9922_Fifth thoracic vertebra.obj",
    "FJ3171_BP24088_FMA9945_Sixth thoracic vertebra.obj",
    "FJ3173_BP23615_FMA9968_Seventh thoracic vertebra.obj",
    "FJ3174_BP23727_FMA9991_Eighth thoracic vertebra.obj",
    "FJ3175_BP23429_FMA10014_Ninth thoracic vertebra.obj"
  ]
};
const origin="https://media.githubusercontent.com/media/olivercase/body_parts_3d_api/fd527e6f4daf732fd814314d9257df5877b844bc/meshes/";
const hashes={
pancreas:"f99b7dbebd874edba171c44404eda7063cc6981362173f8d15b3882b01046ebf",
duct:"5032718a7b5f13c1ecf743a473190999e67118ed6c68c113f528b4ac5f681ae8",
gut:"68fea8281916e6e082742d6cad968161e5cdd0f8e6294bc27577378037660606",
spleen:"832a308db948a50ed76f86a8dc4a9374bac5b41a1ee07df4c8b0f37284439fea",
liver:"5c0d0f73b7b8f1c999198928b9d76f22cf2a62d4be9c4e05af3c233bf212e410",
muscle:"7fc824897bc42900b6281c163ac713f4625e06c3e17f517075c229a207516ec1",
skin:"4d89817c2ec40abd245825d8fcaa97ffffec842dcddc64a9b20dbe585c8b69fc",
bone:"2f2c8d8ed2e934b0d95ff3f394f2678a47f50e2140634f1c80164bc61b32379c"};
const out="public/anatomy/";
await mkdir(out,{recursive:true});
const valid=(k,b)=>createHash("sha256").update(b).digest("hex")===hashes[k];
for(const k of Object.keys(parts)){
  try{if(valid(k,gunzipSync(await readFile(out+k+".bin"))))delete parts[k]}catch{}
}
async function convert(file,skin){
  let s;
  for(let i=0;i<3;i++){
    try{
      const r=await fetch(origin+encodeURIComponent(file),{signal:AbortSignal.timeout(20000)});
      if(!r.ok)throw Error(r.statusText);
      s=await r.text();break;
    }catch(e){if(i===2)throw Error(file+" "+e);await new Promise(r=>setTimeout(r,1200))}
  }
  const src=[],map=new Map(),pts=[],ind=[];
  for(const l of s.split("\n")){
    if(l.startsWith("v ")){
      const [,x,y,z]=l.trim().split(/\s+/).map(Number);
      src.push(x,z-1050,-y-115);
    }else if(l.startsWith("f ")){
      const face=l.trim().split(/\s+/).slice(1).map(f=>parseInt(f)-1);
      if(face.length!==3||face.some(i=>i<0||3*i>=src.length))throw Error(file);
      if(skin&&face.some(i=>src[3*i+1]<-260||src[3*i+1]>330))continue;
      for(const idx of face){
        if(!map.has(idx)){
          map.set(idx,map.size);
          for(let j=0;j<3;j++)pts.push(Math.round(src[3*idx+j]*80));
        }
        ind.push(map.get(idx));
      }
    }
  }
  if(!ind.length||map.size>65535||pts.some(x=>!Number.isFinite(x)||Math.abs(x)>32767))throw Error(file);
  return Buffer.concat([Buffer.from(new Uint32Array([map.size,ind.length]).buffer),Buffer.from(new Int16Array(pts).buffer),Buffer.from(new Uint16Array(ind).buffer)]);
}
const jobs=Object.entries(parts).flatMap(([k,names])=>names.map(n=>[k,n])),results={};
let cursor=0;
await Promise.all(Array.from({length:6},async()=>{
  while(cursor<jobs.length){const [k,n]=jobs[cursor++];results[n]=await convert(n,k==="skin")}
}));
for(const [k,ns] of Object.entries(parts)){
  const b=Buffer.concat(ns.map(n=>results[n]));
  if(!valid(k,b))throw Error("Unexpected geometry "+k);
  const packed=gzipSync(b,{level:9});await writeFile(out+k+".bin",packed);
  console.log("Validated",k,ns.length,packed.length);
}
for(const p of ["build/three.module.js","build/three.core.js","examples/jsm/controls/OrbitControls.js","LICENSE"]){
  const s=await readFile("node_modules/three/"+p,"utf8");
  await writeFile(out+p.split("/").pop(),p.endsWith("Controls.js")?s.replace("from 'three'","from './three.module.js'"):s);
}
