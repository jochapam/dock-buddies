import * as T from 'three';

// Drive clothing from the same scene clock as the rigs. Small substeps keep
// the springs stable on slower displays. Scrubs start from the target pose.
export function follower(rate) {
  const target = new T.Vector2(), pos = new T.Vector2(), speed = new T.Vector2();
  const lag = new T.Vector2();
  let last;
  return (t, body, yaw, rise) => {
    target.set(body.rotation.z + .38*yaw, body.rotation.x + .87*rise);
    const dt = t-last;
    last = t;
    if (!(dt>=0 && dt<.32)) {
      pos.copy(target);
      speed.set(0,0);
    } else {
      const steps = Math.ceil(dt*100);
      for (let i=0;i<steps;i++) {
        const h = dt/steps;
        speed.addScaledVector(lag.subVectors(target,pos),rate*rate*h).multiplyScalar(Math.exp(-rate*h));
        pos.addScaledVector(speed,h);
      }
    }
    return lag.subVectors(pos,target).clampLength(0,.36);
  };
}

// Bend progressively above the stitched edge. Use the same displacement
// for the bobble as for the hat tip, so the two never separate.
export function bendCrown(geometry, height, bobble) {
  const p = geometry.attributes.position, rest = p.array.slice();
  return (side, forward, dip) => {
    for (let i=0; i<p.count; i++) {
      const y = rest[3*i+1], k = Math.min(1,y/height)**2;
      p.setXYZ(i,rest[3*i]+side*k,y-dip*k,rest[3*i+2]+forward*k);
    }
    p.needsUpdate = true;
    geometry.computeVertexNormals();
    if (bobble) bobble.position.set(side,height-dip,forward);
  };
}

// Pin the wrap at the neck. Longer sections lag further behind a turn.
// A floor constraint keeps the last stripes and tassels above the ground.
export function looseScarf(group) {
  const geometry = group.children[0].geometry, p = geometry.attributes.position;
  const rest = p.array.slice(), fringe = group.children.slice(1).map(m=>m.position.clone());
  const offset = new T.Vector3();
  return lag => {
    if (!group.visible) return;
    group.updateWorldMatrix(true,false);
    const e = group.matrixWorld.elements;
    for (let i=0; i<p.count; i++) {
      const k = Math.floor(i/2)/(p.count/2-1);
      const x = rest[3*i]+lag.x*k*.94;
      const z = rest[3*i+2] - lag.y*k*.47;
      const floor = (.025-e[13]-e[1]*x-e[9]*z)/Math.max(.4,e[5]);
      // Unfold the lower bend as the neck rises away from the floor.
      const unfold = T.MathUtils.smoothstep(k,.41,.84);
      const drop = Math.min(0,floor-.02)*unfold;
      const y = Math.max(floor,rest[3*i+1]+drop+Math.abs(lag.x)*k*k*.23);
      p.setXYZ(i,x,y,z);
      if (i===p.count-1) offset.set(x-rest[3*i],y-rest[3*i+1],z-rest[3*i+2]);
    }
    fringe.forEach((v,i)=>group.children[i+1].position.copy(v).add(offset));
    p.needsUpdate = true;
    geometry.computeVertexNormals();
  };
}
