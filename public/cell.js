export function build({T,v,mat,register,add,tool,rnd,items,reduced,describe,draw}){
 const colors={mem:"#50c8b9",nucleus:"#9485e9",er:"#488fcc",golgi:"#ed9e75",mito:"#ef7651",granules:"#ffe083",transport:"#88e5b2",receptor:"#f3a0c6"};
 const parts=[
 ["nucleus","Nucleus","The INS gene is transcribed here. Its messenger RNA leaves through nuclear pores.",v(-1.45,.35,.3),5.4],
 ["er","Rough ER","Ribosomes translate preproinsulin. The signal peptide is removed and proinsulin folds in the ER.",v(-2,.5,.05),7.7],
 ["golgi","Golgi","The Golgi sorts proinsulin into immature secretory granules, where processing continues.",v(1.95,.32,1.05),4.6],
 ["mito","Mitochondria","Mitochondrial metabolism helps increase the ATP to ADP ratio that couples glucose sensing to secretion.",v(1.9,-2.22,1.41),3.65],
 ["granules","Insulin granules","Dense-core vesicles store processed insulin. Calcium entry can trigger fusion with the plasma membrane.",v(2.12,-3.34,1.8),5.65],
 ["mem","Membrane","The plasma membrane separates the cell from its surroundings. The front is cut away to reveal the cytoplasm.",v(),11.6],
 ["transport","GLUT1 & GLUT2","Glucose enters via transporters. GLUT1 is prominent in human beta cells. GLUT2 is less abundant than in rodents. Symbols are enlarged.",v(3.98,1.4,2.35),3.9],
 ["receptor","GLP-1 receptor","GLP-1 receptor signalling can amplify glucose-stimulated insulin secretion. Pink symbols illustrate receptors, not atomic structures.",v(-3.88,-1.4,2.55),3.85]
 ];
 for(const [k,name,note,p,span] of parts)register(k,name,colors[k],note,p,span,true);
 const sphere=new T.SphereGeometry(1,34,24);
 function mesh(k,g,c,p=v(),opts={},pick=true){
  const o=add(k,new T.Mesh(g,mat(c,opts)),pick);o.position.copy(p);return o;
 }
 function ball(k,c,p,x,y=x,z=x,opts={}){
  const o=mesh(k,sphere,c,p,opts);o.scale.set(x,y,z);return o;
 }
 function tube(k,points,r,c,closed=false){
  return mesh(k,new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),Math.max(16,points.length*2),r,8,closed),c);
 }
 function beads(k,list,c,smooth=0,pick=false){
  const o=add(k,new T.InstancedMesh(new T.IcosahedronGeometry(1,smooth),mat(c),list.length),pick);
  list.forEach(([p,r],i)=>o.setMatrixAt(i,new T.Matrix4().makeScale(r,r,r).setPosition(p)));return o;
 }
 function unit(){const z=rnd()*2-1,a=rnd()*Math.PI*2,s=Math.sqrt(1-z*z);return v(s*Math.cos(a),s*Math.sin(a),z)}
 const pi=Math.PI;
 // The opening faces +z. Both rims follow the membrane, independently of the camera.
 const shell=new T.SphereGeometry(5,96,64,0,pi*2,Math.acos(.56),pi-Math.acos(.56));shell.rotateX(pi/2);
 const membrane=mesh("mem",shell,colors.mem,v(),{transparent:true,opacity:.39,side:T.DoubleSide,depthWrite:false},false);
 const lipids=[];
 for(let i=0;i<2200;i++){
  const p=unit();if(p.z<.556)lipids.push([p.multiplyScalar(5),.029+rnd()*.02]);
 }
 const lipid=beads("mem",lipids,"#7dd5bf");lipid.material.transparent=true;lipid.material.opacity=.52;lipid.material.depthWrite=false;
 for(const z of [2.77,2.85]){
  const ring=Array.from({length:96},(_,i)=>v(4.14*Math.cos(i*pi/48),4.14*Math.sin(i*pi/48),z));
  tube("mem",ring,.046,"#8addc3",true);
 }
 const center=v(-1.45,.35,.3);
 const nucleus=ball("nucleus","#8675cc",center,1.63,1.76,1.58,{roughness:.32});
 const pores=[];
 for(let i=0;i<155;i++)pores.push([unit().multiply(nucleus.scale).add(center),.047]);
 beads("nucleus",pores,"#d7bcff",1);
 // Curved cisternae are thin sheets with a rolled edge.
 function sheet(k,point,c,r){
  const positions=[],index=[],edge=[],nx=48,ny=9;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const p=point(i/nx,j/ny);positions.push(...p.toArray());
    if(j===ny)edge.push(p);
    if(j* i){const a=j*(nx+1)+i;index.push(a-1,a-nx-2,a,a,a-nx-2,a-nx-1)}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));g.setIndex(index);g.computeVertexNormals();
  mesh(k,g,c,v(),{side:T.DoubleSide});tube(k,edge,r,c);
 }
 const ribosomes=[];
 for(let i=0;i<6;i++){
  const point=(u,t)=>{
   const a=.43+i*.08+u*(4.46-i*.18),r=1.94+.205*i+.06*Math.cos(8*a+t);
   return center.clone().add(v(Math.cos(a)*r,Math.sin(a)*r,1.28*(t-.42)+.24*Math.sin(4*a)+.14*Math.cos(13*a+2*t)+.11*i));
  };
  sheet("er",point,i%2?"#508bc1":"#669fd2",.052);
  for(let j=0;j<120;j++)ribosomes.push([point(rnd(),rnd()),.037]);
 }
 beads("er",ribosomes,"#e6e0fc");
 const buds=[];
 for(let j=0;j<7;j++){
  const point=(u,t)=>v(.79+2.3*u+.05*Math.sin(t*pi*3),.95-.206*j-.52*Math.sin(pi*u)+.09*Math.sin(9*u+t*2),.25+t*1.25+.22*Math.cos(u*pi*3+j*.32));
  sheet("golgi",point,j%2?"#ef9477":"#f5b589",.065);
  for(let a=0;a<4;a++)buds.push([point(a%2,rnd()).add(v(a%2?.17:-.17,rnd()*.15,0)),.066+rnd()*.065]);
 }
 beads("golgi",buds,"#ffcda1",1);
 const mitochondria=[[1.9,-2.22,1.41,.45],[1.62,2.33,1.21,-.65],[-1.68,-2.61,1.95,.36],[3.53,-.8,-1.03,1.15],[.35,3.48,-1.47,.33],[-3.89,-.3,-1.86,1.65],[.58,-2.4,-2.68,-.15],[1.3,1.3,-3.4,.8]];
 for(const [x,y,z,a] of mitochondria){
  const point=(u,h=0,w=0)=>v(x+u*Math.cos(a)-(.25*u*u+h)*Math.sin(a),y+u*Math.sin(a)+(.25*u*u+h)*Math.cos(a),z+w);
  tube("mito",Array.from({length:15},(_,i)=>point((i-7)/8)),.32,colors.mito);
  for(const u of [-.87,.87])ball("mito",colors.mito,point(u),.32);
  tube("mito",Array.from({length:45},(_,i)=>point((i-22)/27,.176*Math.sin(i*.89),.285)),.048,"#ffc18a");
 }
 const granules=[];
 for(let i=0;i<1900&&granules.length<320;i++){
  const p=unit().multiplyScalar(2.5+2.26*Math.cbrt(rnd()));
  if(p.z>2.54||p.distanceTo(center)<1.95||granules.some(([q])=>q.distanceTo(p)<.39))continue;
  if(mitochondria.some(([x,y,z])=>p.distanceTo(v(x,y,z))<1.18))continue;
  if(p.z>-.65&&p.z<2.05&&(p.distanceTo(center)<3.23||p.x>0&&p.x<3.6&&Math.abs(p.y)<1.45))continue;
  granules.push([p,.105+.057*rnd()]);
 }
 const cores=beads("granules",granules,"#ffbc5e",1,true);cores.userData.glow=.14;
 const vesicles=beads("granules",granules.map(([p,s])=>[p,s+.047]),"#fff1cc",1);
 vesicles.material.transparent=true;vesicles.material.opacity=.31;vesicles.material.depthWrite=false;
 const axis=v(0,1,0);
 for(const k of ["transport","receptor"]){
  for(let i=-1;i<=1;i++){
   const a=.32+.16*i+(k==="receptor"?pi:0),normal=v(Math.cos(a)*.86,Math.sin(a)*.86,.51).normalize(),p=normal.clone().multiplyScalar(5);
   const t=mesh(k,new T.CylinderGeometry(.21,.15,.65,10),colors[k],p);
   t.quaternion.setFromUnitVectors(axis,normal);
   ball(k,colors[k],p.clone().addScaledVector(normal,.34),k==="transport"?.18:.24);
  }
 }
 const slide=tool("Membrane opacity",39,n=>{membrane.material.opacity=n/100;lipid.material.opacity=n/85});
 const animate=document.createElement("button");
 animate.textContent="Show release";document.getElementById("tools").append(animate);
 const direction=v(.49,-.78,.385).normalize();
 const cargo=ball("granules","#ffcb75",v(),.21),packet=ball("granules","#faf7c0",v(),.28,.28,.28,{opacity:.32,transparent:true,depthWrite:false});
 const insulin=beads("granules",Array.from({length:26},()=>[v(),.045]),"#ffc868",1);
 insulin.frustumCulled=false;
 const dispersion=Array.from({length:26},()=>unit().multiplyScalar(.55));
 let raf;
 function halt(){
   cancelAnimationFrame(raf);cargo.visible=packet.visible=insulin.visible=false;
   animate.textContent="Show release";
 }
 const layer=items.get("granules").input,change=layer.onchange;
 layer.onchange=()=>{change();halt();draw()};
 animate.onclick=()=>{
   if(animate.textContent==="Stop"){halt();draw();return}
   if(!layer.checked)layer.click();
   items.get("granules").btn.click();
   describe("Granule fusion","A granule reaches the membrane and releases insulin by exocytosis. Distances, timing and particles are schematic.");
   const start=performance.now();animate.textContent="Stop";
   function release(now){
     const t=reduced()?1:Math.min(1,(now-start)/4600);
     const phase=Math.min(1,t/.64),u=Math.max(0,(t-.64)/.36);
     cargo.visible=packet.visible=u<.25;
     cargo.position.copy(direction).multiplyScalar(3.1+phase*1.85);
     packet.position.copy(cargo.position);
     packet.scale.setScalar(.28*(1-u));cargo.scale.setScalar(.21*(1-u));
     insulin.visible=u>0;
     dispersion.forEach((d,i)=>{
       const p=direction.clone().multiplyScalar(5+.96*u).addScaledVector(d,u);
       insulin.setMatrixAt(i,new T.Matrix4().makeScale(.05,.05,.05).setPosition(p));
     });
     insulin.instanceMatrix.needsUpdate=true;draw();
     if(t<1)raf=requestAnimationFrame(release);else animate.textContent="Show release";
   }
   release(start);
 };
 window.addEventListener("pagehide",halt);
 return ()=>{slide.value=39;slide.oninput();for(const item of items.values()){item.input.checked=true;item.objects.forEach(o=>o.visible=true)}halt()};
}