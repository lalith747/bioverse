import * as T from "./anatomy/three.module.js";
import {OrbitControls} from "./anatomy/OrbitControls.js";
const $=s=>document.getElementById(s),stage=$("stage"),canvas=document.querySelector("canvas");
const {points,count,rmsd}=await (await fetch("/kinase.json")).json();
const v=(...a)=>new T.Vector3(...a);
const rows=points.map(([n,x,y,z,u,w,h])=>({n,a:v(x,y,z),b:v(u,w,h)}));
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.autoClear=false;
const camera=new T.PerspectiveCamera(32,1,.5,600);
const controls=new OrbitControls(camera,canvas);
controls.minDistance=19;controls.maxDistance=450;
const sites=[1158,1162,1163],colors=[0x50c5ed,0xaf93ff];
function trace(){
  const scene=new T.Scene();
  const sun=new T.DirectionalLight(0xfff5e6,2.2);
  sun.position.set(4,8,6);
  const rim=new T.DirectionalLight(0xbde8ff,2);rim.position.set(-4,2,-4);
  scene.add(sun,rim,new T.HemisphereLight(0xffffff,0x839bbc,1.5));
  const bands=[[981,1150],[1150,1172],[1172,1283]].map(([lo,hi],i)=>{
    const mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({roughness:.48}));
    scene.add(mesh);return {mesh,lo,hi,loop:i===1};
  });
  const marks=sites.map(n=>{
    const ball=new T.Mesh(new T.SphereGeometry(1.15,18,12),new T.MeshStandardMaterial({color:0xffdb60,emissive:0x7a4205}));
    scene.add(ball);
    const label=document.createElement("span");label.textContent=n;$("tags").append(label);
    const line=document.createElement("i");$("tags").prepend(line);
    return {n,ball,label,line};
  });
  function update(t){
    const p=rows.map(r=>r.a.clone().lerp(r.b,t));
    for(const {mesh,lo,hi,loop} of bands){
      const curve=new T.CatmullRomCurve3(p.slice(lo-981,hi-980));
      mesh.geometry.dispose();
      mesh.geometry=new T.TubeGeometry(curve,3*(hi-lo),loop?.74:.43,8,false);
      mesh.material.color.set(loop?0xff8e37:colors[0]).lerp(new T.Color(loop?0xffbf54:colors[1]),t);
    }
    for(const m of marks)m.ball.position.copy(p[m.n-981]);
  }
  return {scene,marks,update};
}
const left=trace(),right=trace(),moving=trace();
left.update(0);right.update(1);moving.update(0);
let mode="pair",frame=0,width,height,playing=false;
function draw(){
  const pair=mode==="pair",w=pair?Math.floor(width/2):width;
  camera.aspect=w/height;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  renderer.clear();
  const labels=[];
  for(const model of [left,right,moving]){
    const visible=(model===moving)===(mode==="morph");
    const x=pair&&model===right?w:0;
    if(visible){
      renderer.setViewport(x,0,w,height);
      renderer.setScissor(x,0,w,height);renderer.setScissorTest(true);
      renderer.render(model.scene,camera);renderer.setScissorTest(false);
    }
    for(const {ball,label,line} of model.marks){
      const p=ball.position.clone().project(camera);
      let u=x+(p.x+1)*w/2,y=(1-p.y)*height/2-6;
      line.hidden=label.hidden=!visible||Math.abs(p.x)>1||Math.abs(p.y)>1||Math.abs(p.z)>1;
      if(label.hidden)continue;
      const fromX=u,fromY=y+6;
      u=Math.min(x+w-20,Math.max(x+20,u+(p.x>0?-23:23)));
      while(labels.some(([a,b])=>Math.abs(a-u)<38&&Math.abs(b-y)<18))y-=18;
      if(y<23)y=fromY+26;
      labels.push([u,y]);
      line.style.cssText="left:"+fromX+"px;top:"+fromY+"px;width:"+Math.hypot(u-fromX,y-7-fromY)+"px;transform:rotate("+Math.atan2(y-7-fromY,u-fromX)+"rad)";
      label.style.left=u+"px";label.style.top=y+"px";
    }
  }
}
function fit(loop=false){
  controls.target.copy(loop?v(12,4,2):v());
  camera.position.copy(controls.target).add(v(.35,.23,1).normalize().multiplyScalar((loop?66:138)*Math.max(1,height*(mode==="pair"?2:1)/width)));
  controls.update();draw();
}
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches||
 (parent!==window&&document.referrer.startsWith(location.origin+"/")&&parent.document.querySelector(".motion[aria-pressed=true]"));
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
function stop(){
  cancelAnimationFrame(frame);playing=false;$("play").textContent="Play";
}
function choose(next){
  stop();
  const resize=(mode==="pair")!==(next==="pair");
  mode=next;stage.className=next;
  for(const id of ["pair","overlay","morph"])$(id).setAttribute("aria-pressed",String(mode===id));
  if(resize)fit();else draw();
}
function scrub(value){
  $("scrub").setAttribute("aria-valuetext",value===0?"1IRK, inactive":value===100?"1IR3, active":value+"% towards 1IR3");
  $("scrub").value=value;$("percent").textContent=value+"%";
  moving.update(value/100);draw();
}
for(const id of ["pair","overlay","morph"])$(id).onclick=()=>choose(id);
$("scrub").oninput=e=>{choose("morph");scrub(+e.target.value)};
$("play").onclick=()=>{
  if(playing)return stop();
  choose("morph");
  if(reduced()){scrub(+$("scrub").value===100?0:100);return}
  const initial=+$("scrub").value%100,start=performance.now();
  playing=true;$("play").textContent="Pause";
  function step(now){
    if(reduced()){stop();return}
    const t=Math.min(100,initial+Math.max(0,Math.floor((now-start)/60)));
    if(t!==+$("scrub").value)scrub(t);
    if(t>=100)stop();else frame=requestAnimationFrame(step);
  }
  frame=requestAnimationFrame(step);
};
$("reset").onclick=()=>{stop();scrub(0);fit()};
$("loop").onclick=()=>fit(true);
canvas.onkeydown=e=>{
  const d=camera.position.clone().sub(controls.target);
  if(["+","=","-"].includes(e.key))d.multiplyScalar(e.key==="-"?1.12:.89);
  else if(e.key.startsWith("Arrow"))d.applyAxisAngle(["ArrowLeft","ArrowRight"].includes(e.key)?v(0,1,0):v(1,0,0),["ArrowLeft","ArrowUp"].includes(e.key)?.14:-.14);
  else return;
  e.preventDefault();camera.position.copy(controls.target).add(d);controls.update();
};
function resize(){
  width=stage.clientWidth;height=stage.clientHeight;
  renderer.setSize(width,height,false);fit();
}
resize();new ResizeObserver(resize).observe(stage);
controls.addEventListener("change",draw);
$("info").textContent="Chain A · "+rows.length+" matched Cα positions · "+count+" outside loop fitted · RMSD "+rmsd.toFixed(2)+" Å";
document.body.dataset.ready="true";
