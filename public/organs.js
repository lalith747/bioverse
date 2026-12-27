export async function build({T,v,mat,register,add,tool,rnd,body,items}){
 const keys=body?["pancreas","gut","liver","skin","bone","muscle","spleen"]:["pancreas","gut","duct","spleen"];
 const progress=document.querySelector("progress");progress.max=keys.length;progress.value=0;
 const data={};
 await Promise.all(keys.map(async key=>{
  const r=await fetch("/anatomy/"+key+".bin");if(!r.ok)throw Error(key);
  const b=await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const view=new DataView(b),list=data[key]=[];
  for(let pos=0;pos<b.byteLength;){
   const n=view.getUint32(pos,true),count=view.getUint32(pos+4,true);pos+=8;
   const xyz=Float32Array.from(new Int16Array(b,pos,3*n),a=>a/80);pos+=6*n;
   const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(xyz,3));
   g.setIndex(new T.BufferAttribute(new Uint16Array(b,pos,count),1));pos+=2*count;
   g.computeVertexNormals();g.computeBoundingBox();list.push(g);
  }
  progress.value++;
 }));
 const plane=new T.Plane(v(0,0,-1),50),meshes={};
 function show(key,color,a=1,pick=true){
  const material=mat(color,{transparent:a<1,opacity:a,depthWrite:a===1,side:a<1?T.FrontSide:T.DoubleSide});
  const arr=meshes[key]=data[key].map(g=>add(key,new T.Mesh(g,material),pick));return arr[0];
 }
 const cast=new T.Raycaster();
 if(body){
  register("pancreas","Pancreas","#ffc074","Behind the stomach, the pancreas releases insulin into the blood. Open the Organ level to inspect its ducts.",v(9,-8,0),189);
  register("liver","Liver","#cf6554","The liver responds to insulin by reducing glucose production and supporting glycogen storage.",v(-17,53,0),285);
  register("muscle","Skeletal muscle","#e68a88","Pectoralis major represents skeletal muscle. Insulin promotes movement of GLUT4 to the muscle cell surface.",v(-90,175,20),279);
  register("fat","Adipose tissue","#fbda7a","Illustrative subcutaneous fat patch beneath abdominal skin. Insulin promotes GLUT4 trafficking in adipocytes.",v(0,-130,67),290);
  const skin=show("skin","#79bbce",.16,false);skin.renderOrder=7;
  show("bone","#d4e5dc",.19,false);meshes.bone.forEach(o=>o.renderOrder=1);
  const liver=show("liver","#ae453d",.63),muscle=show("muscle","#cb5258",.58);
  for(const o of [...meshes.liver,...meshes.muscle])o.renderOrder=3;
  const pancreas=show("pancreas","#ffb559");pancreas.userData.glow=.18;
  show("gut","#d89479",.52,false);show("spleen","#844a69",.53,false);
  // Derive an illustrative highlight just beneath the abdominal skin.
  const outside=skin.geometry.getAttribute("position"),idx=skin.geometry.index,values=[],facets=[];
  const fg=skin.geometry.clone(),fp=fg.attributes.position;
  for(let i=0;i<outside.count;i++){
    const x=outside.getX(i),y=outside.getY(i),z=outside.getZ(i);
    const w=T.MathUtils.smoothstep(y,-225,-151)*(1-T.MathUtils.smoothstep(y,-118,-51))
      *(1-T.MathUtils.smoothstep(Math.abs(x),108,150))*T.MathUtils.smoothstep(z,-10,43);
    fp.setXYZ(i,x*.963,y,z-6);
    values.push(1,.9+.1*rnd(),.86,w);
  }
  for(let i=0;i<idx.count;i+=3){
    const tri=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)];
    if(tri.every(j=>values[4*j+3]>.01))facets.push(...tri);
  }
  fg.setIndex(facets);fg.setAttribute("color",new T.Float32BufferAttribute(values,4));
  const fat=add("fat",new T.Mesh(fg,mat("#e8ad52",{opacity:.78,vertexColors:true,transparent:true,depthWrite:false})));
  fat.renderOrder=4;
  const opacity=tool("Skin opacity",16,a=>skin.material.opacity=a/100);
  const ribs=tool("Skeleton",true,on=>meshes.bone.forEach(m=>m.visible=on));
  let current="";
  const isolate=tool("Isolate selection",true,()=>visibility());
  function visibility(){
    const solo=isolate.checked&&current;
    for(const [key,group] of Object.entries(meshes))for(const obj of group)
      obj.visible=solo?current===key:key!=="bone"||ribs.checked;
    fat.visible=!solo||current==="fat";
    opacity.disabled=ribs.disabled=Boolean(solo);
    pancreas.material.transparent=!!current&&current!=="pancreas";
    pancreas.material.opacity=pancreas.material.transparent?.15:1;
    pancreas.material.depthWrite=!pancreas.material.transparent;
    pancreas.material.needsUpdate=true;
  }
  for(const [key,item] of items)item.action=()=>{
   current=key;isolate.disabled=false;visibility();
   liver.material.opacity=key==="liver"?.99:key==="pancreas"?.1:.48;
   muscle.material.opacity=key==="muscle"?.94:.46;
   fat.material.opacity=key==="fat"?.95:.63;
   if(key==="pancreas")item.direction=v(.03,-.25,1);
  };
  return ()=>{current="";isolate.checked=false;isolate.disabled=true;visibility();fat.material.opacity=.78;skin.material.opacity=.16;opacity.value=16;ribs.checked=true;ribs.oninput();liver.material.opacity=.63;muscle.material.opacity=.58};
 }
 const partitions=[
  ["head","Head","#f2a777","The broad head lies within the curve of the duodenum.",v(-32,-17,4),97],
  ["middle","Body","#efa888","The body extends across the upper abdomen between the neck and tail.",v(10,-6,5),93],
  ["tail","Tail","#f39884","The narrower tail extends toward the spleen.",v(52,7,-7),79]
 ];
 for(const args of partitions)register(...args);
 register("duct","Duct tree","#76e8dc","Ducts carry digestive secretions toward the duodenum. Insulin enters blood vessels instead.",v(7,-6,0),155);
 register("islets","Islets","#ffe784","Enlarged markers represent distributed endocrine clusters. Positions and counts are illustrative. See the islet level for human staining.",v(5,-5,0),145);
 const gland=show("pancreas","#ee9972",.82);
 gland.material.clippingPlanes=[plane];gland.renderOrder=3;
 const region=p=>p.x< -14?"head":p.x>35?"tail":"middle";
 gland.userData.region=region;
 const pos=gland.geometry.attributes.position;
 const tint=new T.BufferAttribute(new Float32Array(pos.count*3).fill(1),3);
 gland.geometry.setAttribute("color",tint);gland.material.vertexColors=true;
 function highlight(key){
  for(let i=0;i<pos.count;i++){
    const name=region(v(pos.getX(i),0,0)),s=!key||key===name?1:.28;
    tint.setXYZ(i,s,s,s);
  }
  tint.needsUpdate=true;
 }
 const duct=show("duct","#51d8cc");duct.userData.glow=.35;
 const gut=show("gut","#c48d76",.34,false),spleen=show("spleen","#ab627e",.34,false);
 const inside=[];gland.material.side=T.DoubleSide;
 for(let k=0;k<900&&inside.length<100;k++){
  cast.set(v(rnd()*120-48,rnd()*73-46,70),v(0,0,-1));
  const h=cast.intersectObject(gland,false);
  if(h.length>=2&&h[0].point.distanceTo(h[1].point)>4)inside.push(h[0].point.lerp(h[1].point,.15+.7*rnd()));
 }
 gland.material.side=T.FrontSide;
 const dots=add("islets",new T.InstancedMesh(new T.SphereGeometry(1,10,8),mat("#ffd75d"),inside.length));
 dots.userData.glow=.65;
 inside.forEach((q,i)=>{const r=.58+.59*rnd();dots.setMatrixAt(i,new T.Matrix4().makeScale(r,r,r).setPosition(q))});
 const halos=add("islets",new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:"#ffbf48",transparent:true,opacity:.17,depthWrite:false,blending:T.AdditiveBlending}),inside.length),false);
  inside.forEach((p,i)=>halos.setMatrixAt(i,new T.Matrix4().makeScale(1.8,1.8,1.8).setPosition(p)));
  const slide=tool("Cutaway",0,s=>{plane.constant=36-.65*s;gland.material.opacity=.83-.004*s});
 const near=tool("Neighbours",true,on=>{gut.visible=spleen.visible=on});
 const lights=tool("Islets",true,on=>halos.visible=dots.visible=on);
 const slice=n=>{slide.value=n;slide.oninput()};
 for(const [key] of partitions)items.get(key).action=()=>{slice(0);highlight(key)};
 items.get("duct").action=()=>{highlight(null);slice(72);lights.checked=false;lights.oninput()};
 items.get("islets").action=()=>{highlight(null);slice(55);lights.checked=true;lights.oninput()};
 return ()=>{slice(0);highlight(null);lights.checked=near.checked=true;lights.oninput();near.oninput()};
}