const fs=require('fs'),assert=require('assert'),es=require('esbuild');
const {performer,lengths,loader,V,Q,M}=new Function('module',es.buildSync({stdin:{contents:`
export {performer,lengths} from './motion.js';
export {GLTFLoader as loader} from 'three/examples/jsm/loaders/GLTFLoader.js';
export {Vector3 as V, Quaternion as Q, AnimationMixer as M} from 'three';
`,resolveDir:__dirname},bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text+';return module.exports')({});
(async()=>{
for(const name of ['Barry','Nom','Puedco','Oompha','Greg']){
 const {scene,animations}=await new loader().parseAsync(fs.readFileSync(__dirname+'/'+(name==='Nom'?'NomSoft':name)+'.glb').buffer,'');
 let skeleton;const feet=[];
 scene.traverse(m=>{if(m.isSkinnedMesh){skeleton=m.skeleton;if(m.name.endsWith('_Body')||m.name.includes('Foot')||(['Puedco','Oompha'].includes(name)&&m.name.includes('detail0')))feet.push(m)}});
 const mixer=new M(scene),pose=performer(name,scene,skeleton,mixer,animations.length?mixer.clipAction(animations[0]):null);
 const main=name==='Barry'||name==='Nom';
 const list=name==='Greg'?['Plush sway']:['Hello','Stretch','Stand up','Dozing off',...(main?['Coffee break','Idle']:['Bubble tea']),...(main?['Pick up Greg']:[])];
 for(const motion of list){
  const duration=lengths[motion];
  let start,prev,peak=0,error=0,lo=1,hi=-1;
  const count=Math.ceil(duration*30);
  for(let i=0;i<=count;i++){
   const placement=pose(motion,duration*i/count);
   scene.updateMatrixWorld(true);
   const v=skeleton.bones.flatMap(b=>b.matrixWorld.elements);
   scene.traverse(m=>{
    if(m.morphTargetInfluences)v.push(...m.morphTargetInfluences);
   });
   if(name==='Nom'){
    for(const part of [4,5,6]){
     const m=scene.getObjectByName('Nom_mouth'+part);
     const weights=['Yawn','Sleep smile','Hello E','Hello O','Sip','Curious'].map(k=>m.morphTargetInfluences[m.morphTargetDictionary[k]]);
     assert(weights.every(n=>Number.isFinite(n)&&n>=0));
     assert(weights.reduce((a,b)=>a+b,0)<1.00001);
     if(i===0||i===count)assert(weights.every(n=>n===0));
     if(motion==='Dozing off'&&i===50)assert.equal(weights[0],1);
     if(motion==='Dozing off'&&i===120)assert.equal(weights[1],1);
     if(motion==='Hello'&&i===29)assert.equal(weights[2],1);
     if(motion==='Hello'&&i===46)assert.equal(weights[3],1);
     if(motion==='Coffee break'&&i===80)assert.equal(weights[4],1);
     if(motion==='Idle'&&i===100)assert.equal(weights[5],1);
     if(motion==='Idle'&&i===175)assert.equal(weights[1],1);
    }
   }
   if(motion==='Pick up Greg')assert.equal(!!placement,name==='Nom');
   if(placement)v.push(...Object.values(placement));
   assert(v.every(Number.isFinite));
   if(!i)start=v;
   if(prev)peak=Math.max(peak,...v.map((p,j)=>Math.abs(p-prev[j])));
   if(i===count)error=Math.max(...v.map((p,j)=>Math.abs(p-start[j])));
   prev=v;
   if(motion==='Stand up'&&i===90){
    for(const m of feet){
     let flat=0;
     for(let j=0;j<m.geometry.attributes.position.count;j++){
      if(Math.abs(m.localToWorld(m.getVertexPosition(j,new V())).y)<.001)flat++;
     }
     assert(flat>20,name+' sole contacts '+flat);
    }
   }
   if((motion==='Stand up'||placement)&&i%6===0){
    let low=10;
    for(const m of feet)for(let j=0;j<m.geometry.attributes.position.count;j+=5)low=Math.min(low,m.localToWorld(m.getVertexPosition(j,new V())).y);
    lo=Math.min(lo,low);hi=Math.max(hi,low)
   }
  }
  assert(error<1e-4,name+' '+motion+' loop error '+error);
  console.log(name,motion,'loop',error.toFixed(4),'step',peak.toFixed(3),lo===1?'':'sole '+lo.toFixed(3)+'..'+hi.toFixed(3))
 }
}
})()
