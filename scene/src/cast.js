import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { gunzipSync } from 'fflate';
import { soften } from '../blender/shoulders.js';
import barry from '../blender/Barry.glb';
import nom from '../blender/NomSoft.glb';
import greg from '../blender/Greg.glb';
import puedco from '../blender/Puedco.glb';
import oompha from '../blender/Oompha.glb';

const smooth = (x, a = 0, b = 1) => T.MathUtils.smoothstep(x, a, b);
const gate = (x, a, b, c, d) => smooth(x, a, b) * (1 - smooth(x, c, d));
const sides = [['R', -1], ['L', 1]];
const zAxis = new T.Vector3(0, 0, 1);

// A model is gzipped GLB: embedded as base64 (Mac app), or a function that
// fetches its slice of models.bin (web app; see rig-assets.mjs).
async function unpack(data) {
  let bytes;
  if (typeof data === 'function') bytes = await data();
  else {
    const raw = atob(data); bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  }
  return gunzipSync(bytes).buffer;
}

async function character(name, data, bands) {
  const { scene: model } = await new GLTFLoader().parseAsync(await unpack(data), '');
  const big = name === 'Barry', toy = name === 'Greg';
  const joints = {}, morphs = new Map(), redundant = [];
  model.updateMatrixWorld(true);
  model.traverse(m => {
    if (m.isBone) {
      const parent = m.parent.getWorldQuaternion(new T.Quaternion()).normalize();
      joints[m.name] = { bone: m, parent, inverse: parent.clone().invert(), rest: m.quaternion.clone(), origin: m.position.clone() };
    }
    if (!m.isSkinnedMesh) return;
    // Preserve the director's gaze, blink, talking muzzle and facial accessories.
    if (/_eye/.test(m.name) || (big && /_(detail|mouth)/.test(m.name))) {
      redundant.push(m);
      return;
    }
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.material = new T.MeshToonMaterial({ gradientMap: bands, vertexColors: true, side: T.DoubleSide });
    if (!toy && !m.name.includes('_mouth')) {
      m.material.userData.plush = true;
      m.material.defines = { ...m.material.defines,
        RIG_EAR: m.name.includes('_Ear') ? '1.0' : '0.0',
        RIG_LEG: /_(Foot|Leg|Pad)/.test(m.name) ? '1.0' : '0.0' };
      if (m.name.includes('_Arm')) {
        const p = m.geometry.attributes.position;
        const rest = new T.BufferAttribute(new Float32Array(4 * p.count), 4);
        for (let i = 0; i < p.count; i++) rest.setXYZW(i, p.getX(i), p.getY(i), p.getZ(i), 0);
        m.geometry.setAttribute('uniRest', rest);
      }
    }
    if (/^Nom_mouth[56]$/.test(m.name)) {
      // Keep the little incisors just below the arc of the closed lip. Change
      // only this relative morph, leaving the sip, vowels and yawn intact.
      const index = m.morphTargetDictionary['Sleep smile'];
      const targets = m.geometry.morphAttributes.position;
      const delta = targets[index].clone();
      for (let i = 0; i < delta.count; i++) {
        const x = m.geometry.attributes.position.getX(i);
        delta.setXYZ(i, Math.sign(x)*.002, -.08, .005);
      }
      targets[index] = delta;
    }
    for (const [key, i] of Object.entries(m.morphTargetDictionary || {})) {
      if (!morphs.has(key)) morphs.set(key, []);
      morphs.get(key).push(value => { m.morphTargetInfluences[i] = value; });
    }
  });
  for (const m of redundant) m.removeFromParent();
  if (!toy) soften(name, model, { value: 1 });
  function shape(key, value) {
    for (const set of morphs.get(key) || []) set(value);
  }
  // Convert model-space rotations into the Blender bone's rest frame.
  const q = new T.Quaternion(), euler = new T.Euler(), delta = new T.Vector3();
  function turn(key, x, y = 0, z = 0) {
    const j = joints[key];
    q.setFromEuler(euler.set(x, y, z, 'ZYX'));
    j.bone.quaternion.copy(j.inverse).multiply(q).multiply(j.parent).multiply(j.rest);
    j.bone.position.copy(j.origin);
    return j;
  }
  if (toy) return { model, sway: amount => turn('Curl', 0, 0, amount) };

  // Use the same shoulder/elbow targets as the Hello study, solved once
  // before parenting. The moving camera and torso must not steer the wrist.
  const side = big ? 'L' : 'R', sign = big ? 1 : -1;
  function aim(key, x, y, z, tx, ty, tz) {
    const j = joints[key + side], parent = j.bone.parent.getWorldQuaternion(new T.Quaternion()).normalize();
    const from = new T.Vector3(sign*x, y, z).normalize().applyQuaternion(parent.clone().multiply(j.inverse));
    const rotation = new T.Quaternion().setFromUnitVectors(from, new T.Vector3(sign*tx, ty, tz).normalize());
    j.bone.quaternion.premultiply(parent.clone().invert().multiply(rotation).multiply(parent));
    return { target: j.bone.quaternion.clone(), parent };
  }
  // Cache each paw centre in its forearm's rest frame. The director can
  // aim it at a moving head, toy or sleeve after the normal pose is set.
  const centres = {};
  for (const [side,s] of sides) {
    const point = big ? new T.Vector3(s*.493,.99,1.123) : new T.Vector3(s*.29,.449,.46);
    centres[side] = joints['Forearm'+side].bone.worldToLocal(model.localToWorld(point));
  }
  function paw(side) {
    return joints['Forearm'+side].bone.localToWorld(centres[side].clone());
  }
  function touch(side, world, amount, curl=0) {
    if (!amount) return;
    if (curl) turn('Forearm'+side,-curl*amount);
    const arm = joints['Arm'+side].bone;
    const from = arm.parent.worldToLocal(paw(side)).sub(arm.position);
    const to = arm.parent.worldToLocal(world.clone()).sub(arm.position);
    const shift = Math.min(big ? .23 : .115, Math.max(0,to.length()-from.length()));
    arm.position.addScaledVector(to.clone().normalize(),amount*shift);
    const swing = new T.Quaternion().setFromUnitVectors(from.normalize(),to.normalize());
    arm.quaternion.premultiply(new T.Quaternion().slerp(swing,amount));
  }
  function feet(wiggle, shift) {
    for (const [side,s] of sides) {
      const foot = turn('Foot'+side, -.2*Math.max(0,s*wiggle), .08*s*shift,.075*wiggle);
      foot.bone.position.y += .025*Math.max(0,s*wiggle);
    }
  }
  const upper = aim('Arm', ...(big ? [-.01,-.36,.55] : [0,-.27,.22]), .79,.24,.53);
  const lower = aim('Forearm', ...(big ? [-.39,-.11,.42] : [-.17,-.11,.16]), .19,1,.2);
  const axis = zAxis.clone().applyQuaternion(lower.parent.invert());
  const pivot = big ? new T.Vector3(0,-.1128,.2228) : new T.Vector3(0,-.0912,.0912);
  function arms(angle, stretch, waveTime, instrument, beat, phase, hold, {adjust=0, reach=0, hug, pickup} = {}) {
    const squeeze = hug?.squeeze || 0;
    shape('Grip', (.35+.34*adjust)*hold + .7*squeeze + .52*(pickup?.carry || 0));
    const u = (waveTime - (big ? 1.2 : 0)) * 4.02 / (big ? 3 : 3.2);
    const lift = gate(u, .22, 1.15, 2.91, 3.74) * (1 - stretch);
    for (const [k,s] of sides) {
      // One paw leads the stretch, the other catches up at full extension.
      const lead = big ? s : -s;
      const up = stretch + lead*.74*stretch*(1-stretch);
      const tidy = k === 'R' ? reach : 0;
      let pitch = angle - .65*tidy + (k === side ? .14*gate(u,0,.19,.23,.48) : 0);
      if (instrument) pitch = big ? (beat % 2 === (s > 0 ? 1 : 0) ? -.3 * phase : 0)
                                 : (s > 0 ? -.225 + .175 * Math.cos(phase * 2 * Math.PI) : 0);
      const arm = turn('Arm'+k, T.MathUtils.lerp(pitch, big ? -1.22 : -1.7, up),
                       s*1.25*up - .58*tidy, s*(big ? .18 : -.24)*up);
      // The shortened arm rotates about a lower socket. Match the old mug arc.
      delta.copy(pivot).applyQuaternion(q).sub(pivot);
      delta.x -= s * (big ? .085 : .035) * hold;
      delta.multiplyScalar((1-up)*(1-tidy)*(k === side ? 1-lift : 1));
      delta.x += s*.019*adjust + .19*tidy;
      delta.z += .24*tidy;
      if (pickup) {
        delta.x += (s>0 ? .14 : -.044)*pickup.grab;
        delta.z += .125*pickup.grab + .135*pickup.carry;
        delta.y += -.058*pickup.grab + .048*pickup.carry;
      }
      if (hug) {
        delta.x += -.052*s*squeeze + .047*hug.nuzzle - .073*hug.shift;
        delta.y += .12*hug.lift + .044*hug.shift;
        delta.z += .136*hug.lift + .045*squeeze;
      }
      arm.bone.position.add(delta.applyQuaternion(arm.inverse));
      const fore = turn('Forearm'+k, 0);
      if (k !== side) continue;
      if (lift > 0) {
        arm.bone.quaternion.slerp(upper.target, lift);
        fore.bone.quaternion.slerp(lower.target, lift);
        const swing = Math.sin(2*Math.PI*(u-1.12)*(big ? 1.18 : 1.43))*gate(u,1.12,1.41,2.63,2.91);
        fore.bone.quaternion.premultiply(q.setFromAxisAngle(axis, sign*.46*swing));
      }
    }
  }

  // Blend floor contact from the rotating pads to the flattened standing sole.
  const foot = model.getObjectByName(name + '_FootL');
  const p = foot.geometry.attributes.position, d = foot.geometry.morphAttributes.position[foot.morphTargetDictionary.Standing];
  const rise = big ? .54 : .31;
  let lastStand, height;
  function stand(k) {
    if (lastStand === k) return height;
    lastStand = k;
    shape('Standing', k);
    const angle = k*Math.PI/2, c = Math.cos(angle), sn = Math.sin(angle);
    const h = big ? .4 : .29, z = big ? .1764 : .0828;
    let low = 0;
    for (let i = 0; i < p.count; i++) {
      low = Math.min(low, h+c*(p.getY(i)+k*d.getY(i)-h)-sn*(p.getZ(i)+k*d.getZ(i)-z));
    }
    const support = -low - (big ? .01 : .005)*(1-k);
    height = T.MathUtils.lerp(support, k*rise, smooth(k,.16,.72));
    for (const [side] of sides) {
      const thigh = turn('Thigh'+side, angle);
      delta.set(0, support-height, -(big ? .28 : .14)*Math.sin(Math.PI*k)**2);
      thigh.bone.position.add(delta.applyQuaternion(thigh.inverse));
    }
    return height;
  }
  // Nom's torso carries the face and the toy, but his pelvis stays on
  // the floor. Cancel the parent transform below the waist, then restore
  // it across Spine and Chest, including the lean and breathing scale.
  const upperBody = new T.Matrix4(), spinePose = new T.Matrix4();
  let turning = false;
  function seatedTurn(pickup, body, swivel) {
    const active = !!(pickup.turn || pickup.left || pickup.right);
    if (!active && !turning) return;
    const spine = joints.Spine.bone, chest = joints.Chest.bone;
    model.matrixAutoUpdate = chest.matrixAutoUpdate = !active;
    turning = active;
    if (!active) {
      turn('Spine',0);
      lastStand = undefined;
      stand(pickup.stand);
      return;
    }
    body.updateMatrix();
    swivel.updateMatrix();
    upperBody.multiplyMatrices(swivel.matrix,body.matrix);
    // Once the trailing foot starts moving, let the seated hips share
    // a fifth of the turn. Keep Greg and the paws on their original path.
    const hipTurn = .20*pickup.turn*pickup.left;
    upperBody.premultiply(spinePose.makeRotationY(-hipTurn));
    model.matrix.copy(upperBody).invert();
    model.matrixWorldNeedsUpdate = true;

    // Spine and chest pivots are on Nom's vertical centreline in bind pose.
    const hipY = joints.Hips.origin.z;
    const chestY = hipY + joints.Spine.origin.y + joints.Chest.origin.y;
    turn('Spine',.067*pickup.grab,.48*(pickup.turn-hipTurn),.4*pickup.lean);
    spine.updateMatrix();
    spinePose.makeTranslation(0,hipY,0).multiply(spine.matrix);
    chest.matrix.copy(spinePose).invert().multiply(upperBody)
      .multiply(spinePose.makeTranslation(0,chestY,0));
    chest.matrixWorldNeedsUpdate = true;
    for (const [side] of sides) {
      const right = side === 'R', amount = right ? pickup.right : pickup.left;
      const leg = turn('Thigh'+side,0,(right ? -.085 : -.045)*amount);
      delta.set((right ? -.018 : -.008)*amount,0,(right ? -.032 : .009)*amount);
      leg.bone.position.add(delta.applyQuaternion(leg.inverse));
    }
  }

  // talk: { t, end, rounds } while he says a line: his mouth opens and closes about 4.5 times a second through the
  // line's vowels ("o"/"u" round, the rest "ee"), easing in and out
  function face(ears, { grin, round, sleep, yawn, sip, wave, talk }) {
    for (const [k,s] of sides) {
      const lean = -(ears.x+s*ears.y);
      turn('EarMid'+k,0,0,.7*lean);
      turn('EarTip'+k,0,0,.45*lean);
    }
    const u = wave * 4.02 / 3.2;
    let helloE = gate(u,.63,.88,1.02,1.23), helloO = gate(u,1.23,1.48,1.77,2.13);
    if (talk && talk.t < talk.end) {
      const k = Math.floor(talk.t * 4.5), open = .75 * Math.sin(Math.PI * (talk.t * 4.5 - k)) ** 2 * smooth(talk.t / .1) * smooth((talk.end - talk.t) / .15);
      if (talk.rounds.length && talk.rounds[k % talk.rounds.length]) helloO = Math.max(helloO, open); else helloE = Math.max(helloE, open);
    }
    // "Smile" is a toothy grin. Use the closed smile for the
    // remaining weight, including the pause between vowels.
    const awake = (1-yawn)*(1-smooth(sleep,.05,.85));
    const vowel = helloE + helloO;
    const free = awake*(1-vowel)*(1-sip);
    shape('Yawn', yawn);
    shape('Hello E', awake*helloE);
    shape('Hello O', awake*helloO);
    shape('Sip', awake*(1-vowel)*sip);
    shape('Curious', free*round);
    shape('Smile', free*grin);
    shape('Sleep smile', (1-yawn-awake) + free*(1-round-grin));
  }
  return { model, stand, arms, face, seatedTurn, paw, touch, feet };
}

// The guests on their Blender rigs: body, sleeves (and Puedco's legs). The
// scene keeps their eyes and little extras (Puedco's bubble tea, the curled
// arms that hold it, his Santa hat; Oompha's buttons and lapel pin) and
// passes in the material (Puedco's paints the Christmas sweater).
async function guest(name, data, material) {
  const { scene: model } = await new GLTFLoader().parseAsync(await unpack(data), '');
  model.updateMatrixWorld(true);
  const joints = {}, eyes = [];
  let body, skeleton;
  const sleeves = [];
  model.traverse(m => {
    if (m.isBone) {
      const parent = m.parent.getWorldQuaternion(new T.Quaternion()).normalize();
      joints[m.name] = { bone: m, parent, inverse: parent.clone().invert(), rest: m.quaternion.clone(), origin: m.position.clone() };
    }
    if (!m.isSkinnedMesh) return;
    if (/_eye|_detail(?!0$)/.test(m.name)) { eyes.push(m); return; }
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.material = material;
    if (/_detail0$/.test(m.name)) { body = m; skeleton = m.skeleton; }
    else sleeves.push(m);
  });
  for (const m of eyes) m.removeFromParent();
  const q = new T.Quaternion(), euler = new T.Euler();
  function turn(key, x, y = 0, z = 0) {
    const j = joints[key];
    q.setFromEuler(euler.set(x, y, z, 'ZYX'));
    j.bone.quaternion.copy(j.inverse).multiply(q).multiply(j.parent).multiply(j.rest);
    j.bone.position.copy(j.origin);
    return j;
  }
  function ears(bend, sway) {
    turn('EarL', bend, 0, sway - .5 * bend); turn('EarR', bend, 0, sway + .5 * bend);
  }
  // Oompha sits behind his desk: the scene turns his arms (the same angles as
  // his old arm pieces, about the shoulder), ears and trunk.
  // Bind the underside of each foot to that foot, away from the belly seam
  // (as the viewer does), and keep the soles for floor contact.
  const id = k => skeleton.bones.indexOf(joints[k].bone);
  const delta = body.geometry.morphAttributes.position[body.morphTargetDictionary.Standing];
  const { position: p, skinWeight: w, skinIndex: idx } = body.geometry.attributes;
  const sole = [], legs = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y > .43) continue;
    const side = x < 0 ? 'R' : 'L', foot = smooth((z - .21) / .14);
    const leg = smooth((.43 - y) / .185) * smooth((z + .045) / .395) * smooth((Math.abs(x) - .015) / .185);
    if (x > 0 && y < .27 && z > .08) sole.push([y, z, leg, delta.getY(i), delta.getZ(i)]);
    idx.setXYZW(i, id('Hips'), id('Thigh' + side), id('Foot' + side), 0);
    w.setXYZW(i, 1 - leg, leg * (1 - foot), leg * foot, 0);
    if (leg > .05) legs.push([i, leg, z]);
  }
  // Oompha's jacket fringe is painted over his lap; standing, it would streak down his thighs: there the legs are plain
  // grey (his own leg colour) while he's up, and the painted colours come back when he sits.
  const col = body.geometry.attributes.color, lum = i => .3 * col.getX(i) + .59 * col.getY(i) + .11 * col.getZ(i);
  let colSit = null, colStand = null;
  if (name === 'Oompha' && col) {
    colSit = col.array.slice(); const grey = [0, 0, 0]; let n = 0;
    for (let i = 0; i < p.count; i++) {   // (his grey: the plain plush of his head, where nothing's painted on)
      const y = p.getY(i), l = lum(i), sat = Math.max(col.getX(i), col.getY(i), col.getZ(i)) - Math.min(col.getX(i), col.getY(i), col.getZ(i));
      if (y > .95 && l > .05 && sat < .2 * Math.max(col.getX(i), col.getY(i), col.getZ(i))) { grey[0] += col.getX(i); grey[1] += col.getY(i); grey[2] += col.getZ(i); n++; }
    }
    if (!n) { console.warn('Oompha: no leg grey found'); n = 1; grey[0] = grey[1] = grey[2] = .5; }
    for (const [i, leg, z] of legs) {   // (the soles stay cream: the very front of his seated feet)
      const k = leg * (1 - smooth((z - .525) / .02));   // (his legs reach z .55 sitting; the flat of the sole is past .53, the outline round it is grey too)
      col.setXYZ(i, col.getX(i) + (grey[0] / n - col.getX(i)) * k, col.getY(i) + (grey[1] / n - col.getY(i)) * k, col.getZ(i) + (grey[2] / n - col.getZ(i)) * k);
    }
    // and the rest of the fringe across the front of his lap (below his tummy, not bound to the legs), and the lap itself, plain grey
    const gl = .3 * grey[0] / n + .59 * grey[1] / n + .11 * grey[2] / n;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), z = p.getZ(i); if (y > .5) continue;
      const k = Math.max(smooth((.42 - y) / .04) * smooth((gl - lum(i)) / (.5 * gl)), smooth((.5 - y) / .07) * smooth(z / .08) * Math.max(smooth((gl - lum(i)) / (.5 * gl)), smooth((.47 - y) / .04) * (1 - smooth((z - .525) / .02))));   // (darker than his grey; and everything low on the lap but the soles; below the jacket hem all round, anything darker)
      if (k > 0) col.setXYZ(i, col.getX(i) + (grey[0] / n - col.getX(i)) * k, col.getY(i) + (grey[1] / n - col.getY(i)) * k, col.getZ(i) + (grey[2] / n - col.getZ(i)) * k);
    }
    colStand = col.array.slice(); col.array.set(colSit);
  }
  idx.needsUpdate = w.needsUpdate = true;
  // k: 0 sitting, 1 standing; steps: extra swing of each leg (walking).
  // Returns how far he rises, in his own units.
  // how far standing lifts Oompha: his feet onto the floor (his actor group's y = 0), from the lowest point of his standing body
  // (not sitting minus standing: a plush sitting on the floor sinks into it a little, and that sank his feet into it too)
  const _v = new T.Vector3(), _inv = new T.Matrix4();
  const lowest = () => {
    const frame = model.parent?.parent || model.parent; frame?.updateMatrixWorld(true); skeleton.update(); _inv.copy(frame ? frame.matrixWorld : new T.Matrix4()).invert();
    let low = Infinity;
    for (let i = 0; i < p.count; i += 2) { body.getVertexPosition(i, _v); _v.applyMatrix4(body.matrixWorld).applyMatrix4(_inv); low = Math.min(low, _v.y); }
    return low;
  };
  function measuredRise(k) {
    const m = body.morphTargetDictionary.Standing;
    body.morphTargetInfluences[m] = k; turn('ThighL', k * Math.PI / 2); turn('ThighR', k * Math.PI / 2);
    return k ? -lowest() : 0;
  }
  let lastStand, height;
  function stand(k, stepL = 0, stepR = 0) {
    const angle = k * Math.PI / 2;
    if (lastStand !== k) {
      lastStand = k;
      body.morphTargetInfluences[body.morphTargetDictionary.Standing] = k;
      if (colSit) { col.array.set(k > .3 ? colStand : colSit); col.needsUpdate = true; }
      const c = Math.cos(angle), sn = Math.sin(angle);
      let low = 0;
      for (const [y, z, wt, dy, dz] of sole) {
        const h = y + k * dy;
        low = Math.min(low, h + wt * ((.22 - h) * (1 - c) - (z + k * dz - .0756) * sn));
      }
      height = -low;
      if (name === 'Oompha') height = measuredRise(k);   // (Puedco's sole numbers don't quite fit him: his feet went into the floor)
      if (name !== 'Oompha') model.position.z = .36 * (1 - c);   // (his feet stay where they were; Oompha just stands up where he is)
    }
    turn('ThighL', angle + stepL); turn('ThighR', angle + stepR);
    return height;
  }
  // Oompha (the same skeleton as Puedco) stands up to walk on Elephant Day: the scene turns his arms, ears and trunk itself.
  if (name === 'Oompha') return { model, turn, ears, stand };
  // The same angles the scene gave his old arm pieces (pitch, then a swing
  // out from his side), plus a wag of the forearm for waving.
  function arms(pitch, outL, outR, wag = 0, show = true) {
    turn('ArmL', pitch, 0, outL); turn('ArmR', pitch, 0, -outR);
    turn('ForearmL', 0, 0, wag); turn('ForearmR', 0, 0, 0);
    for (const m of sleeves) m.visible = show;
  }
  return { model, stand, arms, ears };
}

export async function loadCast(bands, pigMaterial) {
  const oomMaterial = new T.MeshToonMaterial({ gradientMap: bands, vertexColors: true, side: T.DoubleSide });
  oomMaterial.userData.plush = true;
  const [bear, alien, toy, pig, oom] = await Promise.all([
    character('Barry', barry, bands), character('Nom', nom, bands), character('Greg', greg, bands),
    guest('Puedco', puedco, pigMaterial), guest('Oompha', oompha, oomMaterial)
  ]);
  return { bear, alien, toy, pig, oom };
}
