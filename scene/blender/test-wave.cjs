const fs=require('fs'),assert=require('assert'),es=require('esbuild');
const {performer,loader,V,Q,M}=new Function('module',es.buildSync({stdin:{contents:`
export {performer} from './motion.js';
export {GLTFLoader as loader} from 'three/examples/jsm/loaders/GLTFLoader.js';
export {Vector3 as V, Quaternion as Q, AnimationMixer as M} from 'three';
`,resolveDir:__dirname},bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text+';return module.exports')({});
(async()=>{
for(const name of ['Barry','Nom','Puedco','Oompha']){
 const {scene,animations}=await new loader().parseAsync(fs.readFileSync(__dirname+'/'+(name==='Nom'?'NomSoft':name)+'.glb').buffer,'');
 const side=['Barry','Puedco'].includes(name)?'L':'R';
 let skeleton;
 scene.traverse(m=>{if(m.isSkinnedMesh)skeleton=m.skeleton});
 const mixer=new M(scene),pose=performer(name,scene,skeleton,mixer,mixer.clipAction(animations[0]));
 const hand=scene.getObjectByName('Paw'+side);
 const joint=scene.getObjectByName('Forearm'+side);
 const previous=joint.quaternion.clone();
 let maxStep=0;
 const bind=hand.matrix.clone();
 for(let i=0;i<=138;i++){
  pose('Hello',i/30);scene.updateMatrixWorld(true);
  maxStep=Math.max(maxStep,previous.normalize().angleTo(joint.quaternion.clone().normalize()));previous.copy(joint.quaternion);
  assert(hand.matrix.elements.every((v,j)=>Math.abs(v-bind.elements[j])<1e-6),name+' wrist moved');
 }
 console.log(name,'peak elbow step in degrees', (maxStep*180/Math.PI).toFixed(2));
 const range=[[],[],[]];
 for(let i=0;i<45;i++){
  pose('Hello',1.6+i/45);scene.updateMatrixWorld(true);
  const [elbow,wrist,paw]=['Forearm','Paw','Paw'].map(k=>scene.getObjectByName(k+side));
  range[0].push(elbow.getWorldPosition(new V()).x);
  range[1].push(wrist.getWorldPosition(new V()).x);
  range[2].push(paw.localToWorld(new V(0,name==='Barry'?.28:name==='Nom'?.12:.045,0)).x)
 }
 const travel=range.map(p=>Math.max(...p)-Math.min(...p));
 console.log(name,travel.map(x=>x.toFixed(4)));assert(travel[2]>3*travel[0]);
}
})()
