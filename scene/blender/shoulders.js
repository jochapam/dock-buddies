import * as T from 'three';
// A continuous light response across the arm roots. Work in posed mesh
// space so the moving forearm and paw retain their own contour.
export function soften(name,model,amount){
 const bear=name==='Barry';
 const radius=bear?[1.18,.93]:[.695,.345];
 model.traverse(mesh=>{
  if(!mesh.isSkinnedMesh)return;
  const arm=/_Arm[LR]$/.test(mesh.name);
  if(!arm&&!mesh.name.endsWith('_Body'))return;
  const g=mesh.geometry;
  const p=g.attributes.position;
  const weights=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){
   // Distance along the original sleeve keeps the cup grip independent.
   const t=Math.floor((i-1)/24);
   weights[i]=arm?1-T.MathUtils.smoothstep(t,10,24):1;
  }
  g.setAttribute('socket',new T.BufferAttribute(weights,1));
  mesh.material.customProgramCacheKey=()=>name+arm;
  mesh.material.onBeforeCompile=shader=>{
   shader.uniforms.softness=amount;
   shader.vertexShader='attribute float socket; uniform float softness;\n'+shader.vertexShader.replace('#include <skinning_vertex>',`
    #include <skinning_vertex>
    vec3 local=transformed;
    vec2 radii=vec2(${radius[0]},${radius[1]});
    float altitude=(local.y-${bear?'1.32':'.75'})/radii.x;
    float r=length(local.xz/radii)+altitude*.12;
    vec3 torso=normalize(vec3(local.x/radii.x,.14+altitude*.3,local.z*radii.x/(radii.y*radii.y)));
    float shoulder=softness*socket*(1.-smoothstep(.22,.57,abs(altitude)));
    float side=smoothstep(.45,.84,abs(local.x)/radii.x);
    float fade=1.-smoothstep(1.,1.32,r);
    vec3 outwards=normalize(vec3(sign(local.x),.36,.22));
    ${arm?`
      float cap=shoulder*fade;
      transformed+=radii.x*cap*.063*objectNormal;
      vNormal=normalize(mix(vNormal,normalize(normalMatrix*torso),cap*.94));
    `:`
      float bulge=shoulder*side*exp(-9.*altitude*altitude);
      transformed+=radii.x*.064*bulge*outwards;
      vNormal=normalize(mix(vNormal,normalize(normalMatrix*torso),bulge*.7));
    `}
   `);
  };
 });
}
