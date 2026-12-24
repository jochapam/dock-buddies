import {performer,lengths} from './motion.js';
import * as T from 'three';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {gunzipSync} from 'fflate';
const el=id=>document.getElementById(id), scene=new T.Scene(), camera=new T.PerspectiveCamera(23,1,.01,80);
const renderer=new T.WebGLRenderer({canvas:el('view'),alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const orbit=new OrbitControls(camera,renderer.domElement);
orbit.enablePan=false;
scene.add(new T.HemisphereLight(0xfff7f3,0xc6b7dc,1.66));
for(const [x,y,z,p] of [[-4,6,5,2.15],[3,1,4,.66],[1,3,-3,2.2]]){
 const light=new T.DirectionalLight(0xfff1df,p);light.position.set(x,y,z);scene.add(light)
}
const bands=new T.DataTexture(new Uint8Array([92,135,185,228,250]),5,1,T.RedFormat);bands.minFilter=bands.magFilter=T.LinearFilter;bands.needsUpdate=true;
const loader=new GLTFLoader(), loaded=new Map();
async function load(name){
 if(loaded.has(name))return loaded.get(name)
 const bytes=gunzipSync(Uint8Array.from(atob(el(name).textContent.trim()),c=>c.charCodeAt(0)));
 const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const model=gltf.scene, mixer=new T.AnimationMixer(model);
 let skeleton;
 model.traverse(m=>{
  if(!m.isSkinnedMesh)return;
  m.frustumCulled=false;
  m.material=new T.MeshToonMaterial({gradientMap:bands,vertexColors:true,side:T.DoubleSide});
  if(!skeleton)skeleton=m.skeleton
 });
 const bones=new T.SkeletonHelper(model);
 bones.material.depthTest=false;bones.renderOrder=5;
 const stretch=gltf.animations.length?mixer.clipAction(gltf.animations[0]):null;
 const item={model,mixer,bones,skeleton,pose:performer(name,model,skeleton,mixer,stretch)};loaded.set(name,item);return item
}
let active=[],playing=false,time=0,serial=0;
const sets={'Barry & Nom':[['Nom',-1.6],['Barry',1.2]],Guests:[['Puedco',-1.15],['Oompha',1.15]],Seasonal:[['mary',-1.38],['joseph',-.46],['angel',.46],['baby',1.38]]};
let toy;
function draw(){
 if(toy)toy.visible=false;
 for(const {pose,bones} of active){
   const placement=pose(el('motion').value,time,camera);
   if(placement&&toy){
    toy.visible=true;toy.position.set(placement.x,placement.y,placement.z);
    toy.rotation.z=placement.tilt;
   }
   bones.visible=el('bones').checked;
 }
 el('time').value=time;
 renderer.render(scene,camera);
}
function resize(){
 const c=renderer.domElement;
 renderer.setSize(c.clientWidth,c.clientHeight,false);camera.aspect=c.clientWidth/c.clientHeight;
 camera.updateProjectionMatrix();draw()
}
async function show(){
 const ticket=++serial,key=el('cast').value,set=sets[key]||[[key,0]];
 const items=await Promise.all(set.map(([n])=>load(n)));
 if(set.some(([n])=>n==='Nom')&&!toy){
  const greg=await load('Greg');
  greg.pose('Plush sway',0);
  toy=clone(greg.model);toy.scale.setScalar(.56);toy.visible=false;scene.add(toy)
 }
 if(ticket!==serial)return;
 for(const {model,bones} of active)scene.remove(model,bones);
 active=items;el('flip').hidden=key!=='Greg';
 const menu=el('motion'), prev=menu.value;
 const list=['Guests','Puedco'].includes(key)?['Bubble tea','Hello','Dozing off','Stretch']:key==='Greg'?['Plush sway']:['Barry & Nom','Barry','Nom'].includes(key)?['Coffee break','Idle','Hello','Dozing off','Stretch']:['Hello','Dozing off','Stretch'];
 if(['Barry & Nom','Barry','Nom','Guests','Puedco','Oompha'].includes(key))list.push('Stand up');
 if(set.some(([n])=>n==='Nom'))list.push('Pick up Greg');
 menu.replaceChildren(...list.map(n=>new Option(n,n)));
 const requested={'#idle':'Idle','#nomhello':'Hello','#sip':'Coffee break','#doze':'Dozing off','#greg':'Pick up Greg','#stand':'Stand up','#hello':'Hello'}[location.hash];
 if(ticket===1&&list.includes(requested))menu.value=requested;
 else if(list.includes(prev))menu.value=prev;
 el('time').max=lengths[menu.value];
 active.forEach(({model,bones},i)=>{model.position.x=set[i][1];scene.add(model,bones)});
 const [width,height,mid]=({'Barry & Nom':[6.15,4.1,1.7],Barry:[4.45,4.1,1.7],Nom:[2.87,3.31,1.36],Guests:[4.6,2.83,1.02],Puedco:[2.1,2.61,1.05],Oompha:[2.1,2.43,.97],Greg:[2.28,1.4,.25],Seasonal:[3.85,1.16,.4]})[key]||[1,1,.4];
 orbit.target.set(0,mid,0);camera.position.set(0,mid+.15,Math.max(width/camera.aspect,height)*2.65);
 orbit.update();draw()
}
let last=0,request;
function tick(now){
 if(!playing)return;
 time=(time+Math.min(.12,(now-last)*.001))%lengths[el('motion').value];last=now;draw();request=requestAnimationFrame(tick)
}
function run(play){
 cancelAnimationFrame(request);playing=play;el('play').textContent=play?'Pause':'Play';
 if(play){last=performance.now();request=requestAnimationFrame(tick)}
}
el('play').onclick=()=>run(!playing);
el('time').oninput=e=>{run(false);time=+e.target.value;draw()};
el('cast').onchange=async()=>{run(false);time=0;await show();run(true)};
el('motion').onchange=()=>{time=0;el('time').max=lengths[el('motion').value];run(true)};
el('bones').onchange=draw;orbit.addEventListener('change',draw);
if(['#idle','#nomhello','#sip','#doze'].includes(location.hash))el("cast").value="Nom";
window.onresize=()=>{resize();show()};resize();show().then(()=>run(!matchMedia('(prefers-reduced-motion: reduce)').matches));

el('flip').onclick=()=>{
 camera.position.x=-camera.position.x;camera.position.z=-camera.position.z;
 orbit.update();draw()
}
