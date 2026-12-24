import {loadRig} from '../blender/load-rig.js';
import {lengths} from '../blender/motion.js';
// Isolated diagnostics only. No change to the normal app director.
let sampleFrame=null;
const selected=params.get('rig');
const clip=['Idle','Hello','Stand up','Coffee break','Stretch','Dozing off'].includes(selected)?selected:'Hello';
{
 const soft={value:1};
 Promise.all([loadRig('Barry',soft),loadRig('Nom',soft)]).then(pair=>{
  const stage=new THREE.Scene();
  for(const light of scene.children.filter(m=>m.isLight)){
   const copy=light.clone();copy.castShadow=false;stage.add(copy);
  }
  pair.forEach(({model},i)=>{
   const anchor=new THREE.Group();
   anchor.position.set(i?-1.99:.30,0,i?.75:0);
   anchor.scale.setScalar(i?.85:1);anchor.add(model);stage.add(anchor);

  });
  sampleFrame=t=>{
   roomAbove(Math.max(.58,6.18/camera.aspect-3.77));
   for(const r of pair)r.pose(clip,t%lengths[clip],camera);
   renderer.render(stage,camera);
  };
  document.documentElement.dataset.rig=clip;
  window.renderAt=sampleFrame;
  sampleFrame(0);
  let last=0;
  function step(now){
   if(now-last>=1000/30){sampleFrame(now/1000);last=now}
   requestAnimationFrame(step);
  }
  if(!params.has('preview'))requestAnimationFrame(step);
 }).catch(err=>console.error('Rig load failed',err));
}
