import * as T from "./anatomy/three.module.js";
import {OrbitControls} from "./anatomy/OrbitControls.js";
const $=id=>document.getElementById(id),scene=new T.Scene(),stage=$("stage"),id=new URLSearchParams(location.search).get("scene");
const target=["fibre","hepatocyte","adipocyte"].includes(id),cell=id==="beta"||target,body=id==="body",v=(...a)=>new T.Vector3(...a);
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});
renderer.setPixelRatio(Math.min(devicePixelRatio,navigator.hardwareConcurrency<=4?1.1:1.7));
renderer.localClippingEnabled=true;
const canvas=renderer.domElement;
canvas.tabIndex=0;canvas.setAttribute("aria-label","Drag or use arrow keys to rotate. Structure buttons below select parts.");
stage.prepend(canvas);
const camera=new T.PerspectiveCamera(34,1,cell?.04:1,5000),controls=new OrbitControls(camera,canvas);
controls.enablePan=false;controls.minDistance=cell?3:30;controls.maxDistance=body?2600:cell?54:850;
scene.add(new T.HemisphereLight(0xf9feff,0x6a5570,1.38));
for(const [x,y,z,c,p] of [[-3,5,5,0xfff3df,2.3],[4,1,2,0x9edfff,1.15],[2,2,-3,0x8bffff,2.7]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);
}
const ray=new T.Raycaster(),pointer=new T.Vector2(),items=new Map(),hits=[];
const mat=(color,opts={})=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0,roughness:.56,...opts});
let seed=7742;
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function add(key,obj,pick=true){
 scene.add(obj);obj.userData.key=key;
 if(pick)hits.push(obj);
 items.get(key)?.objects.push(obj);return obj;
}
// Loading and OrbitControls can request several paints in the same frame.
let pending=0,starting=true;
function draw(){
 if(starting||pending)return;
 pending=requestAnimationFrame(()=>{pending=0;renderer.render(scene,camera)});
}
let frame=0,active="",hover="",ready=false;
const home=body?[v(0,37,0),v(.08,.01,1),660]:target?[v(0,.35,0),id==="fibre"?v(.44,.23,1):v(.07,.07,1),12.7]:cell?[v(),v(.1,.16,1),11.7]:[v(9,-10,3),v(.04,.19,1),175];
function reduced(){
  return matchMedia("(prefers-reduced-motion: reduce)").matches||((parent===window||document.referrer.startsWith(location.origin+'/'))&&!!parent.document.querySelector(".motion[aria-pressed=true]"));
}
function fly(target,direction,span,instant=false){
 cancelAnimationFrame(frame);
 const dest=direction.clone().normalize().multiplyScalar(span*1.64/Math.min(1,camera.aspect)).add(target);
 const pos=camera.position.clone(),from=controls.target.clone(),start=performance.now();
 const still=instant||reduced();
 function tick(t){
   const u=still?1:Math.min(1,(t-start)/620),a=u*u*(3-2*u);
   controls.target.lerpVectors(from,target,a);camera.position.lerpVectors(pos,dest,a);controls.update();draw();
   if(u<1)frame=requestAnimationFrame(tick);
 }
 tick(start);
}
function paint(){
 for(const [key,item] of items){
  item.btn.setAttribute("aria-pressed",String(key===active));
  for(const o of item.objects)if(o.material.emissive)o.material.emissiveIntensity=key===hover?.45:key===active?.24:o.userData.glow||0;
 }
 draw();
}
function describe(title,text){
 const heading=document.createElement("strong");heading.textContent=title;
 $("info").replaceChildren(heading,document.createTextNode(text));
}
function focus(key,instant=false){
 const item=items.get(key);if(!item||!ready)return;
 if(item.input&&!item.input.checked)item.input.click();
 active=key;describe(item.name,item.note);item.action?.();
 fly(item.target,item.direction||home[1],item.span,instant);paint();
}
function register(key,name,color,note,target,span,toggle=false){
 const btn=document.createElement("button"),box=document.createElement("div");
 btn.style.setProperty("--chip",color);btn.textContent=name;btn.onclick=()=>focus(key);
 const item={btn,name,note,target,span,objects:[]};
 if(toggle){
  const input=document.createElement("input");input.type="checkbox";input.checked=true;
  input.setAttribute("aria-label","Show "+name);item.input=input;box.append(input);
  input.onchange=()=>{item.objects.forEach(o=>o.visible=input.checked);if(!input.checked&&active===key)active="";paint()};
 }
 box.append(btn);$("layers").append(box);items.set(key,item);return item;
}
function tool(title,value,fn){
 const label=document.createElement("label"),input=document.createElement("input");
 input.type=value===true?"checkbox":"range";input.checked=true;input.value=value;
 input.setAttribute("aria-label",title);input.oninput=()=>{fn(value===true?input.checked:+input.value);draw()};
 label.append(title,input);$("tools").append(label);return input;
}
let lastW=0,lastH=0;
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h||(lastW===w&&lastH===h))return;
 lastW=w;lastH=h;
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 if(!active)fly(...home,true);else draw();
}
const observer=new ResizeObserver(resize);observer.observe(stage);
controls.addEventListener("change",()=>{
   canvas.dataset.camera=camera.position.toArray().map(x=>x.toFixed(3)).join(",");
   draw();
});
controls.addEventListener("start",()=>cancelAnimationFrame(frame));
function zoom(f){
 cancelAnimationFrame(frame);camera.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update();draw();
}
$("out").onclick=()=>zoom(1.25);$("in").onclick=()=>zoom(.8);
$("wide").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$("hint").textContent="Full screen unavailable in this browser."}};
canvas.onkeydown=e=>{
 if(!e.key.startsWith("Arrow"))return;
 e.preventDefault();cancelAnimationFrame(frame);
 const p=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
 p.theta+=e.key==="ArrowLeft"?-.16:e.key==="ArrowRight"?.16:0;
 p.phi+=e.key==="ArrowUp"?-.16:e.key==="ArrowDown"?.16:0;p.makeSafe();
 camera.position.setFromSpherical(p).add(controls.target);controls.update();draw();
};
function hit(e){
 const r=canvas.getBoundingClientRect();
 pointer.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
 ray.setFromCamera(pointer,camera);
 const h=ray.intersectObjects(hits.filter(o=>o.visible),false).find(h=>!h.object.material.clippingPlanes?.some(p=>p.distanceToPoint(h.point)<0));
 return h?.object.userData.region?.(h.point)||h?.object.userData.key||"";
}
let down;
canvas.addEventListener("pointerdown",e=>{down=[e.clientX,e.clientY]});
canvas.addEventListener("pointerup",e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)focus(hit(e));down=null});
canvas.onpointermove=e=>{
 if(!ready||e.buttons||e.pointerType==="touch")return;
 const k=hit(e),tip=$("tip");tip.hidden=!items.has(k);
 if(!tip.hidden){tip.textContent=items.get(k).name;tip.style.left=Math.max(4,Math.min(stage.clientWidth-tip.offsetWidth-5,e.offsetX+12))+"px";tip.style.top=Math.max(3,e.offsetY-38)+"px"}
 if(hover!==k){hover=k;items.get("pancreas")?.hover?.(k);paint()}
};
canvas.onpointerleave=()=>{hover="";$("tip").hidden=true;paint()};
canvas.addEventListener("webglcontextlost",()=>{document.body.dataset.ready="failed";$("loading").hidden=false;$("loading").textContent="Graphics context lost. Use the description outside the viewer."});
window.addEventListener("pagehide",e=>{
 if(e.persisted)return;
 cancelAnimationFrame(frame);cancelAnimationFrame(pending);observer.disconnect();controls.dispose();
 scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});
 renderer.dispose();renderer.forceContextLoss();
});
$("kind").textContent=target?({fibre:"Muscle fibre",hepatocyte:"Hepatocyte",adipocyte:"White adipocyte"})[id]+" · model":cell?"β cell · schematic":body?"Human torso · atlas":"Pancreas · atlas";
const model=await (target?import("./target.js"):cell?import("./cell.js"):import("./organs.js"));
const reset=await model.build({id,T,v,mat,register,add,tool,draw,rnd,body,items,scene,reduced,describe});
function restore(){
 active="";hover="";reset();
 describe(...(target?["Cell cutaway","Choose a structure to focus. Use the response controls above to see the effects of insulin."]:cell?["Inside a beta cell","Teaching model. Select an organelle to focus. Checkboxes control visibility. Shapes, counts and sizes are illustrative."]:body?["Human torso","Front view · the person’s right is on your left. Select a tissue to zoom. The gold fat patch is illustrative."]:["Pancreas and ducts","Move Cutaway to expose the duct tree. Region boundaries are approximate. Gold islet markers are enlarged examples."]));
 fly(...home,true);paint();
}
$("reset").onclick=restore;resize();restore();ready=true;
const requested=new URLSearchParams(location.search).get("focus");
if(body&&items.has(requested))focus(requested,true);
starting=false;
renderer.render(scene,camera);
$("loading").hidden=true;document.body.dataset.ready="true";
if(target)$("hint").textContent=id==="adipocyte"?"Blue · glucose    /    Coral · lipid release":"Blue · glucose    /    Gold · glycogen";
if(target&&window.parent!==window)parent.postMessage("bioverse-ready",location.origin);
