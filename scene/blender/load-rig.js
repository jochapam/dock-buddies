import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {gunzipSync} from 'fflate';
import {performer,lengths} from '../blender/motion.js';
import {soften} from '../blender/shoulders.js';
const get=id=>document.getElementById(id);
const loader=new GLTFLoader();
const bands=new THREE.DataTexture(new Uint8Array([92,135,185,228,250]),5,1,THREE.RedFormat);
bands.minFilter=bands.magFilter=THREE.LinearFilter;bands.needsUpdate=true;
export async function loadRig(name,strength,asset=name==='Nom'?'NomSoft':name){
 const bytes=gunzipSync(Uint8Array.from(atob(get(asset).textContent.trim()),c=>c.charCodeAt(0)));
 const gltf=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const model=gltf.scene,mixer=new THREE.AnimationMixer(model);
 let skeleton;
 model.traverse(m=>{
  if(!m.isSkinnedMesh)return;
  skeleton=m.skeleton;m.frustumCulled=false;
  m.material=new THREE.MeshToonMaterial({gradientMap:bands,vertexColors:true,side:THREE.DoubleSide});
 });
 soften(name,model,strength);
 const pose=performer(name,model,skeleton,mixer,mixer.clipAction(gltf.animations[0]));
 return {name,model,pose,asset};
}
