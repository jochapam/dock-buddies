import * as THREE from 'three';
import armData from './hold.json';
const cel=new THREE.DataTexture(new Uint8Array([92,135,185,228,250]),5,1,THREE.RedFormat);
cel.minFilter=cel.magFilter=THREE.LinearFilter;cel.needsUpdate=true;
const TOON_BANDS={cel};
const gloss=(color,roughness)=>new THREE.MeshStandardMaterial({color,roughness});
// Cup from the Dock Buddies scene.
export function bubbleTea(model){
  const g = new THREE.Group(), r = 0.21, h = 0.42;
  // a clear plastic cup (just a faint sheen and a bright rim), full of milk tea you can see into, with small tapioca pearls
  // sunk at the bottom and a few drifting a little higher, a domed lid and a fat straw
  const cupPts = [[0, -h / 2], [r * 0.82, -h / 2], [r * 0.86, -h / 2 + 0.015], [r, h / 2], [r * 0.95, h / 2], [r * 0.82, -h / 2 + 0.03], [0, -h / 2 + 0.03]];
  const sheen = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });
  const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts.map(([x, y]) => new THREE.Vector2(x, y)), 40), sheen); cup.renderOrder = 3; g.add(cup);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.985, r * 0.035, 8, 40), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_BANDS.cel }));
  rim.rotation.x = Math.PI / 2; rim.position.y = h / 2; g.add(rim);
  const bottom = -h / 2 + 0.03, top = h / 2 - 0.03, pr = r * 0.15;
  const pearlMat = gloss(0x120804, 0.12), pearl = new THREE.SphereGeometry(pr, 12, 10);
  const put = (x, y, z) => { const p = new THREE.Mesh(pearl, pearlMat); p.position.set(x, y, z); g.add(p); };
  for (let layer = 0; layer < 2; layer++) {   // (a heap on the bottom, two layers deep)
    const ring = r * 0.84 - pr * 1.05 - layer * 0.006, n = 8;
    for (let k = 0; k < n; k++) { const a = (k + layer * 0.5) / n * Math.PI * 2; put(Math.cos(a) * ring, bottom + pr * (1 + layer * 1.7), Math.sin(a) * ring); }
    put(0, bottom + pr * (1 + layer * 1.7), 0);
  }
  for (const [x, y, z] of [[0.35, 0.42, 0.5], [-0.45, 0.55, 0.3], [0.1, 0.7, -0.5]]) put(x * r, bottom + y * (top - bottom), z * r);   // (a few drifting up)
  // milk tea: a solid core in the middle and a see-through layer at the glass, so the pearls show in it
  const teaC = 0xcf9e6c, core = new THREE.CylinderGeometry(r * 0.52, r * 0.46, top - bottom, 24); core.translate(0, (top + bottom) / 2, 0);
  g.add(new THREE.Mesh(core, new THREE.MeshToonMaterial({ color: teaC, gradientMap: TOON_BANDS.cel })));
  const teaGeo = new THREE.CylinderGeometry(r * 0.94, r * 0.83, top - bottom, 32); teaGeo.translate(0, (top + bottom) / 2, 0);
  const tea = new THREE.Mesh(teaGeo, new THREE.MeshToonMaterial({ color: teaC, gradientMap: TOON_BANDS.cel, transparent: true, opacity: 0.5, depthWrite: false }));
  tea.renderOrder = 2; g.add(tea);
  const surf = new THREE.Mesh(new THREE.CircleGeometry(r * 0.94, 32), new THREE.MeshToonMaterial({ color: 0xdcb487, gradientMap: TOON_BANDS.cel }));
  surf.rotation.x = -Math.PI / 2; surf.position.y = top; g.add(surf);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 10, 0, Math.PI * 2, 0, 0.6), sheen); lid.position.y = h / 2 - r * 0.82; lid.renderOrder = 3; g.add(lid);
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.17, r * 0.17, h * 1.25, 14), new THREE.MeshToonMaterial({ color: 0xe8607a, gradientMap: TOON_BANDS.cel }));
  straw.position.set(r * 0.05, h * 0.48, -r * 0.3); straw.rotation.set(-0.3, 0, -0.08); g.add(straw);   // (leaning back towards his snout)
  const arms=armData.map(({p,c,i},n)=>{
    const pivot=new THREE.Group(),geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    geo.setIndex(i);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,new THREE.MeshToonMaterial({gradientMap:cel,vertexColors:true}));
    mesh.position.set(n?-.44:.44,-.86,-.02);
    pivot.add(mesh);model.add(pivot);return pivot;
  });
  model.add(g);
  const idle=[1,2].map(n=>model.getObjectByName('Puedco_arm'+n));
  return {
    show(on){g.visible=on;arms.forEach(m=>m.visible=on);idle.forEach(m=>m.visible=!on)},
    pose(lift,pull,t){
      const angle=.122-.259*lift-.009*pull;
      arms.forEach((arm,n)=>{
        arm.position.set(n?.44:-.44,.86,.02);
        arm.rotation.x=angle
      });
      const offset=new THREE.Vector3(0,-.195,.564).applyAxisAngle(new THREE.Vector3(1,0,0),angle);
      g.position.set(0,.86,.02).add(offset);
      g.rotation.x=-.025*lift;
      straw.rotation.x=-.30+.19*lift;
      straw.rotation.z=-.025-.014*pull;
      straw.position.x=.004;
      // Tiny delayed drift inside the cup.
      for(let i=0;i<3;i++){
        const pearlBall=g.children[20+i];
        pearlBall.position.y=bottom+[.42,.55,.7][i]*(top-bottom)+.009*lift*Math.sin(t*6+i)+.013*pull;
      }
    }
  }
}
