import {loadRig} from '../blender/load-rig.js';
import {lengths} from '../blender/motion.js';
const get=id=>document.getElementById(id), cast=get('cast'),action=get('action'),slider=get('time'),play=get('play');
const strength={value:0}, rigs=[];
if(location.pathname.includes('shoulders'))cast.value='Barry';
let yaw=0,playing=false,lastTime=0;
function draw(){
 const stack=innerWidth<=innerHeight;
 const w=canvas.clientWidth/(stack?1:2),h=canvas.clientHeight/(stack?2:1);
 renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
 const close=cast.value==='Ears';
 document.querySelector('aside div+div').textContent=close?'Slimmer ears':cast.value==='Barry'?'Softer shoulders':'Softer shoulders & ears';
 const both=cast.value==='Both',nom=cast.value==='Nom';
 const mid=nom?1.44:1.65;
 camera.aspect=w/h;
 camera.zoom=Math.min(1, camera.aspect*3.77/(both?6.34:nom?3.25:4.55),3.77/(nom?3.66:4.18));
 camera.position.set(Math.sin(yaw)*15.3,mid+1.77,Math.cos(yaw)*15.3);
 camera.lookAt(0,mid,0);camera.updateProjectionMatrix();
 for(const {model,pose,name} of rigs){
  model.visible=both||cast.value===name||(close&&name==='Nom');
  if(!model.visible)continue;
  model.position.x=both?(name==='Barry'?1:-1.56):0;
  pose(action.value,+slider.value,camera);
 }
 if(close&&rigs.length===3){
  const target=rigs.find(r=>r.asset==='NomSoft').model.getObjectByName('Head').localToWorld(new THREE.Vector3(0,.86,0));
  camera.position.set(Math.sin(yaw)*15.3,1.1,Math.cos(yaw)*15.3).add(target);
  camera.zoom=Math.min(camera.aspect*3.77/1.97,3.77/2.13);
  camera.lookAt(target);camera.updateProjectionMatrix();
 }
 renderer.setScissorTest(true);
 for(let i=0;i<2;i++){
  const x=stack?0:w*i,y=stack?h*(1-i):0;
  renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);
  for(const r of rigs)if(r.name==='Nom')r.model.visible=(both||nom||close)&&r.asset===(i?'NomSoft':'Nom');
  strength.value=close?1:i;
  renderer.render(scene,camera);
 }
 renderer.setScissorTest(false);
}
function tick(now){
 if(!playing)return;
 if(now-lastTime>=32){
  slider.value=(+slider.value+Math.min(.1,(now-lastTime)/1000))%lengths[action.value];
  lastTime=now;draw();
 }
 requestAnimationFrame(tick);
}
function run(on){
 if(on===playing)return;
 playing=on;play.textContent=on?'Pause':'Play';
 if(on){lastTime=performance.now();requestAnimationFrame(tick)}
}
play.onclick=()=>run(!playing);
slider.oninput=()=>{run(false);draw()};
cast.onchange=draw;
action.onchange=()=>{slider.max=lengths[action.value];slider.value=0;run(true)};
get('reset').onclick=()=>{yaw=0;draw()};
let start;
canvas.onpointerdown=e=>{start=e.clientX;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){yaw+=(e.clientX-start)*.01;start=e.clientX;draw()}};
window.onresize=draw;
Promise.all(['Barry','Nom','NomSoft'].map(async n=>{const r=await loadRig(n==='NomSoft'?'Nom':n,strength,n);scene.add(r.model);rigs.push(r)})).then(()=>{draw();get('status').hidden=true}).catch(e=>{get('status').textContent=e.message;console.error(e)});
