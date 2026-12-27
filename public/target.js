// Original teaching geometry. All dimensions are in scene units.
export function build({id,T,v,register,mat,add,rnd,draw}){
 const muscle=id==="fibre",fat=id==="adipocyte",liver=id==="hepatocyte";
 const tau=Math.PI*2;
 const sphere=new T.SphereGeometry(1,28,18);
 const violet="#b4a0fa",mint="#60e8c7",gold="#ffce68",blue="#60cdeb";
 const focus=(k,name,c,text,center,span=6)=>register(k,name,c,text,center,span,true);
 function mesh(k,g,m,p,pick=true){
   const o=add(k,new T.Mesh(g,m),pick);o.position.copy(p);return o;
 }
 function oval(k,color,p,a,b=a,c=a,opts={}){
   const o=mesh(k,sphere,mat(color,opts),p);
   o.scale.set(a,b,c);return o;
 }
 function beads(k,color,points,radius){
   const batch=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat(color,{roughness:.38}),points.length);
   const matrix=new T.Matrix4();
   points.forEach((p,i)=>{
     const r=radius*(.75+.48*rnd());batch.setMatrixAt(i,matrix.makeScale(r,r,r).setPosition(p));
   });
   return add(k,batch);
 }
 function curve(k,points,r,color){
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(points),32,r,7,false);
   return mesh(k,g,mat(color),v());
 }
 function rim(k,pts,r,color){
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),110,r,8,true);
   return mesh(k,g,mat(color),v());
 }
 const angles=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n));
 focus("mem",muscle?"Sarcolemma":"Membrane",blue,muscle?
  "The sarcolemma encloses the fibre. Surface GLUT4 helps glucose enter. The transverse tubules are omitted.":
  "This shell marks the cell surface. The near side is open so you can inspect the interior.",v(),11.5);
 const shell=mat(muscle?"#b75150":fat?"#cd873c":"#ab585d",{side:T.DoubleSide,roughness:.65});
 if(muscle){
   // Expose the myofibrils along a longitudinal window, leaving a curved sheath.
   const tube=new T.CylinderGeometry(2.95,2.95,9.6,80,1,true,.93,tau-1.86);
   tube.rotateZ(-Math.PI/2);
   mesh("mem",tube,shell,v());
   for(const x of [-4.8,4.8]){
     rim("mem",angles(64,a=>v(x,2.95*Math.cos(a),2.95*Math.sin(a))),.075,"#ffb29f");
   }
   for(const y of [-2.39,2.39])curve("mem",[-4.8,0,4.8].map(x=>v(x,y,1.76)),.064,"#ffb29f");
   focus("bands","Myofibrils","#fd9f96","Bundles of repeating sarcomeres give a skeletal muscle fibre its striations. The cut end shows individual myofibrils.",v(1,0,1.7),7);
   const canvas=document.createElement("canvas");canvas.width=128;canvas.height=256;
   const ctx=canvas.getContext("2d");
   for(let y=0;y<256;y++){
     const l=y<8||y>248?27:y<43||y>213?71:Math.abs(y-128)<14?58:45;
     ctx.fillStyle="hsl(8 56% "+(l+rnd()*7)+"%)";ctx.fillRect(0,y,128,1);
   }
   for(let x=0;x<128;x++){ctx.fillStyle="rgba(255,203,165,"+rnd()*.22+")";ctx.fillRect(x,0,1,256)}
   const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
   texture.wrapT=T.RepeatWrapping;texture.repeat.y=9;
   const band=mat("#ffffff",{map:texture}),rod=new T.CylinderGeometry(.445,.445,9.48,24,1,true).rotateZ(-Math.PI/2);
   const ends=new T.CylinderGeometry(.436,.436,.04,22).rotateZ(-Math.PI/2);
   const dots=[];
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
     const y=(i+(j%2)/2)*.947,z=j*.82;if(Math.hypot(y,z)>2.48)continue;
     mesh("bands",rod,band,v(0,y,z));
     for(const x of [-4.75,4.75]){
       mesh("bands",ends,mat("#bc6456"),v(x,y,z));
       for(let n=0;n<22;n++){
         const a=rnd()*tau,d=.38*Math.sqrt(rnd());
         dots.push(v(x+Math.sign(x)*.024,y+Math.sin(a)*d,z+Math.cos(a)*d));
       }
     }
   }
   beads("bands","#ffd1aa",dots,.035);
 }else{
   const g=new T.SphereGeometry(1,84,52,0,Math.PI);
   // Rear hemisphere. Hexagonal modulation gives the hepatocyte a polygonal outline.
   function surface(x,y,z){
     const a=Math.atan2(y,x),l=1+.02*Math.sin(a*3+.1)+(liver?.037*Math.cos(a*6):.012*Math.cos(a*5));
     return v(x*4.48*l,y*4.24*l,z*4.22);
   }
   const pos=g.attributes.position;
   for(let i=0;i<pos.count;i++){
     const p=surface(pos.getX(i),pos.getY(i),-pos.getZ(i));pos.setXYZ(i,p.x,p.y,p.z);
   }
   g.computeVertexNormals();
   mesh("mem",g,shell,v());
   const ring=angles(120,a=>surface(Math.cos(a),Math.sin(a),0));
   rim("mem",ring,.15,fat?"#f4b255":"#d98783");
   rim("mem",ring.map(p=>p.clone().multiplyScalar(1.025)),.045,blue);
   beads("mem","#ffca99",ring.map(p=>p.clone().add(v(0,0,.13))),.065);
 }
 const nuclei=muscle?[v(-2.7,-1.35,2.26),v(2.8,1.42,2.21)]:fat?[v(-3.36,-1.42,1.4)]:[v(-.78,-.18,.5)];
 focus("nucleus",muscle?"Nuclei":"Nucleus",violet,muscle?"Skeletal muscle fibres contain many nuclei near the cell surface.":fat?
   "One large droplet displaces the nucleus to the edge of this white fat cell.":"A hepatocyte often has a central nucleus. Some have two.",nuclei[0],muscle?4:5);
 for(const p of nuclei){
   const s=muscle?[.85,.35,.25]:fat?[.42,.88,.4]:[1.48,1.4,1.32];
   const n=oval("nucleus","#8d78bb",p,...s,{roughness:.43});if(fat)n.rotation.z=.45;
   const dots=[];
   for(let i=0;i<125;i++){
     const d=v(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiply(v(...s));
     if(fat)d.applyAxisAngle(v(0,0,1),.45);
     dots.push(d.add(p));
   }
   beads("nucleus","#cab5f9",dots,liver?.044:.023);
   if(liver)oval("nucleus","#b99dd4",v(-1.08,.13,1.69),.46,.38,.27);
 }
 if(fat){
   focus("lipid","Lipid droplet","#ffbb43","A white adipocyte holds most triglycerides in one large droplet. Insulin slows their breakdown. The droplet size here is fixed.",v(),9);
   oval("lipid","#e5a42b",v(.22,.05,-.33),3.61,3.46,3.43,{roughness:.35,metalness:.1});
   const shellDots=Array.from({length:590},()=>{
     const p=v(rnd()-.5,rnd()-.5,rnd()-.5).normalize();
     return p.multiply(v(3.62,3.47,3.44)).add(v(.22,.05,-.33));
   });
   beads("lipid","#ffc962",shellDots,.034);
 }
 if(liver){
   focus("er","Rough ER","#c68a9d","Sheets of rough endoplasmic reticulum surround part of the nucleus. Small dots indicate attached ribosomes.",v(-2,0,0),7);
   const rib=[];
   for(let i=0;i<6;i++){
     const r=1.77+i*.247;
     const pts=Array.from({length:43},(_,j)=>{
       const a=2.25+j*.052;
       const p=v(-.64+r*Math.cos(a),-.14+r*Math.sin(a),.28+.23*Math.cos(4*a+i*.4));
       rib.push(p.clone().add(v(rnd()*.1,0,.094)));return p;
     });
     curve("er",pts,.092,"#c57b82");
   }
   beads("er","#ffe0c6",rib,.038);
 }
 const mitochondria=liver?[[1.6,1.9],[2.6,.9],[.1,-2.9],[1,-1.77],[2.2,-2.3],[-2,2.35],[-1.05,3.14],[3,-.75]]:
   fat?[[3.76,-.68],[3.16,2.24],[-2.8,2.55],[-3.77,0],[.25,-3.83]]:
   [[-3.9,.49],[-1.27,-.42],[.77,1.35],[3.37,-.48]];
 focus("mito","Mitochondria","#f28458","Mitochondria convert nutrients into usable energy. Their distribution is schematic.",v(...mitochondria[0],muscle?2.5:.45),5);
 for(const [x,y] of mitochondria){
   const p=v(x,y,muscle?2.55:.35),size=liver?.56:.44,a=muscle?0:Math.atan2(y,x)+Math.PI/2;
   const o=oval("mito","#e97940",p,size,.235,.19);o.rotation.z=a;
   const pts=Array.from({length:21},(_,j)=>v((j/10-1)*size*.77,Math.sin(j*1.46)*.106,.17).applyAxisAngle(v(0,0,1),a).add(p));
   curve("mito",pts,.025,"#ffbf77");
 }

 const transporters=[],particles=[];
 const name=liver?"GLUT2":"GLUT4";
 const sites=muscle?[-3.5,-1.72,0,1.72,3.5].map(x=>v(x,2.43,1.74)):
   angles(5,a=>{const t=1.09+a*.19;return v(4.47*Math.cos(t),4.23*Math.sin(t),.17)});
 const normal=p=>muscle?v(0,.82,.57):v(p.x,p.y,0).normalize();
 focus("glut",name,mint,liver?"GLUT2 remains in the membrane. The direction of glucose movement depends on the concentration gradient.":"Vesicles deliver GLUT4 to the surface. Insulin increases how much GLUT4 is available there.",sites[2],6);
 focus("sugar","Glucose",blue,liver?"Blue hexagons represent glucose leaving the liver. Fewer are released in this fed example. The transporter remains available in either direction.":"Blue hexagons represent glucose crossing the membrane via GLUT4. Only selected molecules are shown.",sites[2],6.8);
 const glucoseShape=new T.CylinderGeometry(.165,.165,.1,6).rotateX(Math.PI/2);
 for(const [i,p] of sites.entries()){
   const d=normal(p),side=v(-d.y,d.x,0).normalize();
   const start=muscle?v(p.x,1.18,2.45):p.clone().addScaledVector(d,-.77).add(v(0,0,1.95));
   const vesicle=liver||i===0?null:oval("glut","#238e8b",start,.36,.36,.36,{roughness:.28});
   const pair=[-1,1].map(k=>{
     const bar=oval("glut",mint,p,.116,.32,.15,{roughness:.32});
     bar.quaternion.setFromUnitVectors(v(0,1,0),d);
     return {bar,offset:side.clone().multiplyScalar(.18*k)};
   });
   transporters.push({vesicle,pair,start,p,d});
   const hex=mesh("sugar",glucoseShape,mat("#77e7ff",{emissiveIntensity:.18}),p);
   particles.push({hex,d,p});
 }
 const stores=[];
 if(!fat){
   const centres=liver?[v(1.4,-.4,.4),v(2.9,1.95,.3),v(2.45,-1.3,.3),v(.1,2.35,.4),v(-1.4,-3.06,.35)]:
     [v(-3,0,2.7),v(-.5,1.3,2.5),v(2.28,-1.04,2.55)];
   focus("store","Glycogen",gold,"Gold clusters represent glycogen. Insulin favours storage when glucose is available. Each cluster is an illustration, not a molecular structure.",centres[0],5);
   for(const c of centres){
     const points=[];
     for(let j=0;j<115;j++){
       const p=v(rnd()-.5,rnd()-.5,rnd()-.5).normalize().multiplyScalar(Math.cbrt(rnd())*(muscle?.39:.62));
       points.push(p);
     }
     const cluster=beads("store","#f5bf42",points,muscle?.07:.1);cluster.position.copy(c);stores.push(cluster);
   }
 }
 const released=[];
 if(fat){
   focus("release","Lipid release","#ff9783","Coral markers represent fatty acids and glycerol leaving the cell during lipolysis. Insulin reduces this release.",v(4,-1,0),6);
   for(let j=0;j<5;j++){
     const a=-.65+j*.25,d=v(Math.cos(a),Math.sin(a),0),p=d.clone().multiplyScalar(4.48).add(v(0,0,.35));
     released.push({o:oval("release","#ff886c",p,.16,.12,.12),p,d});
   }
 }
 const clamp=n=>Math.max(0,Math.min(1,n));
 function progress(value){
   const t=value/100;
   const traffic=clamp((t-.1)/.5),flux=clamp((t-.6)/.4);
   transporters.forEach(({vesicle,pair,start,p,d},i)=>{
     const u=vesicle?clamp((traffic-.04*i)/.84):1;
     const pos=start.clone().lerp(p,u);
     if(vesicle){
       vesicle.position.copy(pos);
       vesicle.scale.setScalar(.36*Math.max(.0001,1-clamp((u-.72)/.28)));
     }
     for(const {bar,offset} of pair)bar.position.copy(pos).add(offset).addScaledVector(d,.23*(1-u));
   });
   particles.forEach(({hex,p,d},i)=>{
     const s=liver?.5+(i===0?.18:.96*traffic):1.15-flux*1.9;
     hex.position.copy(p).addScaledVector(d,s).add(v(0,0,muscle?flux*1.38:flux*(liver?0:1.85)));
     if(liver&&i>0)hex.scale.setScalar(Math.max(.0001,1-traffic));
   });
   for(const g of stores)g.scale.setScalar(.46+.6*clamp((t-.3)/.7));
   released.forEach(({o,p,d},i)=>{
     o.position.copy(p).addScaledVector(d,.4+(i===2?.17:traffic*(.68+.13*i)));
     o.scale.setScalar(i===2?.16:.16*Math.max(.0001,1-traffic));
   });
   document.body.dataset.progress=String(value);
   document.body.dataset.surface=String(transporters.filter(a=>!a.vesicle||a.vesicle.scale.x<.01).length);
   document.body.dataset.flux=liver||fat?(traffic>.9?"lower":"baseline"):(flux>.5?"higher":"baseline");
   draw();
 }
 window.addEventListener("message",e=>{
   if(e.origin!==location.origin||e.source!==window.parent||e.data?.type!=="bioverse-response")return;
   if(Number.isFinite(e.data.value))progress(Math.min(100,Math.max(0,e.data.value)));
 });
 progress(0);
 return ()=>{for(const item of document.querySelectorAll("#layers input"))if(!item.checked)item.click()};
}
