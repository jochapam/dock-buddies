// Dock Buddies 3D — plush bear and bunny, measured from the reference renders, with tufted shell fur.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { specialDay, DAY_NOTES } from './days.js';
import { CHATS, SURPRISES, BOOS, NYE_COUNT, DAY_CHATS, DAY_HELLO, OOMPHA_INSPECTION, OOMPHA_LEAVING, PUEDCO, PUEDCO_HELLO, PUEDCO_BYE, VAMP_SCARES, VAMP_CAUGHT, VAMP_SHRIEKS } from './chats.js';
import * as S from './sculpt.js';
import { follower, bendCrown, looseScarf } from './cloth.js';
import { bedsheet } from './sheet.js';
import { contact, idleGestures, balance, drinking, drowsy, duet, greeting, pulse, snuggle } from './acting.js';
import { OutlineEffect } from 'three/examples/jsm/effects/OutlineEffect.js';

// ---------- palette (sampled from the references) ----------
const C = {
  bear: 0xa4805f, bearEar: 0xd08a3e, cream: 0xefd9bd, belly: 0xd9bd9d,   // lighter, greyer taupe from the turnaround
  alien: 0xee5c9f,
  croc: 0x4a6c34, crocBelly: 0xe6d3a6, crocBack: 0x34521f, crocGold: 0xe3a33d, bow: 0x8f5a33,
  black: 0x080706, white: 0xf8f6f1, mug: 0xefece6, coffee: 0x1a0f08, tooth: 0xf3c21a,
  pig: 0xf1c2ca, pigSnout: 0xe99aa8, pigEar: 0xde8797, pigShirt: 0x141213,   // Puedco: pale dusty pink plush, rosier snout and inner ears, black tee

};

const params = new URLSearchParams(location.search);

// ---------- renderer / camera ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });   // (test stills read the canvas straight after renderAt, so no need to keep the buffer)
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;
if ((new URLSearchParams(location.search).get('style') || 'cel') !== 'plush') renderer.toneMappingExposure = 1.08;   // richer colours for the cartoon look

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(14, 1, 0.1, 100);
const CAM_POS = new THREE.Vector3(-0.45, 3.1, 15.3), CAM_AT = new THREE.Vector3(-0.45, 1.33, 0);
camera.position.copy(CAM_POS);
camera.lookAt(CAM_AT);
/** Make room above them for `extra` (room units, e.g. Barry standing up): the view eases back by just that much,
 *  keeping the floor where it is at the bottom of the window. 0 puts it back. */
function roomAbove(extra) {
  const H = 2 * CAM_POS.distanceTo(CAM_AT) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));   // the view's height where they sit
  const zoom = H / (H + extra);
  if (Math.abs(camera.zoom - zoom) < 1e-5) return;
  camera.zoom = zoom; camera.position.copy(CAM_POS); camera.position.y += extra / 2;
  camera.lookAt(CAM_AT.x, CAM_AT.y + extra / 2, CAM_AT.z); camera.updateProjectionMatrix();
}
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  if (window.__WEB) {
    // the web app fills a whole screen: show the dock window's view (half-height t, aspect DOCK) with room above
    // for the chat bubbles (the Mac app draws those above its window), and on a tall phone, more space around it
    // The page's controls along the bottom (window.__WEB_BOTTOM px) get a strip of their own: they're framed in the space above.
    const t = Math.tan(THREE.MathUtils.degToRad(7)), DOCK = 460 / 340, ui = Math.min(window.__WEB_BOTTOM || 0, h * 0.3), ha = h - ui, a = w / ha;
    const H = Math.max(2.6 * t, 2 * t * DOCK / a);             // visible height above the controls, in view-tangent units
    const extra = H - 2 * t, below = Math.max(0, extra - 0.6 * t) * 0.4, above = extra - below;
    const top = t + above, bottom = t + below + ui * H / ha;      // from the view's centre line up / down to the screen edges
    const half = Math.max(top, bottom), full = h * 2 * half / (top + bottom);   // a symmetric frustum, cropped to the screen
    camera.fov = 2 * Math.atan(half) * 180 / Math.PI;
    camera.aspect = w / full;
    camera.setViewOffset(w, full, 0, (half - top) / (2 * half) * full, w, h);
  }
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// Soft studio light: warm key from the upper left, gentle fill, warm glow from behind for the fuzzy edges.
// Cartoon-film lighting: warm golden key with soft shadows, cool sky fill, warm bounce from the floor, glowing rim.
const LOOK_SOFT = !params.has('flat');      // soft fuzzy texture + soft shadows (add ?flat for the plain look)
scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x8a5a3c, 1.15));
const key = new THREE.DirectionalLight(0xffd9a6, 3.4);
key.position.set(-4.5, 7, 6);
scene.add(key);
const fill = new THREE.DirectionalLight(0xb9d4ff, 0.75);
fill.position.set(6, 2, 4);
scene.add(fill);
const back = new THREE.DirectionalLight(0xff9f4a, 4.2);   // low sunset glow from behind
back.position.set(1.5, 2.5, -6);
scene.add(back);
if (LOOK_SOFT) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);                           // plenty for a shadow this soft (2048 looked the same and drew 16x the pixels every frame)
  key.shadow.radius = 3.5; key.shadow.blurSamples = 8;         // the same blur width as at 2048 with radius 14
  key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 30 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.material.userData.outlineParameters = { visible: false };
  // fade the floor shadow out softly so it never ends in a hard edge at the window border
  floor.material.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position.xy;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;')
      .replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );',
               'float fade = 1.0 - smoothstep(0.6, 2.2, length((vP - vec2(-0.3, 0.2)) * vec2(0.8, 1.6)));\n  gl_FragColor = vec4( color, fade * opacity * ( 1.0 - getShadowMask() ) );');
  };
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(floor);
}
const RIM = new THREE.Color(0xffb26a);

// ---------- fur ----------
const SHELLS = 24;
const furMaterials = new Map();
const NOISE = `
  float h13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float vnoise(vec3 p){
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h13(i), h13(i + vec3(1,0,0)), f.x), mix(h13(i + vec3(0,1,0)), h13(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h13(i + vec3(0,0,1)), h13(i + vec3(1,0,1)), f.x), mix(h13(i + vec3(0,1,1)), h13(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`;
/** Standard material pushed out along the normal and cut into clumpy strands — one per shell layer. */
function furMaterial(color, shell, furLen, density, occ = 0, root = 0.32) {
  const id = `${color}|${shell}|${furLen}|${density}|${occ}|${root}`;
  if (furMaterials.has(id)) return furMaterials.get(id);
  const t = shell / SHELLS;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uShell = { value: t };
    sh.uniforms.uLen = { value: furLen };
    sh.uniforms.uDensity = { value: density };
    sh.uniforms.uRim = { value: RIM };
    sh.uniforms.uOcc = { value: occ };
    sh.uniforms.uRoot = { value: root };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uShell; uniform float uLen; varying vec3 vFurPos; ${NOISE}`)
      .replace('#include <project_vertex>', `
        vFurPos = position;
        vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
        vec3 nV = normalize(normalMatrix * objectNormal);
        // tufts: neighbouring strands lean together in random directions
        vec3 lean = vec3(vnoise(position * 9.0), vnoise(position * 9.0 + 17.0), vnoise(position * 9.0 + 41.0)) - 0.5;
        vec3 leanV = normalize(normalMatrix * lean);
        mvPosition.xyz += (nV + leanV * 0.6) * uLen * uShell;
        mvPosition.y -= uLen * uShell * uShell * 0.35;
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uShell; uniform float uDensity; uniform vec3 uRim; uniform float uOcc; uniform float uRoot; varying vec3 vFurPos; ${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 q = mat3(0.788, -0.270, 0.553, 0.470, 0.853, -0.226, -0.411, 0.447, 0.794) * vFurPos * uDensity;
          vec3 c = floor(q);
          vec3 j = vec3(h13(c + 1.3), h13(c + 2.7), h13(c + 5.1)) - 0.5;
          vec3 f = fract(q) - 0.5 - j * 0.55;
          float h = h13(c);
          float tuft = vnoise(vFurPos * 7.0);                 // patches of longer and shorter fur
          float len = (0.35 + 0.65 * h) * (0.7 + 0.45 * tuft);
          if (uShell > 0.0 && (uShell > len || length(f) > 0.7 * (1.0 - 0.85 * uShell / len))) discard;
          float patchy = vnoise(vFurPos * 3.0);
          diffuseColor.rgb *= (0.88 + 0.12 * h) * (0.9 + 0.2 * patchy) * mix(uRoot, 1.08, pow(uShell, 0.65));
          // soft contact shading on the undersides, so legs, arms and creases read clearly
          diffuseColor.rgb *= mix(1.0, 0.62 + 0.38 * smoothstep(-0.35, 0.45, vFurPos.y), uOcc);
        }`)
      .replace('#include <opaque_fragment>', `
        outgoingLight += uRim * pow(1.0 - abs(normal.z), 2.5) * (0.08 + 0.7 * uShell) * diffuseColor.rgb;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'fur2';
  furMaterials.set(id, m);
  return m;
}
const BEARFUR = { len: 0.042, density: 230, occ: 1 };
const SHORTFUR = { len: 0.022, density: 300, root: 0.7 };
const ALIENFUR = { len: 0.036, density: 250, occ: 1 };
/** A furry piece: the same geometry drawn as a stack of shells. */
// Fur is switched off for now: each piece is one smooth mesh with a soft, velvety plush finish.
const USE_FUR = false;
const plushMaterials = new Map();
// Look: 'plush' (soft matte), 'toon' (flat light bands + ink outlines) or 'cel' (soft light bands, no outlines)
const STYLE = params.get('style') || 'cel';   // soft cel is the chosen look
function bands(values, smooth) {
  const t = new THREE.DataTexture(new Uint8Array(values), values.length, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = smooth ? THREE.LinearFilter : THREE.NearestFilter; t.needsUpdate = true; return t;
}
const TOON_BANDS = { toon: bands([95, 175, 255], false), cel: bands([92, 135, 185, 228, 250], true) };
function plushMaterial(color, occ, useAo = false, vertexColors = false, sheenBase = color) {
  if (STYLE !== 'plush') { const t = new THREE.MeshToonMaterial({ color, vertexColors, gradientMap: TOON_BANDS[STYLE] }); t.userData.plush = true; return t; }
  const id = `${color}|${occ}|${useAo}|${vertexColors}|${sheenBase}`;
  if (plushMaterials.has(id)) return plushMaterials.get(id);
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: 0.92, metalness: 0, vertexColors,
    sheen: 0.7, sheenRoughness: 0.5, sheenColor: new THREE.Color(sheenBase).lerp(new THREE.Color(0xffffff), 0.18),
  });
  if (useAo) m.defines = { USE_CREASE: '' };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uOcc = { value: occ };
    sh.uniforms.uRim = { value: RIM };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocal; varying float vAo;\n#ifdef USE_CREASE\nattribute float ao;\n#endif')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;\n#ifdef USE_CREASE\nvAo = ao;\n#else\nvAo = 1.0;\n#endif' +
        // (standing up, the creases between legs and body unfold: their shading would stretch into streaks down the legs)
        '\n#if defined(USE_SKINNING) && defined(USE_MORPHTARGETS)\n{ float up = 0.0; for (int i = 0; i < MORPHTARGETS_COUNT; i++) up += morphTargetInfluences[i];' +
        '\n  vAo = mix(vAo, 1.0, clamp(up, 0.0, 1.0) * skinWeight.y); }\n#endif')
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n#if defined(USE_SKINNING) && defined(USE_MORPHTARGETS)\n' +
        // (and the felt grain follows the legs' standing shape, instead of being stretched along them)
        '{ float up = 0.0; for (int i = 0; i < MORPHTARGETS_COUNT; i++) up += morphTargetInfluences[i];\n  vLocal = mix(vLocal, transformed, clamp(up, 0.0, 1.0) * skinWeight.y); }\n#endif');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uOcc; uniform vec3 uRim; varying vec3 vLocal; varying float vAo; ${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // soft contact shading on the undersides, so legs, arms and creases read clearly
        diffuseColor.rgb *= mix(1.0, 0.62 + 0.38 * smoothstep(-0.35, 0.45, vLocal.y), uOcc);
        diffuseColor.rgb *= vAo;   // darker in the soft folds where arms and legs join the body
        // fine felt grain so it reads as soft fabric, not plastic
        diffuseColor.rgb *= 0.93 + 0.07 * vnoise(vLocal * 70.0) + 0.05 * (vnoise(vLocal * 9.0) - 0.5);`)
      .replace('#include <opaque_fragment>', `
        outgoingLight += uRim * pow(1.0 - abs(normal.z), 2.5) * 0.35 * diffuseColor.rgb;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'plush' + (useAo ? '-crease' : '') + (vertexColors ? '-vc' : '');
  m.userData.plush = true;
  plushMaterials.set(id, m);
  return m;
}
function furry(geom, color, parent, { len, density, occ = 0, root = 0.32 } = BEARFUR) {
  const g = new THREE.Group();
  if (USE_FUR) {
    for (let i = 0; i <= SHELLS; i++) g.add(new THREE.Mesh(geom, furMaterial(color, i, len, density, occ, root)));
  } else {
    g.add(new THREE.Mesh(geom, plushMaterial(color, occ)));
  }
  parent.add(g);
  return g;
}
const SPH = new THREE.SphereGeometry(1, 56, 40);
const ellipsoid = (sx, sy, sz) => SPH.clone().scale(sx, sy, sz);   // scale baked in so fur stays even
function furBlob(color, [x, y, z], [sx, sy, sz], parent, opts, rotZ = 0) {
  const g = furry(ellipsoid(sx, sy, sz), color, parent, opts);
  g.position.set(x, y, z); g.rotation.z = rotZ;
  return g;
}
function furLimb(color, a, b, r, parent, opts) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const g = furry(new THREE.CapsuleGeometry(r, A.distanceTo(B), 12, 32), color, parent, opts);
  g.position.copy(A).add(B).multiplyScalar(0.5);
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return g;
}
/** A smooth body of revolution from a side profile [[radius, height], ...], squashed front-to-back. */
function bodyShape(profile, depth) {
  const pts = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(72);
  pts[0].x = 0; pts[pts.length - 1].x = 0;
  return new THREE.LatheGeometry(pts, 80).scale(1, 1, depth);
}


// Soft velvet fuzz for the sculpted bodies: short, dense shells that follow vertex colours and fold shading.
const FUZZ_SHELLS = 22;
const fuzzMaterials = new Map();
function fuzzMaterial(color, shell, len, density, vertexColors) {
  const id = `${color}|${shell}|${len}|${density}|${vertexColors}`;
  if (fuzzMaterials.has(id)) return fuzzMaterials.get(id);
  const t = shell / FUZZ_SHELLS;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, vertexColors });
  m.defines = { USE_CREASE: '' };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uShell: { value: t }, uLen: { value: len }, uDensity: { value: density }, uRim: { value: RIM } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uShell; uniform float uLen; varying vec3 vFurPos; varying float vAo; attribute float ao; ${NOISE}`)
      .replace('#include <project_vertex>', `
        vFurPos = position; vAo = ao;
        vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
        vec3 nV = normalize(normalMatrix * objectNormal);
        // locks: neighbouring strands lean the same way, and each lock curls gently as it grows
        vec3 lean = vec3(vnoise(position * 5.0), vnoise(position * 5.0 + 17.0), vnoise(position * 5.0 + 41.0)) - 0.5;
        vec3 curl = vec3(vnoise(position * 9.0 + 3.0), vnoise(position * 9.0 + 29.0), vnoise(position * 9.0 + 57.0)) - 0.5;
        vec3 leanV = normalize(normalMatrix * lean), curlV = normalize(normalMatrix * curl);
        mvPosition.xyz += nV * uLen * uShell
                        + leanV * uLen * 0.55 * uShell * uShell
                        + curlV * uLen * 0.25 * sin(uShell * 3.2);
        mvPosition.y -= uLen * uShell * uShell * 0.3;
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uShell; uniform float uDensity; uniform vec3 uRim; varying vec3 vFurPos; varying float vAo; ${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 q = mat3(0.788, -0.270, 0.553, 0.470, 0.853, -0.226, -0.411, 0.447, 0.794) * vFurPos * uDensity;
          vec3 c = floor(q);
          vec3 j = vec3(h13(c + 1.3), h13(c + 2.7), h13(c + 5.1)) - 0.5;
          vec3 f = fract(q) - 0.5 - j * 0.5;
          float h = h13(c);
          float len = 0.8 + 0.2 * h;   // even length, so it reads as a tidy shag rather than patchy
          if (uShell > 0.0 && (uShell > len || length(f) > 0.74 * (1.0 - 0.8 * uShell / len))) discard;
          float lock = vnoise(vFurPos * 14.0);      // lighter and darker locks, like the swatches
          diffuseColor.rgb *= vAo * (0.88 + 0.2 * lock) * (0.95 + 0.08 * h) * mix(0.5, 1.12, pow(uShell, 0.7));
        }`)
      .replace('#include <opaque_fragment>', `
        // soft glowing edge, like light caught in the fuzz
        outgoingLight += uRim * pow(1.0 - abs(normal.z), 2.2) * (0.12 + 0.55 * uShell) * diffuseColor.rgb;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'fuzz';
  fuzzMaterials.set(id, m);
  return m;
}
function addFuzz(posesObj, color, len, density, vertexColors) {
  for (const mesh of posesObj.meshes) {
    mesh.castShadow = true; mesh.receiveShadow = true;
    if (!params.has('fur')) continue;   // fur is off unless asked for
    for (let i = 1; i <= FUZZ_SHELLS; i++) mesh.add(new THREE.Mesh(mesh.geometry, fuzzMaterial(color, i, len, density, vertexColors)));
  }
}

// ---------- shiny bits ----------
const gloss = (color, rough = 0.2) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 1, clearcoatRoughness: 0.06 });
const M = { black: gloss(C.black, 0.22), white: gloss(C.white, 0.15), ceramic: gloss(C.mug, 0.3),
            coffee: gloss(C.coffee, 0.04), tooth: gloss(C.tooth, 0.3),
            mouth: new THREE.MeshStandardMaterial({ color: 0x050303, roughness: 0.85 }),
            glass: new THREE.MeshPhysicalMaterial({ color: 0xe6f6ff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }),
            iced: gloss(0xb57a48, 0.08),
            ice: new THREE.MeshPhysicalMaterial({ color: 0xf2fbff, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.8 }),
            straw: new THREE.MeshToonMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 64; const x = c.getContext('2d');
              for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff5f7e'; x.fillRect(0, i * 8, 8, 8); } return new THREE.CanvasTexture(c); })() }),
            lemon: new THREE.MeshToonMaterial({ color: 0xffe14d }) };
function solid(mat, [x, y, z], [sx, sy, sz], parent) {
  const m = new THREE.Mesh(SPH, mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  parent.add(m);
  return m;
}
function latteTex() {
  if (latteTex.tx) return latteTex.tx;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#b07a4a'; x.fillRect(0, 0, 128, 128);                                       // crema
  x.fillStyle = '#f6ead8'; x.translate(64, 60); x.beginPath(); x.moveTo(0, 34);               // a foam heart
  x.bezierCurveTo(-56, 0, -32, -44, 0, -16); x.bezierCurveTo(32, -44, 56, 0, 0, 34); x.fill();
  x.strokeStyle = '#b07a4a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -12); x.lineTo(0, 30); x.stroke();   // (the pull through it)
  latteTex.tx = new THREE.CanvasTexture(c); latteTex.tx.colorSpace = THREE.SRGBColorSpace; return latteTex.tx;
}
/** A glossy mug with a thick rim, coffee inside and a round loop handle. */
function mug(r, h, parent) {
  const g = new THREE.Group();
  const prof = [[0, -h / 2], [r * 0.88, -h / 2], [r * 0.97, -h / 2 + 0.025], [r, -h / 2 + 0.07], [r, h / 2 - 0.02],
                [r * 0.985, h / 2], [r * 0.9, h / 2], [r * 0.875, h / 2 - 0.05],
                [r * 0.875, -h / 2 + 0.07], [r * 0.82, -h / 2 + 0.045], [0, -h / 2 + 0.045]].map(([x, y]) => new THREE.Vector2(x, y));   // inside wall and floor, seen as the coffee goes down
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), M.ceramic); g.add(body);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(r * 0.88, 48), M.coffee);
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = h / 2 - 0.055;
  g.add(coffee);
  // how full it is (1 = full): the coffee sinks as they drink, and rises again with a refill
  // hot days: the same mug becomes a glass of iced coffee with ice cubes, a straw and a lemon wheel
  const iced = new THREE.Group(); iced.visible = false; g.add(iced);
  const gp = [[0, -h / 2], [r * 0.86, -h / 2], [r * 0.9, -h / 2 + 0.02], [r * 1.0, h / 2], [r * 0.95, h / 2],
              [r * 0.86, -h / 2 + 0.06], [0, -h / 2 + 0.06]].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(gp, 48), M.glass); glass.renderOrder = 2; iced.add(glass);
  const drinkGeo = new THREE.CylinderGeometry(r * 0.9, r * 0.84, 1, 40); drinkGeo.translate(0, 0.5, 0);
  const drink = new THREE.Mesh(drinkGeo, M.iced); drink.position.y = -h / 2 + 0.06; iced.add(drink);
  const ice = new THREE.Group(); iced.add(ice);
  for (const [x, z, a] of [[-0.3, 0.25, 0.4], [0.32, 0.1, 1.1], [0.0, -0.32, 2.0]]) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(r * 0.46, r * 0.4, r * 0.46), M.ice);
    cube.position.set(x * r, 0, z * r); cube.rotation.set(0.3, a, 0.2); ice.add(cube);
  }
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.075, r * 0.075, h * 1.05, 12), M.straw);
  straw.position.set(-r * 0.42, h * 0.3, r * 0.1); straw.rotation.set(0.15, 0, 0.32); iced.add(straw);
  const lemon = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.38, r * 0.38, r * 0.1, 24), M.lemon);
  lemon.rotation.set(Math.PI / 2, 0, 0.5); lemon.position.set(r * 0.72, h / 2 - r * 0.05, r * 0.35); iced.add(lemon);
  g.userData.setCold = (on) => { body.visible = coffee.visible = handle.visible = !on; iced.visible = on; };
  // Captain's Day: a fine china teacup and saucer of Earl Grey instead
  const teacup = new THREE.Group(); teacup.visible = false; g.add(teacup);
  const china = gloss(0xfbf8f2, 0.18), goldTrim = gloss(0xd9b04a, 0.25);
  const cp = [[0, -h * 0.12], [r * 0.5, -h * 0.12], [r * 0.56, -h * 0.08], [r * 0.85, h * 0.08], [r * 1.12, h * 0.3], [r * 1.08, h * 0.31],
              [r * 0.82, h * 0.1], [r * 0.5, -h * 0.06], [0, -h * 0.06]].map(([x, y]) => new THREE.Vector2(x, y));
  teacup.add(new THREE.Mesh(new THREE.LatheGeometry(cp, 48), china));
  const cupRim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.1, r * 0.03, 8, 48), goldTrim); cupRim.rotation.x = Math.PI / 2; cupRim.position.y = h * 0.305; teacup.add(cupRim);
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.5, r * 0.9, h * 0.06, 48), china); saucer.position.y = -h * 0.15; teacup.add(saucer);
  const saucerRim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.49, r * 0.025, 8, 48), goldTrim); saucerRim.rotation.x = Math.PI / 2; saucerRim.position.y = -h * 0.12; teacup.add(saucerRim);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(1, 40), gloss(0x9a5a22, 0.05)); tea.rotation.x = -Math.PI / 2; teacup.add(tea);
  const cupHandle = new THREE.Mesh(new THREE.TorusGeometry(h * 0.1, r * 0.06, 10, 24, Math.PI * 1.4), china);
  cupHandle.rotation.z = -Math.PI * 0.7; cupHandle.position.set(r * 1.1, h * 0.12, 0); teacup.add(cupHandle);
  g.userData.setTea = (on) => { if (!on) { teacup.visible = false; return; } body.visible = coffee.visible = handle.visible = iced.visible = marsh.visible = false; teacup.visible = true; };
  g.userData.teaLevel = (k) => { const y = -h * 0.06 + (h * 0.33) * Math.max(0.08, k); tea.position.y = y; tea.scale.setScalar(r * (0.5 + 0.58 * Math.max(0.08, k))); };
  g.userData.setLevel = (k) => {
    g.userData.teaLevel(k);
    coffee.position.y = (-h / 2 + 0.05) + (h - 0.105) * k; coffee.scale.setScalar(0.97 + 0.03 * k);
    drink.scale.y = 0.01 + (h - 0.11) * k; ice.position.y = -h / 2 + 0.06 + (h - 0.11) * Math.max(k, 0.25) - r * 0.12;
  };
  const marsh = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.24, r * 0.24, r * 0.22, 16), new THREE.MeshToonMaterial({ color: 0xfff6ea, gradientMap: TOON_BANDS.cel }));
  marsh.rotation.x = Math.PI / 2; marsh.position.set(r * 0.25, -r * 0.1, r * 0.06); coffee.add(marsh);   // floats on the cocoa
  marsh.visible = false; g.userData.marsh = marsh;
  // Coffee Day: latte art (a foam heart) on top
  const latte = new THREE.Mesh(new THREE.CircleGeometry(r * 0.86, 40), new THREE.MeshToonMaterial({ map: latteTex(), gradientMap: TOON_BANDS.cel }));
  latte.position.z = 0.002; latte.visible = false; coffee.add(latte); g.userData.latte = latte;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(h * 0.27, r * 0.115, 16, 48, Math.PI * 1.3), M.ceramic);
  handle.rotation.z = -Math.PI * 0.65; handle.position.set(r * 0.95, 0.01, 0);
  g.add(handle);
  g.userData.top = new THREE.Object3D(); g.userData.top.position.y = h / 2; g.add(g.userData.top);
  parent.add(g);
  return g;
}
const shadowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();
function groundShadow(w, d, parent) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  m.material.userData.outlineParameters = { visible: false };
  m.rotation.x = -Math.PI / 2; m.position.y = 0.005; parent.add(m); return m;
}

function smooth01(x) { x = Math.min(Math.max(x, 0), 1); return x * x * (3 - 2 * x); }
const smooth = smooth01;

// =====================================================================
// Bear (measured from the reference: ~2.9 tall, turned a little towards the bunny)
// =====================================================================
const bear = new THREE.Group();
bear.position.set(0.15, 0, 0);
bear.rotation.y = -0.2;
scene.add(bear);
const bearBlob = groundShadow(3.2, 2.6, bear); bearBlob.position.z = 0.35;
const bearBody = new THREE.Group();
bear.add(bearBody);
// One soft body: ears, legs and arms all melt smoothly into it (sculpted as a single surface).
// Proportions measured from the turnaround sheet: a tall soft egg (about 3/4 as wide as tall),
// widest low down, small ears on top, slim arms lying along his sides, small round feet.
const BEAR_PIVOT = [0, 1.46, 0.12];   // the arms swing from the shoulders when he drinks
const BEAR_ARM_LIFT = 0.75;          // how far (radians) the arms swing up to drink
// a good-morning stretch: arms out to the sides
// waving hello with his outside arm (two poses to swing between)
// tapping bongos: one paw lifted at a time
const BEAR_TAP = [-1, 1].map(only => ({ lift: 0.3, sx: 0.9, only }));
const BEAR_WAVE = [[0.9, 1.15, -0.55], [0.9, 0.8, -0.8]].map(([lift, yaw, spread]) => ({ lift, yaw, spread, sx: 0.9, only: 1 }));
const BEAR_STRETCH = [[0.3, 0.25], [0.55, 0.6], [0.8, 0.95], [0.95, 1.25]].map(([lift, yaw]) => ({ lift, yaw, sx: 0.9 }));   // arms out to the sides
const FUR_LIFT = params.has('fur') ? 0.045 : 0;   // keeps face details sitting on top of the fur
{
  const body = S.lathe([[0, 0], [0.84, 0.0], [1.03, 0.08], [1.13, 0.3], [1.16, 0.6], [1.14, 0.95], [1.09, 1.35],
                        [1.0, 1.75], [0.92, 2.08], [0.79, 2.38], [0.6, 2.6], [0.34, 2.73], [0, 2.77]], 1.08, 0.85);   // the rounder shape you preferred
  // where his front surface is, so the face and belly sit exactly on it
  var bearFrontZ = (x, y) => { for (let z = 1.4; z > 0; z -= 0.004) if (body(x, y, z) < 0) return z; return 0; };
  const ears = [-1, 1].map(s => S.ellipsoid([s * 0.66, 2.55, -0.05], [0.3, 0.3, 0.2]));   // small, sitting on top of the head
  const tail = S.ellipsoid([0, 0.45, -0.96], [0.19, 0.19, 0.16]);                           // little round tail
  // thick, stubby legs ending in round paws that point forward, soles towards us
  const feet = [-1, 1].map(s => {
    const leg = S.roundCone([s * 0.52, 0.42, 0.3], [s * 0.57, 0.33, 0.86], 0.4, 0.36);
    const paw = S.ellipsoid([s * 0.58, 0.32, 0.98], [0.38, 0.33, 0.26]);
    // raised pads on the sole: one big bean and three little toe beans, softly rounded
    const pads = [
      S.ellipsoid([s * 0.58, 0.26, 1.205], [0.165, 0.115, 0.06]),
      S.ellipsoid([s * 0.58 - 0.14, 0.43, 1.18], [0.066, 0.062, 0.045]),
      S.ellipsoid([s * 0.58, 0.47, 1.187], [0.066, 0.062, 0.045]),
      S.ellipsoid([s * 0.58 + 0.14, 0.43, 1.18], [0.066, 0.062, 0.045]),
    ];
    return (x, y, z) => {
      let d = S.smin(leg(x, y, z), paw(x, y, z), 0.1);
      for (const p of pads) d = S.smin(d, p(x, y, z), 0.015);
      return d;
    };
  });      // small round feet
  var bearParts = { body, feet };   // (for the leg bones: which parts of each sculpt are leg)
  // slim arms: from the shoulder down along his side, curving forward so the round paw rests on his lower tummy
  // soft arms that curl gradually along their whole length (no single elbow): from the shoulder,
  // down his side, round to the front, ending in a slightly plumper paw beside the mug
  const arms = [-1, 1].map(s => S.softTube(
    [[s * 0.96, 1.46, 0.11], [s * 1.02, 1.28, 0.38], [s * 0.95, 1.1, 0.66], [s * 0.79, 1.0, 0.92], [s * 0.56, 0.99, 1.08]],   // sunk about half-way into his side
    [0.2, 0.22, 0.23, 0.24, 0.25], 14));
  const min2 = (f, x, y, z) => Math.min(f[0](x, y, z), f[1](x, y, z));
  // fur colour, with the round lighter belly patch on his lower tummy (soft edge)
  const fur = new THREE.Color(C.bear), belly = new THREE.Color(C.belly), earC = new THREE.Color(C.bearEar);
  const paint = (x, y, z) => {
    const e = (x / 0.52) ** 2 + ((y - 1.0) / 0.45) ** 2;   // smaller patch, so it reads well when his arms lift
    let t = z > 0.3 ? 1 - Math.min(Math.max((e - 0.9) / 0.1, 0), 1) : 0;
    t *= Math.min(Math.max(1 - body(x, y, z) / 0.03, 0), 1);   // only on the tummy itself, not the arms or feet
    t = t * t * (3 - 2 * t);
    let c = [fur.r + (belly.r - fur.r) * t, fur.g + (belly.g - fur.g) * t, fur.b + (belly.b - fur.b) * t];
    // paw pads on his soles, in the same orange as his inner ears: one big pad and three little toe beans
    if (z > 1.02) {
      const px = Math.abs(x) - 0.58;
      const blob = (cx, cy, rx, ry) => { const e = ((px - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; const v = 1 - Math.min(Math.max((e - 0.8) / 0.2, 0), 1); return v * v * (3 - 2 * v); };
      const p = Math.max(blob(0, 0.26, 0.17, 0.12), blob(-0.14, 0.43, 0.065, 0.06), blob(0, 0.47, 0.065, 0.06), blob(0.14, 0.43, 0.065, 0.06));
      const e3 = [earC.r, earC.g, earC.b];
      c = c.map((v, i) => v + (e3[i] - v) * p);
    }
    return c;
  };
  // Sculpt him with his arms at several heights, so every pose is a clean, properly blended surface.
  const bearBuild = (armsAt, toRest, stretch) => {
    const sdf = (x, y, z) => {
      const b = body(x, y, z);
      const rest = S.smin(S.smin(S.smin(b, min2(ears, x, y, z), 0.07), tail(x, y, z), 0.06), min2(feet, x, y, z), 0.14);
      // the arm melts into his body along its whole length (no seam), easing off near the paw so it stays round
      let k;
      if (stretch && !(stretch.only && (x < 0 ? -1 : 1) !== stretch.only)) {   // arms up and away from the body: melt in only at the shoulder
        const r = toRest(x, y, z), toShoulder = Math.hypot(Math.abs(r[0]) - 0.96, r[1] - 1.46, r[2] - 0.11);
        k = 0.14 * Math.min(Math.max(1 - (toShoulder - 0.2) / 0.3, 0), 1);
      } else {
        const toPaw = Math.hypot(Math.abs(x) - 0.56, y - 0.99, z - 1.08);
        k = 0.16 * Math.min(Math.max((toPaw - 0.18) / 0.3, 0), 1);
      }
      const a = armsAt(arms, x, y, z);
      const withArms = k > 1e-4 ? S.smin(b, a, k) : Math.min(b, a);   // melts in at the shoulder only
      return Math.min(rest, withArms);
    };
    return S.sculpt(sdf, stretch ? [[-2.4, -0.15, -1.15], [2.4, 3.4, 1.65]] : [[-1.6, -0.15, -1.15], [1.6, 2.95, 1.65]], 0.028, () => 0, paint);
  };
  const bearMat = plushMaterial(0xffffff, 0, true, true, C.bear);
  var bearPoses = S.poses(BEAR_ARM_LIFT, BEAR_PIVOT, bearBuild, bearMat, bearBody);
  // the stretch poses are sculpted after everything else (see the end of the characters)
  var makeBearStretch = () => S.poses(0, BEAR_PIVOT, bearBuild, bearMat, bearBody, 0, BEAR_STRETCH);
  var makeBearWave = () => S.poses(0, BEAR_PIVOT, bearBuild, bearMat, bearBody, 0, BEAR_WAVE);
  var makeBearTap = () => S.poses(0, BEAR_PIVOT, bearBuild, bearMat, bearBody, 0, BEAR_TAP);
  addFuzz(bearPoses, 0xffffff, 0.055, 210, true);
}
// Face, placed on the surface: eyes fairly high and wide, a round cream snout just below.
const fz = (x, y) => bearFrontZ(x, y) + FUR_LIFT;
for (const s of [-1, 1]) furBlob(C.bearEar, [s * 0.64, 2.53, 0.13 + FUR_LIFT], [0.16, 0.16, 0.04], bearBody, SHORTFUR);   // inner ear
furBlob(C.cream, [0, 1.98, fz(0, 1.98) - 0.05], [0.28, 0.26, 0.17], bearBody, SHORTFUR);   // snout
solid(M.black, [0, 2.09, fz(0, 1.98) + 0.1], [0.09, 0.065, 0.05], bearBody);                // nose
{ const m = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 8), M.mouth);
  m.position.set(0, 1.97, fz(0, 1.98) + 0.115); m.rotation.x = 0.25; bearBody.add(m); var bearMouthLine = m; }      // mouth line
const bearYawn = solid(M.mouth, [0, 1.9, fz(0, 1.9) + 0.105], [0.075, 0.1, 0.04], bearBody);   // big round yawn
bearYawn.visible = false;
const EYE = { x: 0.37, y: 2.15 };
const bearEyes = [-1, 1].map(s => solid(M.black, [s * EYE.x, EYE.y, fz(EYE.x, EYE.y)], [0.065, 0.065, 0.045], bearBody));
// closed eyes are little arcs, as on the expression sheet: ∩ = happy (sipping), ∪ = sleepy (blinking)
function eyeArc(s, happy) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 10, 28, Math.PI), M.black);
  m.position.set(s * EYE.x, EYE.y + (happy ? -0.03 : 0.03), fz(EYE.x, EYE.y) + 0.01);
  m.rotation.set(0, s * 0.42, happy ? 0 : Math.PI);
  m.visible = false; bearBody.add(m); return m;
}
const bearHappy = [-1, 1].map(s => eyeArc(s, true)), bearSleepy = [-1, 1].map(s => eyeArc(s, false));

// The mug rides along with the arms, held between his paws.
const bearArms = new THREE.Group();
bearArms.position.set(...BEAR_PIVOT);
bearBody.add(bearArms);
const BA = (p) => [p[0] - BEAR_PIVOT[0], p[1] - BEAR_PIVOT[1], p[2] - BEAR_PIVOT[2]];
const bearMug = mug(0.25, 0.46, bearArms);
const MUG_TILT = 0.22;   // tipped a little towards us so you can see the coffee
bearMug.position.set(...BA([0, 1.04, 1.24]));

// =====================================================================
const EAR = { value: new THREE.Vector3() };   // Nom's ears lagging behind his head (set every frame in pose)
// Alien (pink, about half the bear's size: round bean body, paddle ears,
// big flat eyes looking inward, a downward-pointing mouth with two yellow teeth)
// =====================================================================
const alien = new THREE.Group();
alien.position.set(-1.64, 0, 0.75);   // a little gap so it doesn't press into the bear's arm
alien.scale.setScalar(0.85);   // about half his height, ears reaching his eyes
scene.add(alien);
const nomBlob = groundShadow(1.8, 1.3, alien); nomBlob.position.z = 0.15;
// The face, arms, Greg and costume follow the upper-body turn. The seat
// and mug stay in the base frame.
const alienTwist = new THREE.Group();
alien.add(alienTwist);
const alienBody = new THREE.Group();
alienTwist.add(alienBody);
// One soft body: tube ears, feet and arms all melt smoothly into it.
const ALI_PIVOT = [0, 0.84, 0.05];   // the arms swing from here when it drinks
const ALIEN_ARM_LIFT = 0.8;   // enough to bring the mug up to its mouth
// strumming the ukulele: the arm nearest Barry swings down and up
const NOM_STRUM = [0.05, 0.4].map(lift => ({ lift, sx: 0.5, only: 1 }));
const NOM_WAVE = [[2.0, 0.25], [2.0, 0.75]].map(([lift, spread]) => ({ lift, spread, sx: 0.5, only: -1 }));   // waving with its outside arm
const NOM_STRETCH = [[0.5, 0.2], [1.0, 0.45], [1.4, 0.65], [1.7, 0.8]].map(([lift, spread]) => ({ lift, spread, sx: 0.5 }));   // arms up beside its head
{
  const body = S.lathe([[0, 0], [0.52, 0.0], [0.64, 0.08], [0.69, 0.3], [0.7, 0.58], [0.69, 0.8], [0.647, 1.106], [0.55, 1.292], [0.4, 1.439], [0.233, 1.526], [0.071, 1.563], [0, 1.566]], 1, 0.5);   // soft round dome; slim front-to-back, like a cushion
  var alienFrontZ = (x, y) => { for (let z = 1.2; z > 0; z -= 0.003) if (body(x, y, z) < 0) return z; return 0; };
  const ears = [-1, 1].map(s => {
    const th = -s * 0.12;                      // leaning a little outwards
    return S.tube([s * 0.27 - Math.sin(th) * 0.22, 1.32 + Math.cos(th) * 0.22, -0.04], 0.22, 0.74, th, 0.7);
  });
  // Thick stubby legs ending in round paws that point forward (same build as the bear's).
  const feet = [-1, 1].map(s => {
    const leg = S.roundCone([s * 0.31, 0.32, 0.08], [s * 0.35, 0.23, 0.36], 0.26, 0.24);
    const paw = S.ellipsoid([s * 0.35, 0.21, 0.46], [0.27, 0.22, 0.17]);
    return (x, y, z) => S.smin(leg(x, y, z), paw(x, y, z), 0.07);
  });
  var nomParts = { body, feet };   // (for the leg bones: which parts of each sculpt are leg)
  // Soft arms that curl gradually round its sides (no elbow), sunk about half-way into the body,
  // ending in round paws that hold the mug.
  const ARM_END = [0.33, 0.46, 0.43];
  const arms = [-1, 1].map(s => S.softTube(
    [[s * 0.5, 0.84, 0.05], [s * 0.54, 0.7, 0.17], [s * 0.5, 0.57, 0.27], [s * 0.42, 0.49, 0.36], [s * ARM_END[0], ARM_END[1], ARM_END[2]]],   // kept inside the body's outline
    [0.12, 0.13, 0.135, 0.14, 0.15], 12));
  const min2 = (f, x, y, z) => Math.min(f[0](x, y, z), f[1](x, y, z));
  const alienBuild = (armsAt, toRest, stretch) => {
    const sdf = (x, y, z) => {
      const b = body(x, y, z);
      const withFeet = S.smin(S.smin(b, min2(ears, x, y, z), 0.07), min2(feet, x, y, z), 0.09);
      // the arm melts into the body along its whole length, easing off near the paw so it stays round
      let k;
      if (stretch && !(stretch.only && (x < 0 ? -1 : 1) !== stretch.only)) {   // arms up: melt in only at the shoulder
        const r = toRest(x, y, z), toShoulder = Math.hypot(Math.abs(r[0]) - 0.5, r[1] - 0.84, r[2] - 0.05);
        k = 0.09 * Math.min(Math.max(1 - (toShoulder - 0.1) / 0.18, 0), 1);
      } else {
        const toPaw = Math.hypot(Math.abs(x) - ARM_END[0], y - ARM_END[1], z - ARM_END[2]);
        k = 0.1 * Math.min(Math.max((toPaw - 0.11) / 0.2, 0), 1);
      }
      const a = armsAt(arms, x, y, z);
      const withArms = k > 1e-4 ? S.smin(b, a, k) : Math.min(b, a);
      return Math.min(withFeet, withArms);
    };
    return S.sculpt(sdf, stretch ? [[-1.2, -0.15, -0.6], [1.2, 2.55, 0.85]] : [[-0.95, -0.15, -0.6], [0.95, 2.55, 0.85]], 0.02, () => 0);
  };
  const alienMat = plushMaterial(C.alien, 0, true);
  // floppy ears: the top of each ear bends with EAR (x: sideways, y: splaying outwards), more towards the tip
  { const prev = alienMat.onBeforeCompile, prevKey = alienMat.customProgramCacheKey;
    alienMat.onBeforeCompile = (sh, r) => { prev && prev.call(alienMat, sh, r); sh.uniforms.uEar = EAR;
      sh.vertexShader = 'uniform vec3 uEar;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { float k = clamp((transformed.y - 1.5) / 0.75, 0.0, 1.0); k *= k;
          transformed.x += (uEar.x + sign(transformed.x) * uEar.y) * k; transformed.z += uEar.z * k; }`); };
    alienMat.customProgramCacheKey = () => (prevKey ? prevKey.call(alienMat) : '') + '-ears'; }
  var alienPoses = S.poses(ALIEN_ARM_LIFT, ALI_PIVOT, alienBuild, alienMat, alienBody);
  var makeNomStretch = () => S.poses(0, ALI_PIVOT, alienBuild, alienMat, alienBody, 0, NOM_STRETCH);
  var makeNomWave = () => S.poses(0, ALI_PIVOT, alienBuild, alienMat, alienBody, 0, NOM_WAVE);
  var makeNomStrum = () => S.poses(0, ALI_PIVOT, alienBuild, alienMat, alienBody, 0, NOM_STRUM);
  addFuzz(alienPoses, C.alien, 0.045, 230, false);
}

// Eyes: big flat discs that follow the curve of the face, small pupils turned inward.
const EYE_R = 0.218;
const alienEyes = [-1, 1].map(s => {
  const e = new THREE.Group();
  e.position.set(s * 0.275, 1.1, alienFrontZ(0.275, 1.1) - 0.015 + FUR_LIFT * 0.6);   // set into the face
  e.rotation.set(-0.12, s * 0.3, 0, 'YXZ');   // follow the curve of the face
  alienBody.add(e);
  const white = solid(M.white, [0, 0, 0], [EYE_R, EYE_R, 0.055], e);
  const pupil = solid(M.black, [0, 0, 0], [0.048, 0.048, 0.012], e);
  // closed eyes: a little dark arc on the pink, like the bear's (∪ sleepy for blinks, ∩ happy while sipping)
  const arc = (happy) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 10, 28, Math.PI), M.black);
    m.position.set(0, happy ? -0.04 : 0.03, 0.01);
    m.rotation.z = happy ? 0 : Math.PI; m.visible = false; e.add(m); return m;
  };
  return { white, pupil, s, sleepy: arc(false), happy: arc(true) };
});
function placePupil(p, px, py) {
  p.position.set(px, py, 0.055 * Math.sqrt(Math.max(0, 1 - (px * px + py * py) / (EYE_R * EYE_R))) + 0.003);
}

// Mouth: a rounded, downward-pointing black shape tucked right under the eyes.
const mouthOpen = new THREE.Group(); alienBody.add(mouthOpen);
{
  const sh = new THREE.Shape();
  sh.moveTo(-0.125, 0.08);
  sh.quadraticCurveTo(0, 0.1, 0.125, 0.08);
  sh.bezierCurveTo(0.145, 0.0, 0.06, -0.1, 0, -0.1);
  sh.bezierCurveTo(-0.06, -0.1, -0.145, 0.0, -0.125, 0.08);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.014, bevelSegments: 4, curveSegments: 24 });
  const m = new THREE.Mesh(g, M.mouth);
  m.scale.set(0.92, 0.8, 1);   // a little wider
  m.position.set(0, 0.87, alienFrontZ(0, 0.87) - 0.02 + FUR_LIFT * 1.1);
  mouthOpen.add(m);
}
for (const s of [-1, 1]) {
  const t = new THREE.Mesh(new RoundedBoxGeometry(0.034, 0.046, 0.02, 3, 0.007), M.tooth);
  t.position.set(s * 0.02, 0.915, alienFrontZ(0, 0.915) + 0.025 + FUR_LIFT * 1.1); mouthOpen.add(t);
}
// Other mouth shapes for its expressions: a closed, contented smile and a small surprised "o".
const mouthSmile = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 10, 32, Math.PI), M.mouth);
mouthSmile.rotation.z = Math.PI;                       // curve downward = a smile
mouthSmile.position.set(0, 0.9, alienFrontZ(0, 0.9) + 0.005 + FUR_LIFT * 1.1);
mouthSmile.visible = false; alienBody.add(mouthSmile);
// The fallback smile is a half torus rotated by π, so local +Y points down.
for (const side of [-1, 1]) {
  const tooth = mouthOpen.children[1].clone();
  tooth.position.set(side*.022, .093, .022);
  mouthSmile.add(tooth);
}
const mouthO = solid(M.mouth, [0, 0.86, alienFrontZ(0, 0.86) + FUR_LIFT * 1.1], [0.045, 0.055, 0.02], alienBody);
mouthO.visible = false;
function setMouth(kind) { mouthOpen.visible = kind === 'open'; mouthSmile.visible = kind === 'smile'; mouthO.visible = kind === 'o'; }


// The mug rides along with the arms.
const alienArms = new THREE.Group();
alienArms.position.set(...ALI_PIVOT);
alienBody.add(alienArms);
const UA = (p) => [p[0] - ALI_PIVOT[0], p[1] - ALI_PIVOT[1], p[2] - ALI_PIVOT[2]];
const alienMug = mug(0.21, 0.42, alienArms);
alienMug.position.set(...UA([0, 0.44, 0.58]));

// Sculpted last, so the stored meshes for everything above stay in the same order.
const bearStretch = makeBearStretch();
bearStretch.meshes.forEach(m => (m.visible = false));

// =====================================================================
// Greg, Nom's plush crocodile (sculpted last too): big grin, cream jaw and belly, spots, a curly tail,
// wonky golden horns and a little bow. Lies across Nom's tummy when hugged, head towards Barry.
// =====================================================================
import { loadCast } from './cast.js';
let cast;
const croc = new THREE.Group();
alienBody.add(croc);
{
  const body = S.ellipsoid([-0.1, 0.02, 0], [0.37, 0.19, 0.19]);
  const head = S.ellipsoid([0.3, 0.19, 0], [0.27, 0.3, 0.22]);          // big round head
  const snout = S.ellipsoid([0.6, 0.11, 0], [0.31, 0.135, 0.175]);           // bulbous upper jaw
  const jaw = S.ellipsoid([0.52, -0.035, 0], [0.3, 0.075, 0.155]);       // cream lower jaw
  const tailPts = [[-0.4, 0.02, 0], [-0.6, 0.06, 0], [-0.76, 0.16, 0], [-0.84, 0.32, 0], [-0.8, 0.48, 0], [-0.68, 0.56, 0], [-0.56, 0.52, 0], [-0.53, 0.42, 0], [-0.6, 0.37, 0]];
  const tail = S.softTube(tailPts, [0.15, 0.13, 0.11, 0.095, 0.08, 0.068, 0.058, 0.05, 0.042], 10);   // rising into a big curl
  const legs = [[0.12, 1], [0.12, -1], [-0.3, 1], [-0.3, -1]].map(([x, s]) => {
    const leg = S.roundCone([x, -0.06, s * 0.12], [x + 0.03, -0.19, s * 0.15], 0.085, 0.08);
    const foot = S.ellipsoid([x + 0.06, -0.2, s * 0.15], [0.1, 0.055, 0.085]);
    return (X, Y, Z) => S.smin(leg(X, Y, Z), foot(X, Y, Z), 0.03);
  });
  const band = S.softTube([0, 1, 2, 3, 4, 5, 6].map(i => { const a = 0.25 + i * (Math.PI - 0.5) / 6; return [0.2, 0.17 + Math.sin(a) * 0.272, Math.cos(a) * 0.222]; }),
                          [0.045, 0.05, 0.052, 0.052, 0.052, 0.05, 0.045], 8);
  const hornUp = S.softTube([[0.22, 0.4, 0.06], [0.23, 0.56, 0.07], [0.19, 0.7, 0.06], [0.11, 0.78, 0.04]], [0.065, 0.058, 0.046, 0.033], 10);      // tall one, curving back
  const hornBack = S.softTube([[0.17, 0.4, -0.08], [0.06, 0.5, -0.1], [-0.08, 0.53, -0.1], [-0.2, 0.49, -0.08]], [0.062, 0.054, 0.044, 0.032], 10);  // the wonky one, swept back
  const gold = (x, y, z) => Math.min(band(x, y, z), hornUp(x, y, z), hornBack(x, y, z));
  const sdf = (x, y, z) => {
    let d = S.smin(body(x, y, z), head(x, y, z), 0.1);
    d = S.smin(d, snout(x, y, z), 0.08);
    d = S.smin(d, jaw(x, y, z), 0.04);
    d = S.smin(d, tail(x, y, z), 0.08);
    for (const l of legs) d = S.smin(d, l(x, y, z), 0.05);
    return S.smin(d, gold(x, y, z), 0.012);
  };
  const green = new THREE.Color(C.croc), cream = new THREE.Color(C.crocBelly), spotC = new THREE.Color(C.crocBack), goldC = new THREE.Color(C.crocGold);
  const spots = [[-0.02, 0.19, 0.08], [-0.16, 0.2, 0.06], [-0.3, 0.18, 0.07], [-0.09, 0.13, 0.15], [-0.24, 0.12, 0.15], [-0.4, 0.13, 0.12],
                 [0.04, 0.2, -0.06], [-0.2, 0.2, -0.07]];
  const paint = (x, y, z) => {
    if (gold(x, y, z) < 0.012) return [goldC.r, goldC.g, goldC.b];
    let k = 0;
    if (x > 0.3) k = smooth01((0.0 - y) / 0.02);                                   // cream lower jaw
    else if (x > -0.45 && y > -0.13) k = smooth01((-0.06 - y) / 0.03);             // cream stripe along the belly
    if (x < -0.42) k = Math.max(k, smooth01((0.2 - Math.hypot(x + 0.68, y - 0.34)) / 0.03), smooth01((0.0 - y) / 0.03));   // inside the tail curl
    let col = [green.r + (cream.r - green.r) * k, green.g + (cream.g - green.g) * k, green.b + (cream.b - green.b) * k];
    for (const [sx, sy, sz] of spots) if (Math.hypot(x - sx, y - sy, z - sz) < 0.052) col = [spotC.r, spotC.g, spotC.b];
    return col;
  };
  const mesh = new THREE.Mesh(S.sculpt(sdf, [[-1.02, -0.3, -0.32], [0.96, 0.88, 0.32]], 0.014, () => 0, paint), plushMaterial(0xffffff, 0, true, true, C.croc));
  croc.add(mesh);
  // where the near side's surface is, so face details sit right on it
  const side = (x, y) => { for (let z = 0.4; z > -0.1; z -= 0.003) if (sdf(x, y, z) < 0) return z; return 0; };
  // big glossy eyes with a white glint, close together on top of the head
  for (const [ex, ez] of [[0.44, 0.12], [0.43, -0.04]]) {
    const ey = 0.33;
    solid(M.black, [ex, ey, ez], [0.08, 0.085, 0.07], croc);
    solid(M.white, [ex + 0.035, ey + 0.04, ez + 0.06], [0.02, 0.02, 0.01], croc);
  }
  for (const nz of [0.05, -0.04]) solid(M.black, [0.82, 0.205, nz], [0.022, 0.018, 0.02], croc);   // nostrils
  // a wide grin: from the tip of the snout back, rising at the corner of the mouth
  const grinPts = [[0.87, 0.04], [0.77, 0.01], [0.65, 0.0], [0.53, 0.005], [0.42, 0.035], [0.34, 0.09]];
  const curve = new THREE.CatmullRomCurve3(grinPts.map(([x, y]) => new THREE.Vector3(x, y, side(x, y) + 0.004)));
  croc.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.011, 6), M.mouth));
  const toothMat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_BANDS.cel });
  for (let i = 0; i < 7; i++) {
    const p = curve.getPoint(0.06 + i * 0.12);
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.021, 0.045, 10), toothMat);
    tooth.position.set(p.x, p.y - 0.026, side(p.x, p.y - 0.026) + 0.003); tooth.rotation.z = Math.PI; croc.add(tooth);
  }
  // a little brown bow on its chest
  const bowMat = new THREE.MeshToonMaterial({ color: C.bow, gradientMap: TOON_BANDS.cel });
  const bow = new THREE.Group(); bow.position.set(0.2, -0.07, side(0.2, -0.07) + 0.012); bow.rotation.y = 0.25; croc.add(bow);
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.013, 8, 20), bowMat); loop.position.set(s * 0.045, 0.008, 0); loop.scale.set(1, 0.7, 1); bow.add(loop);
    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 6), bowMat); end.position.set(s * 0.024, -0.045, 0); end.rotation.z = s * 0.45; bow.add(end);
  }
  bow.add(new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), bowMat));
}
croc.visible = false;
const originalGreg = croc.children.slice();
const nomStretch = makeNomStretch();          // sculpted after Greg, so the stored order stays the same
nomStretch.meshes.forEach(m => (m.visible = false));
const nomWave = makeNomWave(), bearWave = makeBearWave();   // waving hello (sculpted last)
nomWave.meshes.forEach(m => (m.visible = false)); bearWave.meshes.forEach(m => (m.visible = false));
const nomStrum = makeNomStrum(), bearTap = makeBearTap();   // playing in the band (sculpted last)

// =====================================================================
// Puedco: a small pale-pink plush pig in a black crew-neck T-shirt, the third buddy (a surprise visitor).
// Hungry, clumsy, kind. Built from photos of the real one: a big round head that runs straight into a pear-shaped body
// (no neck), a big plain snout, tiny black stitched eyes set wide, pointed ears that flop forward, stubby arms sticking out
// of the sleeves, two stubby feet forward and a straight pointed tail. Sculpted after everything else, so the stored
// meshes stay in order. Test on his own: ?puedco (&turn=degrees).
// =====================================================================
const puedco = new THREE.Group(); scene.add(puedco);
const knitMotion = {value:new THREE.Vector2()};
const PIG_SWEATER = { value: 0 };   // (1: his Christmas sweater)
const puedcoBody = new THREE.Group(); puedco.add(puedcoBody);
const puedcoBlob = groundShadow(1.5, 1.35, puedco); puedcoBlob.position.z = 0.15;   // (reaching out past his feet)
for (const [w, d, z] of [[1.15, 0.95, -0.12], [0.95, 0.7, -0.2], [0.75, 0.42, -0.3]]) { const c = groundShadow(w, d, puedcoBlob); c.rotation.x = 0; c.position.set(0, z, 0.001); }   // (darker right under him, so he sits on the floor)
{
  // Shapes traced from the reference sheet's flat drawing (its front and side outlines, 1.6 high from feet to crown): an egg of a
  // body, widest and deepest at the belly and hips, narrowing to sloping shoulders, its belly bulging forward and its bottom
  // rounding off behind; a head 4/5 as wide as the body on top.
  const belly = S.ellipsoid([0, 0.43, 0.02], [0.5, 0.5, 0.44]);
  const chest = S.ellipsoid([0, 0.8, -0.01], [0.5, 0.3, 0.36]);   // (as wide as the belly: the tee is a broad band, sleeves standing out past it)
  const head = S.ellipsoid([0, 1.42, 0.0], [0.48, 0.43, 0.45]);   // (big and round: plush-toy cute)
  const body = (x, y, z) => S.smin(S.smin(belly(x, y, z), chest(x, y, z), 0.12), head(x, y, z), 0.06);
  var pigFrontZ = (x, y) => { for (let z = 1.2; z > 0; z -= 0.003) if (body(x, y, z) < 0) return z; return 0; };
  const SNOUT = [0, 1.3, pigFrontZ(0, 1.3) + 0.035];
  const snout = S.ellipsoid(SNOUT, [0.2, 0.16, 0.14]);   // (big and flat-fronted: half the width of his face)
  // big round ears cupped forward on the top corners of the head (about 2/5 its width), tilting outwards: a thick disc with a
  // hollow scooped out of its front
  // soft floppy ears, set lower on the sides of the head: a thin cupped flap tilting out and drooping forward, its hollow
  // (the inside, facing forward) rosy like the front of the snout
  const earLocal = [-1, 1].map(s => {
    const c = [s * 0.44, 1.66, -0.02], t = s * 0.6, ct = Math.cos(t), st = Math.sin(t), yw = s * 0.85, cy = Math.cos(yw), sy = Math.sin(yw), p = 0.35, cp = Math.cos(p), sp = Math.sin(p);
    return (x, y, z) => {   // (tilted out, turned to face forward and out, and tipped forward so the top droops)
      const dx = x - c[0], dy = y - c[1], dz = z - c[2], rx = dx * cy - dz * sy, rz = dx * sy + dz * cy;
      const u = rx * ct + dy * st, v = -rx * st + dy * ct;
      return [u, v * cp - rz * sp, v * sp + rz * cp];
    };
  });
  const earDisc = S.ellipsoid([0, 0.04, 0], [0.17, 0.19, 0.06]), earHollow = S.ellipsoid([0, 0.01, 0.05], [0.13, 0.16, 0.055]);
  const ears = earLocal.map(L => (x, y, z) => { const [u, v, w] = L(x, y, z); return Math.max(earDisc(u, v, w), -earHollow(u, v, w)); });
  const earInside = (x, y, z) => Math.min(...earLocal.map(L => { const [u, v, w] = L(x, y, z); return earHollow(u, v, w); }));
  const feet = [-1, 1].map(s => {
    const leg = S.roundCone([s * 0.22, 0.18, 0.12], [s * 0.28, 0.15, 0.36], 0.17, 0.16);   // (chubby stubby legs, turned out a little,
    const paw = S.ellipsoid([s * 0.3, 0.16, 0.42], [0.18, 0.16, 0.15]);                      //  ending in round feet with soft soles)
    return (x, y, z) => S.smin(leg(x, y, z), paw(x, y, z), 0.05);
  });
  var PIG_SHOULDER = [0.44, 0.86, 0.02];   // (out at the corner of the shoulder, so a raised arm stays on the outside)
  // the T-shirt is thick padded fabric: a rolled collar standing up round his neck, a rolled hem, and short tube sleeves
  // (all solid, in black) with big stubby arms coming out of them, pointing out and a little forward and down
  const arms = [-1, 1].map(s => S.roundCone([s * 0.36, 0.82, 0.02], [s * 0.56, 0.73, 0.15], 0.135, 0.135));
  const sleeves = [-1, 1].map(s => S.roundCone([s * 0.3, 0.86, -0.01], [s * 0.45, 0.8, 0.09], 0.175, 0.17));
  const ring = (y0, R, D, r) => (x, y, z) => Math.hypot(Math.hypot(x, z * R / D) - R, y - y0) - r;   // (a rolled band round the body)
  const collar = ring(1.02, 0.31, 0.29, 0.05), hem = ring(0.5, 0.5, 0.44, 0.035);
  const TEE_TOP = 1.02, TEE_HEM = 0.5;
  const tail = S.roundCone([0, 0.38, -0.38], [0, 0.28, -0.76], 0.075, 0.02);   // straight and pointed
  const min2 = (f, x, y, z) => Math.min(f[0](x, y, z), f[1](x, y, z));
  const shirtBody = (x, y, z) => smooth01((y - TEE_HEM) / 0.015) * smooth01((TEE_TOP - y) / 0.015);
  const cloth = (x, y, z) => Math.min(collar(x, y, z), hem(x, y, z));
  const sdf = (x, y, z) => {
    const b = body(x, y, z);
    let d = S.smin(S.smin(S.smin(b, min2(ears, x, y, z), 0.04), snout(x, y, z), 0.1), tail(x, y, z), 0.04);
    d = S.smin(d, min2(feet, x, y, z), 0.07);
    return Math.max(Math.min(S.smin(d - 0.025 * shirtBody(x, y, z), cloth(x, y, z), 0.03), d), -y);   // (sat flat on the floor, squashed a little underneath)
  };
  const cEarIn = new THREE.Color(0xd97887), cPig = new THREE.Color(C.pig), cSnout = new THREE.Color(C.pigSnout), cEar = new THREE.Color(C.pigEar), cShirt = new THREE.Color(C.pigShirt);
  const paint = (x, y, z) => {
    const a = 1, cl = cloth(x, y, z);
    let c = cPig.clone();
    const sole = Math.min(Math.hypot((x - 0.3) / 0.11, (y - 0.16) / 0.1), Math.hypot((x + 0.3) / 0.11, (y - 0.16) / 0.1));
    if (z > 0.5) c.lerp(cSnout, smooth01((1 - sole) / 0.25));   // (a rosy pad on each sole)
    if (snout(x, y, z) < 0.05) c.lerp(cSnout, smooth01((0.05 - snout(x, y, z)) / 0.04) * smooth01((z - SNOUT[2] - 0.07) / 0.03));   // (only the flat front of the snout is rosier)
    else if (min2(ears, x, y, z) < 0.02) c.lerp(cEarIn, smooth01((0.025 - earInside(x, y, z)) / 0.03));   // (the inside of the cup, rosy like the snout)
    const tee = Math.max(smooth01((0.02 - cl) / 0.015), shirtBody(x, y, z) * smooth01((a - cl + 0.01) / 0.02)) * smooth01((min2(feet, x, y, z) - 0.01) / 0.02);
    c.lerp(cShirt, tee);   // (a soft edge, so the hem doesn't come out jagged)
    c.multiplyScalar(0.72 + 0.28 * smooth01((y - 0.02) / 0.16));   // (shaded where he meets the floor, so he sits on it)
    return [c.r, c.g, c.b];
  };
  const pigMesh = new THREE.Mesh(S.sculpt(sdf, [[-0.85, -0.1, -0.9], [0.85, 2.0, 0.8]], 0.014, () => 0, paint), plushMaterial(0xffffff, 0, true, true, C.pig));
  pigMesh.castShadow = pigMesh.receiveShadow = true; puedcoBody.add(pigMesh);
  // over Christmas his black tee becomes an ugly Christmas sweater: wherever the tee's black is painted, a red knit with a white
  // zig-zag band, a green band of white dots, little snowflakes and a white trim (patterned by position, so it's the same on
  // every piece of him: body, sleeves and holding arms)
  pigMesh.material = pigMesh.material.clone();
  pigMesh.material.onBeforeCompile = (sh) => {
    sh.uniforms.uSweater = PIG_SWEATER;
    sh.uniforms.uKnitMotion = knitMotion;
    sh.vertexShader = 'uniform float uSweater; uniform vec2 uKnitMotion; varying vec3 vKnit;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vKnit = position;
        if (uSweater > .5) {
          // Knit stretches with the skinned surface. Bunch the hem at
          // the waist and draw it up towards the lifting shoulder.
          float waist = smoothstep(.32,.44,position.y)*(1.-smoothstep(.72,1.,position.y));
          float lift = max(0., uKnitMotion.x+uKnitMotion.y*position.x);
          transformed.y += waist*.068*lift;
          transformed.xz *= 1.+waist*(.024-.045*lift);
        }`);
    sh.fragmentShader = 'uniform float uSweater; varying vec3 vKnit;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      bool below = vKnit.y > 0.37 && vKnit.y < 0.53 && abs(vKnit.x) < 0.56 && !(vKnit.z < -0.43 && abs(vKnit.x) < 0.1);   // (the sweater is longer than the tee: down to just above his legs, a level hem; not his tail)
      if (uSweater > 0.5 && (dot(diffuseColor.rgb, vec3(0.33)) < 0.03 || below)) {
        vec3 red = vec3(0.42, 0.012, 0.03), green = vec3(0.02, 0.17, 0.05), white = vec3(0.92, 0.9, 0.86);
        float y = vKnit.y, a = atan(vKnit.x, vKnit.z) * 0.62, xs = abs(vKnit.x) > 0.5 ? vKnit.z * 3.0 : a;   // (round the body; along the sleeves)
        vec3 c = red;
        if (abs(y - 0.84) < 0.055) { c = green; if (length(vec2(fract(xs * 2.2) - 0.5, (y - 0.84) / 0.11 * 0.9)) < 0.22) c = white; }   // green band, white dots
        float zig = 0.68 + 0.035 * abs(fract(xs * 3.0) * 2.0 - 1.0);
        if (abs(y - zig) < 0.018) c = white;                                                                   // white zig-zag
        vec2 f = vec2((fract(xs * 1.4 + 0.25) - 0.5) * 0.71, y - 0.555);   // (a row of snowflakes: six arms and a dot)
        float fr = length(f), fa = atan(f.y, f.x);
        if (fr < 0.045 && (abs(sin(fa * 3.0)) < 0.28 + 0.004 / max(fr, 0.002) || fr < 0.01)) c = white;
        if (y < 0.425 || y > 1.0) c = white * 0.95;                                                               // white ribbing at the hem and collar
        float rib = .5+.5*cos(135.*xs);
        float edge = 1.-smoothstep(.42,.45,y)+smoothstep(.98,1.01,y);
        diffuseColor.rgb = c * (1.-.13*edge*rib);
      }`);
  };
  pigMesh.material.customProgramCacheKey = () => 'pig-sweater';
  // his legs: the same leg bones as Nom's and Barry's (legRig), so he can get up on his feet to stretch, and walk in and out
  pigMesh.userData.armDist = () => 1;
  var pigPoses = { meshes: [pigMesh] }, pigMaterial = pigMesh.material;   // (the rig, if it loads, takes over this material: see installCast)   // (his arms are separate pieces, so nothing on this sculpt is arm)
  var pigLegs = legRig({ body: puedcoBody, mover: puedco, parts: { body, feet }, hips: [[-0.22, 0.27, 0.06], [0.22, 0.27, 0.06]], angle: 1.3,
                         roundBottom: body, blend: 0.07, lower: 0.52, riseBox: [[0, -0.2, -0.1], [0.5, 0.5, 0.6], 0.02], poseSets: [pigPoses] });
  // each arm in its sleeve is its own piece, swinging from the shoulder (so he can stretch, wave and cheer)
  var pigArms = [-1, 1].map((s, i) => {
    const pivot = new THREE.Group(); pivot.position.set(s * PIG_SHOULDER[0], PIG_SHOULDER[1], PIG_SHOULDER[2]); puedcoBody.add(pivot);
    const asdf = (x, y, z) => Math.min(S.smin(arms[i](x, y, z), sleeves[i](x, y, z), 0.02), sleeves[i](x, y, z));
    const apaint = (x, y, z) => { const c = cPig.clone().lerp(cShirt, smooth01((arms[i](x, y, z) - sleeves[i](x, y, z) + 0.005) / 0.01)); return [c.r, c.g, c.b]; };
    const lo = [s < 0 ? -0.8 : 0.1, 0.5, -0.3], hi = [s < 0 ? -0.1 : 0.8, 1.1, 0.4];
    const m = new THREE.Mesh(S.sculpt(asdf, [lo, hi], 0.012, () => 0, apaint), pigMesh.material);
    m.castShadow = m.receiveShadow = true; m.position.set(-s * PIG_SHOULDER[0], -PIG_SHOULDER[1], -PIG_SHOULDER[2]); pivot.add(m);
    return pivot;
  });
  // a second pair of arms for holding his bubble tea: curving forward out of the sleeves round to the front, paws gripping
  // the cup's sides (shown instead of the stubby ones while he holds it; the cup rides with them, see pigTea)
  var pigHoldArms = [-1, 1].map((s, i) => {
    const pivot = new THREE.Group(); pivot.position.set(s * PIG_SHOULDER[0], PIG_SHOULDER[1], PIG_SHOULDER[2]); puedcoBody.add(pivot);
    const curl = S.softTube([[s * 0.38, 0.8, 0.04], [s * 0.42, 0.72, 0.23], [s * 0.31, 0.66, 0.44]], [0.12, 0.125, 0.13], 12);   // (short: just round to the cup's sides)
    const asdf = (x, y, z) => Math.min(S.smin(curl(x, y, z), sleeves[i](x, y, z), 0.02), sleeves[i](x, y, z));
    const apaint = (x, y, z) => { const c = cPig.clone().lerp(cShirt, smooth01((curl(x, y, z) - sleeves[i](x, y, z) + 0.005) / 0.01)); return [c.r, c.g, c.b]; };
    const lo = [s < 0 ? -0.75 : 0.02, 0.4, -0.3], hi = [s < 0 ? -0.02 : 0.75, 1.1, 0.8];
    const m = new THREE.Mesh(S.sculpt(asdf, [lo, hi], 0.012, () => 0, apaint), pigMesh.material);
    m.castShadow = m.receiveShadow = true; m.position.set(-s * PIG_SHOULDER[0], -PIG_SHOULDER[1], -PIG_SHOULDER[2]); pivot.add(m);
    pivot.visible = false; return pivot;
  });
  // tiny black stitched eyes, wide apart above the snout
  var pigEyes = [-1, 1].map(s => {   // (small round glossy eyes, wide apart just above the snout, each with a glint; they blink)
    const g = new THREE.Group(); g.position.set(s * 0.21, 1.47, pigFrontZ(0.21, 1.47) - 0.006); g.rotation.set(-0.25, s * 0.42, 0); puedcoBody.add(g);
    solid(M.black, [0, 0, 0], [0.045, 0.05, 0.022], g);
    solid(M.white, [s * -0.012, 0.018, 0.016], [0.013, 0.013, 0.006], g);
    return g;
  });
}
// Puedco's bubble tea: a clear cup of milk tea with tapioca pearls, a domed lid and a fat straw, held in both paws in front of
// his tummy (between sips he holds it; for a sip he lifts it up to his snout)
const pigTea = (() => {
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
  const pearls = [];
  const put = (x, y, z) => { const p = new THREE.Mesh(pearl, pearlMat); pearls.push(p); p.position.set(x, y, z); g.add(p); };
  for (let layer = 0; layer < 2; layer++) {   // (a heap on the bottom, two layers deep)
    const ring = r * 0.84 - pr * 1.05 - layer * 0.006, n = 8;
    for (let k = 0; k < n; k++) { const a = (k + layer * 0.5) / n * Math.PI * 2; put(Math.cos(a) * ring, bottom + pr * (1 + layer * 1.7), Math.sin(a) * ring); }
    put(0, bottom + pr * (1 + layer * 1.7), 0);
  }
  for (const [x, y, z] of [[0.35, 0.42, 0.5], [-0.45, 0.55, 0.3], [0.1, 0.7, -0.5]]) put(x * r, bottom + y * (top - bottom), z * r);   // (a few drifting up)
  // milk tea: a solid core in the middle and a see-through layer at the glass, so the pearls show in it
  const teaC = 0xcf9e6c, core = new THREE.CylinderGeometry(r * 0.52, r * 0.46, top - bottom, 24); core.translate(0, (top + bottom) / 2, 0);
  const milk = new THREE.Mesh(core, new THREE.MeshToonMaterial({ color:teaC,gradientMap:TOON_BANDS.cel }));
  g.add(milk);
  const teaGeo = new THREE.CylinderGeometry(r * 0.94, r * 0.83, top - bottom, 32); teaGeo.translate(0, (top + bottom) / 2, 0);
  const tea = new THREE.Mesh(teaGeo, new THREE.MeshToonMaterial({ color: teaC, gradientMap: TOON_BANDS.cel, transparent: true, opacity: 0.5, depthWrite: false }));
  tea.renderOrder = 2; g.add(tea);
  const surf = new THREE.Mesh(new THREE.CircleGeometry(r * 0.94, 32), new THREE.MeshToonMaterial({ color: 0xdcb487, gradientMap: TOON_BANDS.cel }));
  surf.rotation.x = -Math.PI / 2; surf.position.y = top; g.add(surf);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 10, 0, Math.PI * 2, 0, 0.6), sheen); lid.position.y = h / 2 - r * 0.82; lid.renderOrder = 3; g.add(lid);
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.17, r * 0.17, h * 1.25, 14), new THREE.MeshToonMaterial({ color: 0xe8607a, gradientMap: TOON_BANDS.cel }));
  straw.position.set(r * 0.05, h * 0.48, -r * 0.3); straw.rotation.set(-0.3, 0, -0.08); g.add(straw);   // (leaning back towards his snout)
  // Lower the tea and remove pearls as his visit passes. The last one rolls
  // away twice before it catches in the straw.
  g.userData.drink = (remaining, age, pull) => {
    for (const m of [milk, tea]) {
      m.scale.y = remaining;
      m.position.y = bottom*(1-remaining);
    }
    surf.position.y = bottom+(top-bottom)*remaining;
    pearls.forEach((p,i) => { p.visible = i < Math.ceil(remaining*pearls.length); });
    const last = pearls[0], caught = smooth((age-3.45)/.38);
    last.visible = age < 3.83;
    last.position.set((.135-.105*pull)*(1-caught)+.03*caught, bottom+pr+.59*caught, .09*pull-.13*caught);
    straw.rotation.z = -.08 + .14*pull;
  };
  puedcoBody.add(g); return g;
})();
const pigTeaPivot = new THREE.Group(); pigTeaPivot.position.set(0, PIG_SHOULDER[1], PIG_SHOULDER[2]); puedcoBody.add(pigTeaPivot);   // (turns with his holding arms)
const PIG_SIPS = sipSchedule(97531, 6, 30, 70);
// Puedco hums: every so often a happy little tune (about 7 s), swaying in time with his eyes shut, little notes floating up
const PIG_HUMS = sipSchedule(86420, 40, 50, 110), PIG_HUM_LEN = 7;

const PIG_TEA_HOLD = [0, 0.68 - 0.86, 0.6 - 0.02], PIG_TEA_FLOOR = [0.66, 0.2, 0.45];   // (the cup held, relative to the shoulders; set down)
const PIG_SCALE = 0.7, PIG_SPOT = [1.32, 0, 1.5], MOVIE_SPOT = [-0.12, 0, 2.3];   // about 2/3 of Nom's height, beside Barry on the right
puedco.scale.setScalar(PIG_SCALE); puedco.position.set(...PIG_SPOT); puedco.rotation.y = -0.5;
puedco.visible = false;
window.__puedco = puedco; window.__pigArms = pigArms; window.__pigTea = () => pigTea; window.__pigHold = () => ({ arms: pigHoldArms, pivot: pigTeaPivot, tea: pigTea, held: PIG_TEA_HOLD });
if (params.has('pigsize')) { puedco.visible = true; puedco.position.set(1.45, 0, 1.25); puedco.rotation.y = -0.45; }   // (test: next to them, for size)
if (params.has('puedco')) {   // (test: Puedco on his own, in the middle, bigger)
  bear.visible = alien.visible = false; puedco.visible = true;
  puedco.position.set(-0.45, 0, 0.3); puedco.scale.setScalar(1.75); window.__puedco = puedco;   // (turn him with __puedco.rotation.y)
}

// =====================================================================
// Oompha: the tiny CEO elephant of the house (Oompha Corp). Tough, firm, all about the bottom line; the others are terrified
// of him. Built from the user's character sheet: warm beige plush, big round ears, a trunk curling down, a knitted blue vest
// with cream stripes and ribbing, two gold buttons, a little bunny badge, stubby feet with pale soles and a pom-pom tail.
// About 12 cm tall in real life (a little bigger than Puedco). Sculpted last. Test on his own: ?oompha (turn with __oompha.rotation.y).
// =====================================================================
const oompha = new THREE.Group(); scene.add(oompha);
const oomphaBody = new THREE.Group(); oompha.add(oomphaBody);
const oomphaBlob = groundShadow(1.5, 1.3, oompha); oomphaBlob.position.z = 0.1;
{
  const cBody = new THREE.Color(0x8f8f97), cPale = new THREE.Color(0xb3b3ba), cBlue = new THREE.Color(0x4f6fb0), cCream = new THREE.Color(0xf3e2cb);
  const cSuit = new THREE.Color(0x2b3550), cLapel = new THREE.Color(0x384466), cShirt = new THREE.Color(0xf7f5f0);   // (navy suit jacket, worn open over the vest; white shirt cuffs)
  const belly = S.ellipsoid([0, 0.44, 0.02], [0.5, 0.46, 0.44]);
  const chest = S.ellipsoid([0, 0.76, 0.0], [0.44, 0.28, 0.37]);
  const head = S.ellipsoid([0, 1.24, 0.03], [0.42, 0.38, 0.4]);
  const body = (x, y, z) => S.smin(S.smin(belly(x, y, z), chest(x, y, z), 0.12), head(x, y, z), 0.08);
  var oomFrontZ = (x, y) => { for (let z = 1.2; z > 0; z -= 0.003) if (body(x, y, z) < 0) return z; return 0; };
  // big round ears: thick soft discs either side of the head, facing forward and a little out
  const ears = [-1, 1].map(s => {
    const c = [s * 0.5, 1.3, -0.06], yw = s * 0.35, cy = Math.cos(yw), sy = Math.sin(yw);
    const disc = S.ellipsoid([0, 0, 0], [0.36, 0.4, 0.07]);
    return (x, y, z) => { const dx = x - c[0], dz = z - c[2]; return disc(dx * cy - dz * sy, y - c[1], dx * sy + dz * cy); };
  });
  // the trunk: from the middle of the face, out and curling down over the top of the vest
  const trunk = S.softTube([[0, 1.24, 0.34], [0, 1.12, 0.45], [-0.01, 1.03, 0.5], [-0.05, 0.96, 0.52], [-0.11, 0.93, 0.53], [-0.16, 0.95, 0.52]], [0.1, 0.09, 0.08, 0.074, 0.072, 0.072], 16);   // (down the front of the face, the rounded tip curling to one side)
  const ARM_A = (s) => [s * 0.38, 0.72, 0.04], ARM_B = (s) => [s * 0.47, 0.56, 0.2];
  const arms = [-1, 1].map(s => S.roundCone(ARM_A(s), ARM_B(s), 0.15, 0.17));   // (round arms in suit sleeves; each its own piece, see oomArms)
  const feet = [-1, 1].map(s => {
    const leg = S.roundCone([s * 0.24, 0.17, 0.1], [s * 0.28, 0.15, 0.34], 0.18, 0.17);
    const paw = S.ellipsoid([s * 0.29, 0.16, 0.4], [0.19, 0.17, 0.15]);
    return (x, y, z) => S.smin(leg(x, y, z), paw(x, y, z), 0.05);
  });
  const tail = S.ellipsoid([0, 0.32, -0.46], [0.1, 0.1, 0.09]);
  const min2 = (f, x, y, z) => Math.min(f[0](x, y, z), f[1](x, y, z));
  // the knitted vest: on the body from under the chin to the hips (a little proud of it), rolled ribbing at neck and hem,
  // and over the tops of the arms as little cap sleeves
  const VEST_TOP = 0.92, VEST_HEM = 0.46;
  const ring = (y0, R, D, r) => (x, y, z) => Math.hypot(Math.hypot(x, z * R / D) - R, y - y0) - r;
  const hem = ring(VEST_HEM, 0.5, 0.44, 0.035), collar = (x, y, z) => Math.max(Math.abs(y - (VEST_TOP - 0.03)) - 0.03, body(x, y, z) - 0.03);   // (the neck ribbing is painted on)
  const vestBody = (x, y, z) => smooth01((y - VEST_HEM) / 0.015) * smooth01((VEST_TOP - y) / 0.015) * smooth01((0.04 - body(x, y, z)) / 0.02);
  // the suit jacket: over the shoulders, back and sides down to the hips, open at the front to show the vest, with lapels
  const JK_HEM = 0.36, JK_TOP = 1.0, jkOpen = (y) => 0.2 + 0.08 * Math.min(1, Math.max(0, (y - 0.5) / 0.45));
  const jacket = (x, y, z) => smooth01((y - JK_HEM) / 0.015) * smooth01((JK_TOP - y) / 0.03) * smooth01((0.04 - body(x, y, z)) / 0.02)
                            * (z < 0 ? 1 : smooth01((Math.abs(x) - jkOpen(y)) / 0.012)) * smooth01((tail(x, y, z) - 0.02) / 0.02);
  const lapel = (x, y) => y > 0.6 && y < JK_TOP && Math.abs(x) - jkOpen(y) < 0.075;
  const sdf = (x, y, z) => {
    const b = body(x, y, z);
    let d = S.smin(S.smin(b, min2(ears, x, y, z), 0.06), trunk(x, y, z), 0.035);
    d = S.smin(S.smin(d, min2(feet, x, y, z), 0.07), tail(x, y, z), 0.03);
    const jk = jacket(x, y, z), knit = vestBody(x, y, z);
    return Math.min(S.smin(d - Math.max(0.012 * knit, 0.024 * jk), hem(x, y, z), 0.03), d);   // (the vest is thin knit, with a rolled hem; the jacket a little thicker over it)
  };
  const paint = (x, y, z) => {
    const rib = Math.min(collar(x, y, z), hem(x, y, z)) + (trunk(x, y, z) < 0.03 ? 1 : 0);
    let c = cBody.clone();
    if (tail(x, y, z) < 0.02 || (min2(feet, x, y, z) < 0.02 && z > 0.45)) c = cCream.clone();   // (pom-pom tail, pale soles)
    const knit = Math.max(smooth01((0.02 - rib) / 0.015), vestBody(x, y, z) * smooth01((trunk(x, y, z) - 0.03) / 0.02))
               * smooth01((min2(feet, x, y, z) - 0.01) / 0.02);
    const stripe = Math.abs(y - 0.58) < 0.045 || Math.abs(y - 0.8) < 0.045;                    // (two cream bands round the blue)
    c.lerp(rib < 0.02 ? cBlue : stripe ? cCream : cBlue, knit);
    c.lerp(z > 0 && lapel(x, y) ? cLapel : cSuit, smooth01((jacket(x, y, z) - 0.3) / 0.35) * smooth01((trunk(x, y, z) - 0.03) / 0.02));   // (fully covering: dark navy shows the faintest stripe through it)
    c.multiplyScalar(0.72 + 0.28 * smooth01((y - 0.02) / 0.16));                                 // (shaded where he meets the floor)
    return [c.r, c.g, c.b];
  };
  const mesh = new THREE.Mesh(S.sculpt(sdf, [[-1.0, -0.1, -0.7], [1.0, 1.85, 0.85]], 0.014, () => 0, paint), plushMaterial(0xffffff, 0, true, true, 0x8f8f97));
  mesh.castShadow = mesh.receiveShadow = true; oomphaBody.add(mesh);
  var oomMesh = mesh;   // (swapped for his rig in installCast)
  // each arm is its own piece, swinging from the shoulder (pointing at the slides, waving a point home, cheering):
  // a suit sleeve, a white shirt cuff, and his grey paw
  var oomArms = [-1, 1].map((s, i) => {
    const P = [s * 0.36, 0.76, 0.02], pivot = new THREE.Group(); pivot.position.set(...P); oomphaBody.add(pivot);
    const A = ARM_A(s), B = ARM_B(s), AB = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L2 = AB[0] ** 2 + AB[1] ** 2 + AB[2] ** 2;
    const u = (x, y, z) => ((x - A[0]) * AB[0] + (y - A[1]) * AB[1] + (z - A[2]) * AB[2]) / L2;   // (0 at the shoulder, 1 at the paw)
    const cuff = (x, y, z) => smooth01((u(x, y, z) - 0.55) / 0.03) * smooth01((0.78 - u(x, y, z)) / 0.03);
    const asdf = (x, y, z) => arms[i](x, y, z) - 0.012 * cuff(x, y, z) - 0.018 * smooth01((0.6 - u(x, y, z)) / 0.03);
    const apaint = (x, y, z) => { const k = u(x, y, z), c = (k < 0.57 ? cSuit : k < 0.77 ? cShirt : cBody).clone(); return [c.r, c.g, c.b]; };
    const lo = [s < 0 ? -0.75 : 0.15, 0.32, -0.2], hi = [s < 0 ? -0.15 : 0.75, 0.95, 0.45];
    const m = new THREE.Mesh(S.sculpt(asdf, [lo, hi], 0.012, () => 0, apaint), mesh.material);
    m.castShadow = m.receiveShadow = true; m.position.set(-P[0], -P[1], -P[2]); pivot.add(m);
    return pivot;
  });
  // dark round eyes, two gold buttons down the vest, and the little bunny badge on his chest
  // eyes, with the expressions from his sheet: open (they blink), happy ^ ^, a squint > <
  var oomEyes = [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * 0.18, 1.3, oomFrontZ(0.18, 1.3) - 0.01); g.rotation.y = s * 0.3; oomphaBody.add(g);
    const open = solid(M.black, [0, 0, 0], [0.04, 0.045, 0.025], g);
    const happy = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.011, 8, 20, Math.PI), M.black); happy.position.set(0, -0.012, 0.012); g.add(happy);
    const squint = new THREE.Group(); squint.position.z = 0.015; g.add(squint);
    for (const k of [-1, 1]) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 8), M.black); bar.rotation.z = Math.PI / 2 + k * s * 0.5; bar.position.set(-s * 0.008, k * 0.012, 0); squint.add(bar); }
    return { open, happy, squint };
  });
  const gold = gloss(0xf2b85a, 0.3), badgeRim = new THREE.MeshToonMaterial({ color: 0x9a6236, gradientMap: TOON_BANDS.cel });
  for (const y of [0.75, 0.6]) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 20), gold); btn.rotation.x = Math.PI / 2;
    btn.position.set(-0.08, y, oomFrontZ(0.08, y) + 0.03); oomphaBody.add(btn);
    for (const h of [-1, 1]) solid(badgeRim, [-0.08 + h * 0.016, y, oomFrontZ(0.08, y) + 0.044], [0.009, 0.009, 0.005], oomphaBody);
  }
  const bz = oomFrontZ(0.31, 0.84) + 0.04, badge = new THREE.Group(); badge.position.set(0.31, 0.84, bz); badge.scale.setScalar(0.8); oomphaBody.add(badge);   // (a lapel pin now)
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 24), gold); face.rotation.x = Math.PI / 2; badge.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.009, 6, 24), badgeRim); badge.add(rim);
  for (const s of [-1, 1]) { const ear = solid(gold, [s * 0.03, 0.09, 0], [0.022, 0.05, 0.012], badge); ear.rotation.z = -s * 0.15; }
  for (const s of [-1, 1]) solid(badgeRim, [s * 0.025, 0.012, 0.014], [0.008, 0.008, 0.004], badge);
}
oompha.visible = false;
window.__oompha = oompha;
if (params.has('oompha')) {   // (test: Oompha on his own, in the middle)
  bear.visible = alien.visible = false; oompha.visible = true; oompha.position.set(-0.45, 0, 0.3); oompha.scale.setScalar(1.4);
}

// =====================================================================
// The Vampire Nativity: four little crocheted nativity figures with white paper fangs taped over their mouths
// (from the user's photos): Mary (pink hood), Joseph (green robe, headband, staff), an angel (halo) and the baby
// in the manger. A running joke at home: they get hidden around the house to surprise each other. Sculpted after Oompha.
// Test them all in a row: ?vamps
// =====================================================================
const VAMP_COLS = { skin: 0xf4dfb6, pink: 0xf2a9c3, hairLight: 0xb08a68, green: 0x6fbf8e, ginger: 0xc0703a, beard: 0x8a5230,
                    staff: 0x4a2a18, white: 0xf5f1e6, hairBrown: 0x8c6a4c, swaddle: 0xd9a93f, manger: 0x8a4a35 };
/** Two outlined paper fangs on a head (centre c, radius r), pointing down from the mouth. */
function vampFangs(g, c, r, { y = -0.035, w = 0.03, h = 0.07, gap = 0.032, tilt = 0.12 } = {}) {
  w *= 1.1; h *= 1.15; gap *= 1.15;   // (small paper fangs, kept readable by their dark outline)
  const paper = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false });
  const edge = new THREE.MeshBasicMaterial({ color: 0x3a2420, side: THREE.DoubleSide });
  const fz = c[2] + Math.sqrt(Math.max(0, r * r - y * y - (gap / 2) ** 2)) + 0.006;
  const tri = (ww, hh) => { const sh = new THREE.Shape(); sh.moveTo(-ww / 2, 0); sh.lineTo(ww / 2, 0); sh.lineTo(0, -hh); sh.lineTo(-ww / 2, 0); return new THREE.ShapeGeometry(sh); };
  // a dark little mouth behind them
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(1, 20, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: 0x5a1a1e, side: THREE.DoubleSide }));
  mouth.scale.set(gap * 1.25, gap * 0.55, 1); mouth.position.set(c[0], c[1] + y + 0.012, fz - 0.002); mouth.rotation.x = -0.12; g.add(mouth);
  const fangs = [];
  for (const s of [-1, 1]) {
    const f = new THREE.Group(); fangs.push([f, s]); f.position.set(c[0] + s * gap / 2, c[1] + y + 0.012, fz); f.rotation.set(-0.12, s * 0.2, s * tilt); g.add(f);   // (a little crooked, like real paper)
    const out = new THREE.Mesh(tri(w + 0.012, h + 0.014), edge); out.position.set(0, 0.0035, -0.001); f.add(out);
    const fang = new THREE.Mesh(tri(w, h), paper); f.add(fang);
  }
  // open (0..1): the mouth gapes wide below the fangs, which splay a little
  g.userData.mouth = (o) => { mouth.scale.set(gap * (1.25 + 0.5 * o), gap * (0.55 + 2.6 * o), 1); for (const [f, s] of fangs) f.rotation.z = s * (tilt + 0.3 * o); };
}
function vampEyes(g, c, r, { y = 0.02, gap = 0.1 } = {}) {
  for (const s of [-1, 1]) { const ex = s * gap / 2, ey = y; solid(M.black, [c[0] + ex, c[1] + ey, c[2] + Math.sqrt(r * r - ex * ex - ey * ey) - 0.004], [0.02, 0.022, 0.014], g); }
}
const vampSculpt = (g, parts, bounds) => {   // parts: [[sdf, colour or (x,y,z)=>colour]], unioned softly; each point painted by its nearest part
  const sdf = (x, y, z) => { let d = 1e9; for (const [f] of parts) d = S.smin(d, f(x, y, z), 0.015); return d; };
  const paint = (x, y, z) => { let best = 1e9, col = 0xffffff; for (const [f, c] of parts) { const d = f(x, y, z); if (d < best) { best = d; col = c; } }
    const cc = new THREE.Color(typeof col === 'function' ? col(x, y, z) : col); cc.multiplyScalar(0.75 + 0.25 * smooth01(y / 0.12)); return [cc.r, cc.g, cc.b]; };
  const m = new THREE.Mesh(S.sculpt(sdf, bounds, 0.008, () => 0, paint), plushMaterial(0xffffff, 0, true, true, 0xf2a9c3));
  m.castShadow = m.receiveShadow = true; g.add(m); return m;
};
// an arm (with its hand) as its own piece, pivoting at the shoulder, so it can lift its claws
const vampArm = (g, parts, s, shoulder) => {
  const p = new THREE.Group(), inner = new THREE.Group(); p.position.set(...shoulder); inner.position.set(-shoulder[0], -shoulder[1], -shoulder[2]);
  p.add(inner); g.add(p);
  const xs = [s * 0.05, s * 0.3].sort((a, b) => a - b);
  vampSculpt(inner, parts, [[xs[0], 0.1, -0.06], [xs[1], 0.46, 0.2]]);
  p.userData.s = s; (g.userData.arms ||= []).push(p); return p;
};
const vU = (f, h, k) => (x, y, z) => S.smin(f(x, y, z), h(x, y, z), k);   // (soft union of two shapes)
const flatBottom = (f) => (x, y, z) => Math.max(f(x, y, z), -y);
const faceOval = (c, rx, ry) => (x, y, z) => z > c[2] && ((x - c[0]) / rx) ** 2 + ((y - c[1]) / ry) ** 2 < 1;   // (looking from the front)
const vamps = {};
{ // Mary: pink robe and hood, light brown hair framing her face
  const g = new THREE.Group(), C = VAMP_COLS, head = [0, 0.53, 0.02], R = 0.165;
  const body = flatBottom(S.ellipsoid([0, 0.2, 0], [0.18, 0.25, 0.16]));
  const face = faceOval([0, 0.52, 0], 0.105, 0.12);
  const hd = S.ellipsoid(head, [R, R, R]);
  const hoodS = vU(S.ellipsoid([0, 0.55, -0.01], [0.19, 0.195, 0.18]), S.ellipsoid([0, 0.38, -0.06], [0.2, 0.18, 0.13]), 0.05);
  const cut = S.ellipsoid([0, 0.52, 0.19], [0.14, 0.165, 0.14]);
  const hood = (x, y, z) => Math.max(hoodS(x, y, z), -cut(x, y, z));
  const arms = [-1, 1].map(s => S.roundCone([s * 0.14, 0.34, 0.03], [s * 0.2, 0.2, 0.1], 0.045, 0.055));
  const hands = [-1, 1].map(s => S.ellipsoid([s * 0.21, 0.165, 0.13], [0.03, 0.03, 0.03]));
  [-1, 1].forEach((s, i) => vampArm(g, [[arms[i], C.pink], [hands[i], C.skin]], s, [s * 0.14, 0.34, 0.03]));
  vampSculpt(g, [[body, C.pink], [hood, C.pink], [hd, (x, y, z) => face(x, y, z) ? C.skin : C.hairLight]],
             [[-0.3, -0.02, -0.25], [0.3, 0.72, 0.25]]);
  vampEyes(g, head, R, { y: 0.025, gap: 0.1 }); vampFangs(g, head, R, { y: -0.045 });
  vamps.mary = g;
}
{ // Joseph: green robe, ginger hair falling to his shoulders under a green headband, brown beard, a dark staff
  const g = new THREE.Group(), C = VAMP_COLS, head = [0, 0.55, 0.02], R = 0.165;
  const body = flatBottom(S.ellipsoid([0, 0.21, 0], [0.17, 0.27, 0.15]));
  const upper = faceOval([0, 0.585, 0], 0.1, 0.075);
  const hd = S.ellipsoid(head, [R, R, R]);
  const hairS = vU(S.ellipsoid([0, 0.58, -0.005], [0.185, 0.175, 0.18]), vU(S.ellipsoid([-0.15, 0.42, -0.01], [0.065, 0.17, 0.09]), S.ellipsoid([0.15, 0.42, -0.01], [0.065, 0.17, 0.09]), 0.02), 0.04);
  const cut = S.ellipsoid([0, 0.53, 0.2], [0.135, 0.19, 0.14]);
  const hair = (x, y, z) => Math.max(hairS(x, y, z), -cut(x, y, z));
  const band = (x, y, z) => Math.hypot(Math.hypot(x, (z + 0.005) * 0.185 / 0.18) - 0.19, y - 0.635) - 0.024;
  const arms = [-1, 1].map(s => S.roundCone([s * 0.13, 0.36, 0.03], [s * 0.19, 0.24, 0.1], 0.045, 0.05));
  const hands = [-1, 1].map(s => S.ellipsoid([s * 0.2, 0.21, 0.13], [0.028, 0.028, 0.028]));
  [-1, 1].forEach((s, i) => vampArm(g, [[arms[i], C.green], [hands[i], C.skin]], s, [s * 0.13, 0.36, 0.03]));
  vampSculpt(g, [[body, C.green], [hair, C.ginger], [band, C.green], [hd, (x, y, z) => upper(x, y, z) ? C.skin : C.beard]],
             [[-0.36, -0.02, -0.25], [0.3, 0.72, 0.25]]);
  const staffM = new THREE.MeshToonMaterial({ color: C.staff, gradientMap: TOON_BANDS.cel });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 10), staffM); rod.position.set(-0.22, 0.25, 0.15);
  const crook = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.02, 8, 16, Math.PI), staffM); crook.position.set(-0.265, 0.5, 0.15);   // (the crook, bending away)
  g.add(rod, crook);   // (left standing on the floor when his claws go up)
  vampEyes(g, head, R, { y: 0.04, gap: 0.1 }); vampFangs(g, head, R, { y: -0.02, h: 0.08 });
  vamps.joseph = g;
}
{ // the angel: white robe, brown hair, a silver halo
  const g = new THREE.Group(), C = VAMP_COLS, head = [0, 0.54, 0.02], R = 0.17;
  const body = flatBottom(S.ellipsoid([0, 0.21, 0], [0.18, 0.27, 0.16]));
  const face = faceOval([0, 0.52, 0], 0.115, 0.115);
  const hd = S.ellipsoid(head, [R, R, R]);
  const sleeves = [-1, 1].map(s => S.roundCone([s * 0.14, 0.38, 0.02], [s * 0.21, 0.2, 0.08], 0.05, 0.075));
  const hands = [-1, 1].map(s => S.ellipsoid([s * 0.21, 0.16, 0.1], [0.03, 0.03, 0.03]));
  [-1, 1].forEach((s, i) => vampArm(g, [[sleeves[i], C.white], [hands[i], C.skin]], s, [s * 0.14, 0.38, 0.02]));
  vampSculpt(g, [[body, C.white], [hd, (x, y, z) => face(x, y, z) || y < 0.44 ? C.skin : C.hairBrown]],
             [[-0.32, -0.02, -0.25], [0.32, 0.7, 0.25]]);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 10, 32), gloss(0xc9ccd4, 0.35)); halo.rotation.x = Math.PI / 2 - 0.25; halo.position.set(0, 0.75, 0); halo.scale.setScalar(1.1); g.add(halo);
  vampEyes(g, head, R, { y: 0.025, gap: 0.11 }); vampFangs(g, head, R, { y: -0.045 });
  vamps.angel = g;
}
{ // the baby: in a golden swaddle, lying back on a brown oval of manger straw
  const g = new THREE.Group(), inner = new THREE.Group(), C = VAMP_COLS, head = [0, 0.47, 0.07], R = 0.1;
  g.add(inner); inner.rotation.x = -0.55; inner.position.set(0, 0.07, 0.05);
  const manger = S.ellipsoid([0, 0.3, -0.04], [0.25, 0.3, 0.06]);
  const swaddle = S.ellipsoid([0, 0.24, 0.05], [0.15, 0.2, 0.09]);
  const hd = S.ellipsoid(head, [R, R, R]);
  const hands = [-1, 1].map(s => S.ellipsoid([s * 0.15, 0.3, 0.07], [0.04, 0.035, 0.035]));
  vampSculpt(inner, [[manger, C.manger], [swaddle, C.swaddle], [hd, C.skin]], [[-0.3, -0.02, -0.14], [0.3, 0.64, 0.2]]);
  g.userData.hands = [-1, 1].map((s, i) => { const p = new THREE.Group(); inner.add(p); vampSculpt(p, [[hands[i], C.skin]], [[s * 0.15 - 0.06, 0.24, 0.01], [s * 0.15 + 0.06, 0.36, 0.13]]); p.userData.s = s; return p; });
  vampEyes(inner, head, R, { y: 0.03, gap: 0.08 }); vampFangs(inner, head, R, { y: -0.03, h: 0.1, w: 0.035, gap: 0.04 }); g.userData.mouth = inner.userData.mouth;
  vamps.baby = g;
}
const VAMP_SCALE = 1.4;   // (about Greg's size beside them)
for (const v of Object.values(vamps)) { v.scale.setScalar(VAMP_SCALE); v.visible = false; scene.add(v); }
window.__vamps = vamps;
if (params.has('vamps')) {   // (test: all four in a row)
  bear.visible = alien.visible = false;
  [['mary', -1.85], ['joseph', -0.95], ['angel', -0.05], ['baby', 0.85]].forEach(([k, x]) => { const v = vamps[k]; v.visible = true; v.position.set(x, 0, 0.6); v.scale.setScalar(2.2); });
}

// ---------- Oompha's office: Thursday 10 December 2026, his annual performance review ----------
// All day Oompha sits behind his CEO desk (Barry and Nom are nowhere to be seen). He mutters while he waits; a big button in
// front of the desk says "I'm ready", and from then on each press moves the review on to the next line, ending with the
// verdict and a burst of celebration. Test: ?ceo (&ceostep=n to jump to a line).
const CEO_DAY = new Date(2026, 11, 10);
const isCeoDay = (n) => params.has('ceo') || (n.getFullYear() === CEO_DAY.getFullYear() && n.getMonth() === CEO_DAY.getMonth() && n.getDate() === CEO_DAY.getDate());
const CEO_WAIT = ['Oompha Corp. Please, take a seat.', 'Time is money. Mostly money.', 'I have reviewed the numbers. All of them.',
  'Press the button when you are ready.', 'I do not wait. And yet, I am waiting.', 'Quarterly targets do not hit themselves.'];
// the review itself (no names: Oompha only ever says "you"; Mac Settings can still override it, see window.setReview)
let CEO_REVIEW = [
  'Good. Let us begin your annual performance review.',
  'You may be wondering where Barry and Nom went.',
  'I have not fired them.',
  'They went out for cookies. I was not offered a cookie.',
  'Agenda item one: results.',
  'I have reviewed the numbers. An elephant never forgets a number.',
  "This year, Oompha Corp's profits were… peanuts.",
  'Just peanuts. Concerning.',
  'I have studied why. It was you.',
  'Moving on. My time costs peanuts.',
  'Agenda item two: teamwork.',
  'Puedco reports he was well taken care of. But he requested more snacks.',
  'Request denied. I am a businessman.',
  'We work for peanuts, but not that many.',
  'Under your mentorship, Mikey has grown. Mikey is now Senior Executive Vice President of Junior Internships.',
  'Of the Intern Department. Of the Intern Division. Mikey is still an intern.',
  'You lifted the whole team. Trunk and all.',
  'Agenda item three: customer satisfaction. I mean your students.',
  'Oompha Corp\'s tusk force did a survey. The results were… unusual.',
  'Your students do not like you.',
  'They looooove you.',
  'When they moved to another class, they complained. Loudly.',
  'Nobody has ever complained about leaving Oompha Corp.',
  'I offered them peanuts to stay. They only wanted you.',
  'You teach English as a second language. I speak only one language. Profit.',
  'You are kind. You are patient. My accountants say these are not assets.',
  'My accountants are wrong. I have fired them.',
  'I did not need them. I can count. On my toes. All four of them.',
  'Agenda item four: leadership.',
  'You handled every crisis like an elephant in a china shop.',
  'Very carefully. I was impressed.',
  'You never once made a mammoth mistake.',
  'Agenda item five: areas for development.',
  'I looked very hard. I have very big ears.',
  'I heard nothing. There are none.',
  'I do not give compliments. Compliments cost money.',
  'But I will make an exception.',
  'Final rating…',
  'EXCEEDS ALL EXPECTATIONS.',
  'Your bonus: Oompha Corp will agree to a 5% discount on one boba in a milk tea.',
  'One boba. Not the drink. Do not get greedy.',
  'Oompha Corp made peanuts. Lots and lots of peanuts.',
  'I will not sugar-coat it. Sugar costs money.',
  'An acceptable result. You can consider yourself lucky and continue being an employee of Oompha Corp.'];
// the celebration goes off on the verdict: the line that says it "exceeds" (or, failing that, the last line)
const ceoVerdictStep = () => { const i = CEO_REVIEW.findIndex(l => /exceed/i.test(l)); return i >= 0 ? i : CEO_REVIEW.length - 1; };
window.setReview = (lines) => { if (Array.isArray(lines) && lines.length) CEO_REVIEW = lines.map(String); };
// When the last line's been read, the button takes the camera over to Barry and Nom (the office sits off to the left of
// their spot, CEO_OFF), they have their say, and the day goes on as usual (remembered, so a reload doesn't start again).
const CEO_OFF = -5, CEO_PAN = 3.5, CEO_DONE_KEY = 'buddies.ceoDone';
const ceoDayKey = () => { const n = today(); return `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`; };
const ceoDoneToday = () => { try { return !params.has('ceo') && localStorage.getItem(CEO_DONE_KEY) === ceoDayKey(); } catch (e) { return false; } };
const ceoOn = () => isCeoDay(today()) && !D.ceoGone && !ceoDoneToday();
const CEO_AFTER = { lines: [['B', 'Barry and Nom are back.', 'happy', 'happy'], ['B', 'Barry went out for cookies.', 'normal', 'normal'],
  ['B', 'Not because of Oompha.', 'normal', 'normal'], ['B', 'Barry was not scared.', 'normal', 'curious'], ['N', 'I was.', 'normal', 'o'],
  ['N', 'But Greg heard it was a great review!', 'normal', 'happy'], ['B', 'Congratulations on your excellent performance.', 'happy', 'happy'],
  ['B', 'Barry is very proud of you.', 'happy', 'giggle']] };
const ceo = new THREE.Group(); scene.add(ceo); ceo.position.set(0.02 + CEO_OFF, 0, 0.2); ceo.scale.setScalar(0.85); ceo.visible = false;   // (sized so desk, easel and button all fit the window)
{
  // a proper executive desk: dark mahogany, a green leather top, brass trim, panelled front, plinth; a tufted oxblood chair
  const toon = (c) => new THREE.MeshToonMaterial({ color: c, gradientMap: TOON_BANDS.cel });
  const wood = toon(0x7a3b24), woodDark = toon(0x5c2a18), leather = toon(0x2f6a4c), brass = gloss(0xd9a84a, 0.3), chairM = toon(0x6e2629);
  const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.3), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; ceo.add(m); return m; };
  box(1.6, 1.5, 0.18, chairM, 0, 1.28, -0.9);                                  // the big leather chair's back
  box(1.72, 0.16, 0.24, chairM, 0, 2.02, -0.9);                                // (its rolled top)
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), woodDark); b.position.set(-0.54 + k * 0.36 + (r % 2) * 0.18, 1.55 + r * 0.17, -0.8); if (Math.abs(b.position.x) < 0.7) ceo.add(b); }   // (tufting buttons)
  box(2.76, 0.1, 1.08, wood, 0, 1.0, 0.25);                                     // desk top
  box(2.3, 0.012, 0.72, leather, 0, 1.055, 0.25);                                // green leather writing surface
  box(2.74, 0.03, 0.03, brass, 0, 1.0, 0.79);                                    // brass edge along the front
  box(2.6, 0.9, 0.08, woodDark, 0, 0.52, 0.72);                                  // front panel (hides his legs)
  for (const sx of [-1, 1]) {
    box(0.08, 0.9, 0.95, woodDark, sx * 1.27, 0.52, 0.25);
    box(0.68, 0.6, 0.03, wood, sx * 0.86, 0.52, 0.77);                           // raised panels either side of the nameplate
    box(0.6, 0.012, 0.012, brass, sx * 0.86, 0.79, 0.79); box(0.6, 0.012, 0.012, brass, sx * 0.86, 0.25, 0.79);
  }
  box(2.84, 0.08, 1.12, woodDark, 0, 0.04, 0.25);                                // plinth
  // nameplate: "Oompha / — CEO —" in gold
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#f2c75c'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#a8792a'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 150);
  g.fillStyle = '#4a2f1a'; g.textAlign = 'center'; g.font = 'bold 78px ui-rounded, "SF Pro Rounded", system-ui, sans-serif'; g.fillText('Oompha', 256, 86);
  g.font = 'bold 34px ui-rounded, system-ui, sans-serif'; g.fillText('— CEO —', 256, 136);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshBasicMaterial({ map: tex })); plate.position.set(0, 0.62, 0.77); ceo.add(plate);   // (centred on the desk)
  // on the desk (clear of his arms): a mug, a brass pen pot, a banker's lamp, a little plant, a stack of books
  const m = mug(0.13, 0.24, ceo); m.position.set(-0.62, 1.17, 0.56);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.18, 16), brass); pot.position.set(0.82, 1.15, 0.5); ceo.add(pot);
  for (const [x, col] of [[-0.025, 0x22314f], [0.025, 0x7a3b24], [0, 0xd9a84a]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), toon(col)); p.position.set(0.82 + x, 1.25, 0.5 + x); p.rotation.z = x * 4; ceo.add(p); }
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.05, 20), brass); lampBase.position.set(1.05, 1.08, -0.05); ceo.add(lampBase);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 10), brass); stem.position.set(1.05, 1.28, -0.05); ceo.add(stem);
  const shade = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), gloss(0x1f7a4d, 0.25)); shade.material.side = THREE.DoubleSide;
  shade.scale.set(1.3, 0.55, 0.75); shade.position.set(1.05, 1.47, -0.05); ceo.add(shade);   // (the green glass shade of a banker's lamp)
  const potP = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.16, 16), toon(0xe9e2d6)); potP.position.set(-1.12, 1.13, -0.2); ceo.add(potP);
  const leaf = toon(0x5f9a3a);
  for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), leaf); l.position.set(-1.12 + 0.09 * Math.cos(k * 2.3), 1.27 + k * 0.035, -0.2 + 0.09 * Math.sin(k * 2.3)); l.scale.set(1, 0.7, 1); ceo.add(l); }
  for (const [i, col] of [[0, 0x7a3b24], [1, 0x22314f], [2, 0x2f6a4c]]) box(0.4, 0.06, 0.28, toon(col), -1.02, 1.09 + i * 0.065, 0.22 - i * 0.01);
}
// the button in front of the desk: a little pedestal with a big round button and its label floating above
const ceoButton = new THREE.Group(); ceo.add(ceoButton); ceoButton.position.set(1.45, 0, 1.4);
{
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.32, 24), new THREE.MeshToonMaterial({ color: 0x4f6fb0, gradientMap: TOON_BANDS.cel })); ped.position.y = 0.16; ceoButton.add(ped);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), gloss(0xe23b3b, 0.2)); cap.position.y = 0.32; ceoButton.add(cap); ceoButton.userData.cap = cap;
  const hit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.1, 0.5), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.6; ceoButton.add(hit); ceoButton.userData.hit = hit;   // (easy to click)
}
// the presentation: an easel to his left with a slide for each part of the review (drawn on a canvas: title bar, chart, words)
const ceoEasel = new THREE.Group(); ceo.add(ceoEasel); ceoEasel.position.set(-2.1, -0.08, 1.0); ceoEasel.rotation.y = 0.22; ceoEasel.scale.setScalar(1.6);
const slideCanvas = document.createElement('canvas'); slideCanvas.width = 640; slideCanvas.height = 480;
const slideTex = new THREE.CanvasTexture(slideCanvas); slideTex.colorSpace = THREE.SRGBColorSpace;
{
  const legM = new THREE.MeshToonMaterial({ color: 0x8a5736, gradientMap: TOON_BANDS.cel });
  for (const [x, z, rz, rx] of [[-0.32, 0, -0.12, 0], [0.32, 0, 0.12, 0], [0, -0.3, 0, 0.3]]) {   // (front legs splayed at the feet, the third leg propping it from behind)
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 8), legM); leg.position.set(x, 0.95, z); leg.rotation.set(rx, 0, rz); ceoEasel.add(leg);
  }
  const frame = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.76, 0.04, 2, 0.015), new THREE.MeshToonMaterial({ color: 0xf6f1e8, gradientMap: TOON_BANDS.cel })); frame.position.set(0, 1.42, 0.03); ceoEasel.add(frame);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.69), new THREE.MeshBasicMaterial({ map: slideTex, toneMapped: false })); board.position.set(0, 1.42, 0.052); ceoEasel.add(board);
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.1), legM); ledge.position.set(0, 1.02, 0.06); ceoEasel.add(ledge);
}
// which slide goes with which line: the part of the review it's in (found by the agenda lines, so a changed script still works)
const SLIDES = [['title', null], ['results', /agenda item one/i], ['team', /agenda item two/i], ['students', /agenda item three/i],
  ['leadership', /agenda item four/i], ['development', /agenda item five/i], ['rating', /final rating/i], ['verdict', /exceeds all/i], ['bonus', /your bonus/i]];
function slideAt(step) {
  if (step < 0) return 'waiting';
  let name = 'title';
  for (const [n, re] of SLIDES) if (re) { const i = CEO_REVIEW.findIndex(l => re.test(l)); if (i >= 0 && i <= step) name = n; }
  return name;
}
const reached = (re, step) => { const i = CEO_REVIEW.findIndex(l => re.test(l)); return i >= 0 && i <= step; };
let slideDrawn = '';
function drawSlide(step) {
  const name = slideAt(step), key = name + '|' + [/concerning/i, /looooove/i, /none\./i, /not the drink/i, /studied why/i].map(r => reached(r, step) ? 1 : 0).join('');
  if (key === slideDrawn) return; slideDrawn = key;
  const g = slideCanvas.getContext('2d'), W = 640, H = 480, blue = '#3d5c9e', navy = '#22314f', gold = '#e8a93a', red = '#d8434a', green = '#4f9a55';
  const font = (px, w = 'bold') => `${w} ${px}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  g.fillStyle = blue; g.fillRect(0, 0, W, 86); g.fillStyle = gold; g.fillRect(0, 86, W, 8);
  const title = (t) => { g.fillStyle = '#fff'; g.font = font(40); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, 30, 45); };
  const text = (t, x, y, px = 30, col = navy, align = 'center', w = 'bold') => { g.fillStyle = col; g.font = font(px, w); g.textAlign = align; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  const peanut = (x, y, sc = 1) => { g.fillStyle = '#d9a35c'; g.strokeStyle = '#9a6a2e'; g.lineWidth = 3 * sc; for (const dy of [-14, 14]) { g.beginPath(); g.ellipse(x, y + dy * sc, 16 * sc, 18 * sc, 0, 0, Math.PI * 2); g.fill(); g.stroke(); } };
  const footer = () => { text('OOMPHA CORP  •  CONFIDENTIAL', W / 2, H - 22, 18, '#9aa6bf'); };
  if (name === 'waiting' || name === 'title') {
    g.fillStyle = blue; g.fillRect(0, 0, W, H);
    text('OOMPHA CORP', W / 2, 120, 34, gold); text('Annual', W / 2, 205, 64, '#fff'); text('Performance Review', W / 2, 275, 52, '#fff');
    peanut(W / 2, 370, 1.2); text(name === 'waiting' ? 'Press the button to begin' : 'Strictly confidential', W / 2, 445, 24, '#c9d4ee', 'center', '600');
  } else if (name === 'results') {
    title('1. Results'); text('Peanuts.', 40, 140, 40, navy, 'left');
    // one big pile of peanuts (good news, whatever Oompha's face says)
    let k = 0;
    for (let row = 0; row < 10; row++) for (let i = 0; i < 12 - row; i++, k++) {
      const x = 345 + (i - (11 - row) / 2) * 33 + 5 * Math.sin(k * 2.7), y = 412 - row * 25 + 3 * Math.cos(k * 1.9);
      g.save(); g.translate(x, y); g.rotate(1.2 * Math.sin(k * 4.1)); peanut(0, 0, 0.55); g.restore();
    }
  } else if (name === 'team') {
    title('2. Teamwork'); const box = (t, x, y, w, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x - w / 2, y - 30, w, 60, 14); g.fill(); text(t, x, y, 30, '#fff'); };
    g.strokeStyle = navy; g.lineWidth = 4; g.beginPath(); g.moveTo(W / 2, 170); g.lineTo(W / 2, 220); g.moveTo(W / 2, 280); g.lineTo(W / 2, 310); g.moveTo(170, 310); g.lineTo(470, 310); g.moveTo(170, 310); g.lineTo(170, 340); g.moveTo(470, 310); g.lineTo(470, 340); g.stroke();
    box('Oompha (CEO)', W / 2, 140, 300, blue); box('You', W / 2, 250, 180, gold); box('Puedco', 160, 370, 220, '#d98a96'); box('Mikey (intern)', 460, 370, 290, '#9aa6bf');
  } else if (name === 'students') {
    title('3. Customer satisfaction'); text('Student survey', W / 2, 135, 34);
    const love = reached(/looooove/i, step), cx = 165, cy = 300, r = 120;
    g.fillStyle = love ? '#e8607a' : '#cfd6e6'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    if (love) { g.fillStyle = '#fff'; g.font = font(70); g.textAlign = 'center'; g.fillText('♥', cx, cy + 5); }
    g.fillStyle = '#e8607a'; g.fillRect(305, 220, 30, 30); text(love ? 'Looooove: 100%' : 'Like: ???', 345, 235, 34, navy, 'left');
    g.fillStyle = '#cfd6e6'; g.fillRect(305, 290, 30, 30); text(love ? 'Like: 0%' : 'Looooove: ???', 345, 305, 34, navy, 'left');
  } else if (name === 'leadership') {
    title('4. Leadership'); text('Crises handled', 170, 160, 32); text('Mammoth mistakes', 470, 160, 32);
    text('100%', 170, 270, 100, green); text('0', 470, 270, 100, green); text('(very carefully)', 170, 345, 28, '#7d879c', 'center', '600');
  } else if (name === 'development') {
    title('5. Areas for development'); g.strokeStyle = '#cfd6e6'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(80, 170 + i * 60); g.lineTo(560, 170 + i * 60); g.stroke(); }
    if (reached(/none\./i, step)) text('(none found)', W / 2, 260, 56, '#9aa6bf');
  } else if (name === 'rating') {   // (the drumroll: the verdict waits for him to say it)
    g.fillStyle = navy; g.fillRect(0, 0, W, H); text('FINAL RATING', W / 2, 170, 48, gold); text('…', W / 2, 270, 110, '#fff'); text('(drumroll)', W / 2, 380, 30, '#9aa6bf', 'center', '600');
  } else if (name === 'verdict') {
    g.fillStyle = gold; g.fillRect(0, 0, W, H); text('FINAL RATING', W / 2, 110, 36, navy);
    for (let i = 0; i < 5; i++) { g.fillStyle = '#fff'; g.font = font(64); g.textAlign = 'center'; g.fillText('★', 140 + i * 90, 220); }
    text('EXCEEDS', W / 2, 310, 64, navy); text('ALL EXPECTATIONS', W / 2, 375, 46, navy);
  } else if (name === 'bonus') {
    title('Your bonus'); text('5% off', 200, 210, 76, red); text('ONE boba', 200, 290, 50, navy); text('(not the drink)', 200, 350, 32, '#7d879c', 'center', '600');
    g.fillStyle = '#2a1610'; g.beginPath(); g.arc(470, 260, 50, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(452, 242, 12, 0, Math.PI * 2); g.fill();
    text('actual size', 470, 345, 28, '#9aa6bf', 'center', '600');
  }
  if (name !== 'waiting' && name !== 'title' && name !== 'verdict') footer();
  slideTex.needsUpdate = true;
}
// the "?" over his head when something puzzles him
const oomQuestion = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.font = 'bold 110px ui-rounded, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#fff'; g.strokeText('?', 64, 70); g.fillStyle = '#22314f'; g.fillText('?', 64, 70);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sp.scale.set(0.3, 0.3, 1); sp.position.set(-0.45, 2.05, 0.1); oomphaBody.add(sp); sp.visible = false; return sp;
})();
const ceoLabelTex = {};
function ceoLabel(text) {
  if (ceoLabelTex[text]) return ceoLabelTex[text];
  const c = document.createElement('canvas'); c.width = 512; c.height = 150; const g = c.getContext('2d');
  g.fillStyle = '#fffaf2'; g.strokeStyle = '#4f6fb0'; g.lineWidth = 10; g.beginPath(); g.roundRect(8, 8, 496, 134, 60); g.fill(); g.stroke();
  g.fillStyle = '#2d3f66'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 64px ui-rounded, "SF Pro Rounded", system-ui, sans-serif'; g.fillText(text, 256, 78);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return (ceoLabelTex[text] = tx);
}
const ceoLabelSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: ceoLabel("I'm ready"), transparent: true, depthWrite: false })); ceoLabelSprite.scale.set(0.75, 0.22, 1); ceoLabelSprite.position.y = 0.62; ceoButton.add(ceoLabelSprite);

// ---------- Nom's legs: a little skeleton, so he can get up on his feet ----------
// All of Nom's sculpts (sipping, stretch, wave, strum) share one skeleton: a root bone for everything, and a bone for each leg
// at the hip. How much a point follows its leg comes from the sculpt's own shapes: all leg towards the paw, all body away
// from it, and soft where the leg melts in (so it bends like a plush, without a crease).
// The same rig is used for any character with leg shapes in its sculpt (legRig below); Nom's measurements:
const NOM_HIPS = [[-0.31, 0.32, 0.08], [0.31, 0.32, 0.08]];
const NOM_STAND = +(params.get('legs') || 1.25);   // how far the legs swing down under him when he stands (radians; test ?legs=)
// standing, his cushion-flat bottom (with its rim) shows, so it rounds off underneath, a little more the higher he gets
const nomRoundBottom = S.lathe([[0, 0.0], [0.25, 0.02], [0.42, 0.07], [0.55, 0.15], [0.63, 0.26], [0.68, 0.4], [0.7, 0.58], [0.69, 0.8], [0.647, 1.106],
  [0.55, 1.292], [0.4, 1.439], [0.233, 1.526], [0.071, 1.563], [0, 1.566]], 1, 0.5);
/**
 * Legs that swing down under a sitting sculpt so its character can get up on its feet.
 * All the character's sculpts (body: the group they're in; poseSets: their pose sets) become SkinnedMeshes sharing one skeleton:
 * a root bone for everything and a bone for each leg at the hip. How much a point follows its leg comes from the sculpt's own
 * shapes (parts.body, parts.feet): all leg towards the paw, all body away from it, soft where the leg melts in.
 * Bending the sitting sculpt's legs down drags the surface where they melt into the body (a notch between the legs, an edge
 * above them), so each point also gets a correction: where it belongs on the standing shape (legs swung down, blended into the
 * body like the sculpt does it, with roundBottom for the underside), brought back through the bones. One correction for each of
 * a few heights on the way up (STEPS, blended between as it rises). The weights and corrections are worked out after start-up,
 * one sculpt a frame (queue), since they're only needed to stand.
 */
function legRig({ body, mover, parts, hips, angle, roundBottom, blend, lower, riseBox, poseSets, size = 1 }) {   // (size: how big it is next to Nom)
  const STEPS = [1 / 3, 2 / 3, 1];
  const root = new THREE.Bone(), bones = hips.map(p => { const b = new THREE.Bone(); b.position.set(...p); root.add(b); return b; });
  body.add(root);
  const skeleton = new THREE.Skeleton([root, ...bones]);
  const [, HY, HZ] = hips[0];
  // How far it rises when it stands, so its paws sit exactly where they did: the lowest point of a leg swung down, against the
  // lowest point at rest (found on the leg's own shape), in the room's units.
  let rise = null;
  const getRise = () => {
    if (rise !== null) return rise;
    const leg = parts.feet[1], [, hy, hz] = hips[1], c = Math.cos(angle), sn = Math.sin(angle), [[x0, y0, z0], [x1, y1, z1], st] = riseBox;
    let rest = Infinity, stood = Infinity;
    for (let x = x0; x <= x1; x += st) for (let y = y0; y <= y1; y += st / 2) for (let z = z0; z <= z1; z += st) {
      if (Math.abs(leg(x, y, z)) > 0.012) continue;                       // on the leg's surface
      rest = Math.min(rest, y);
      stood = Math.min(stood, hy + (y - hy) * c - (z - hz) * sn);         // the same point with the leg swung down
    }
    return (rise = (rest - stood) * mover.scale.y);
  };
  let _sc = 1, _ss = 0, _round = 1;       // the legs' swing (and how round the underside is) for the correction being worked out
  function standing(x, y, z) {            // the body with both legs swung down that far (arms and ears don't matter down here)
    const ry = y - HY, rz = z - HZ, ly = HY + ry * _sc + rz * _ss, lz = HZ - ry * _ss + rz * _sc;   // back to where the leg was
    const b = parts.body(x, y, z), bd = b + (roundBottom(x, y, z) - b) * _round;
    return S.smin(bd, Math.min(parts.feet[0](x, ly, lz), parts.feet[1](x, ly, lz)), blend);
  }
  function standFix(x, y, z, w, nx, ny, nz, dP, dN, v, f) {
    // where the bones alone take this point (linear blend between staying put and the leg's rotation about the hip)
    const ry = y - HY, rz = z - HZ;
    let py = HY + (1 - w) * ry + w * (ry * _sc - rz * _ss), pz = HZ + (1 - w) * rz + w * (ry * _ss + rz * _sc), px = x;
    // slide it onto the standing surface (a few steps along the distance gradient)
    const e = 0.004, sx = px, sy = py, sz = pz; let gx = 0, gy = 0, gz = 0, d = 1;
    const E = 0.006 * size * size;   // (a bigger character's shape is a coarser distance table: its surface direction is read over a wider span)
    for (let i = 0; i < Math.ceil(14 * size); i++) {
      d = standing(px, py, pz);
      gx = (standing(px + e, py, pz) - d) / e; gy = (standing(px, py + e, pz) - d) / e; gz = (standing(px, py, pz + e) - d) / e;
      const g2 = gx * gx + gy * gy + gz * gz || 1;
      if (Math.abs(d) < 1e-4) break;
      const k = Math.min(1, 0.04 * size / Math.abs(d));               // small steps, so it can't leap to another surface
      px -= k * d * gx / g2; py -= k * d * gy / g2; pz -= k * d * gz / g2;
    }
    // only a gentle nudge onto a surface it actually reached, faded out (never cut off, which would leave a step between
    // neighbouring points) where it moves a long way or doesn't settle, and towards the edges of the region it covers
    f *= smooth01((0.4 * size - Math.hypot(px - sx, py - sy, pz - sz)) / (0.1 * size)) * smooth01((0.015 - Math.abs(d)) / 0.008);   // (the top of the thigh swings out furthest)
    if (f <= 0) return;
    // and back through the bones: the blend is A = (1-w) I + w R (about the hip, in y/z only), so rest = A^-1 (target - hip) + hip
    const a = 1 - w + w * _sc, b = w * _ss, det = a * a + b * b, ty = py - HY, tz = pz - HZ;
    const qy = HY + (a * ty + b * tz) / det, qz = HZ + (-b * ty + a * tz) / det;
    dP[v * 3] = f * (px - x); dP[v * 3 + 1] = f * (qy - y); dP[v * 3 + 2] = f * (qz - z);
    if (size > 1) {   // (and from both sides, so it's smooth from one point to the next)
      gx = (standing(px + E, py, pz) - standing(px - E, py, pz)) / (2 * E); gy = (standing(px, py + E, pz) - standing(px, py - E, pz)) / (2 * E);
      gz = (standing(px, py, pz + E) - standing(px, py, pz - E)) / (2 * E);
    }
    // the surface's own direction there, brought back the same way (normals go through A transposed)
    const gl = Math.hypot(gx, gy, gz) || 1, mx = gx / gl, my = (a * gy + b * gz) / gl, mz = (-b * gy + a * gz) / gl, ml = Math.hypot(mx, my, mz) || 1;
    dN[v * 3] = f * (mx / ml - nx); dN[v * 3 + 1] = f * (my / ml - ny); dN[v * 3 + 2] = f * (mz / ml - nz);
  }
  function skinLegs(m) {
    const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, n = P.count;
    const idx = g.attributes.skinIndex.array, wt = g.attributes.skinWeight.array;
    for (let v = 0; v < n; v++) {
      const x = P.getX(v), y = P.getY(v), z = P.getZ(v), side = x < 0 ? 0 : 1;
      const arm = m.userData.armDist(x, y, z);
      const leg = parts.feet[side](x, y, z);
      // soft where the leg melts into the body; sharp between leg and arm (paws rest on top of the feet, and the top of
      // the foot must go with the foot, or it stays behind as a lump when the leg swings down)
      const w = smooth01((parts.body(x, y, z) - leg + 0.03) / 0.15) * smooth01((arm - leg + 0.02) / 0.05);
      idx[v * 4] = 0; idx[v * 4 + 1] = 1 + side; wt[v * 4] = 1 - w; wt[v * 4 + 1] = w;
      // the correction for standing: where this point should be on a properly blended standing shape, undone back through the bones
      const f = smooth01((lower - y) / 0.12) * smooth01((arm - 0.03) / 0.05);   // the lower body only, not the arms themselves
      if (f > 0) STEPS.forEach((st, k) => {
        _sc = Math.cos(angle * st); _ss = Math.sin(angle * st); _round = st;
        standFix(x, y, z, w, N.getX(v), N.getY(v), N.getZ(v), g.morphAttributes.position[k].array, g.morphAttributes.normal[k].array, v, f);
      });
    }
    if (size > 1) {   // (on a big character the standing legs are long thin slivers of the sitting surface: their corrected
                      //  directions are smoothed over each point's neighbours, or the shading comes out in stripes along them)
      const idx3 = g.index.array, first = new Int32Array(n + 1), nb = new Int32Array(idx3.length * 2);
      for (let i = 0; i < idx3.length; i++) first[idx3[i] + 1] += 2;
      for (let i = 0; i < n; i++) first[i + 1] += first[i];
      const put = first.slice(0, -1);
      for (let t = 0; t < idx3.length; t += 3) for (let e = 0; e < 3; e++) { const a = idx3[t + e]; nb[put[a]++] = idx3[t + (e + 1) % 3]; nb[put[a]++] = idx3[t + (e + 2) % 3]; }
      for (const att of g.morphAttributes.normal) for (let round = 0; round < 8; round++) {
        const a = att.array, out = new Float32Array(a.length);
        for (let i = 0; i < n; i++) {
          let x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2];
          for (let k = first[i]; k < first[i + 1]; k++) { const j = nb[k] * 3; x += a[j]; y += a[j + 1]; z += a[j + 2]; }
          const c = 1 + first[i + 1] - first[i]; out[i * 3] = x / c; out[i * 3 + 1] = y / c; out[i * 3 + 2] = z / c;
        }
        a.set(out);
      }
    }
    g.attributes.skinIndex.needsUpdate = g.attributes.skinWeight.needsUpdate = true;
    g.morphAttributes.position.forEach(a => (a.needsUpdate = true)); g.morphAttributes.normal.forEach(a => (a.needsUpdate = true));
  }
  // The skinned meshes are made straight away (everything on the root bone, so it looks exactly the same); the leg weights
  // and the standing correction are worked out afterwards, one sculpt a frame.
  const queue = [];
  body.updateMatrixWorld(true);
  for (const poses of poseSets) poses.meshes.forEach((m, i) => {
    const g = m.geometry, n = g.attributes.position.count, wt = new Float32Array(n * 4);
    for (let v = 0; v < n; v++) wt[v * 4] = 1;
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wt, 4));
    g.morphAttributes.position = STEPS.map(() => new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    g.morphAttributes.normal = STEPS.map(() => new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    g.morphTargetsRelative = true;
    const sm = new THREE.SkinnedMesh(g, m.material);   // (picks up the correction as morph target 0)
    Object.assign(sm, { visible: m.visible, castShadow: m.castShadow, receiveShadow: m.receiveShadow, frustumCulled: false, userData: m.userData });
    sm.position.copy(m.position); sm.quaternion.copy(m.quaternion); sm.scale.copy(m.scale);
    m.children.slice().forEach(c => sm.add(c));
    m.parent.add(sm); m.parent.remove(m); poses.meshes[i] = sm;
    sm.updateMatrixWorld(true); sm.bind(skeleton);
    queue.push(() => skinLegs(sm));
  });
  return {
    bones, get rise() { return getRise(); },
    /** call every frame with how far up it is (0 sitting, 1 standing); returns how far to raise it */
    set(stand) {
      if (queue.length) { if (stand > 0) while (queue.length) queue.shift()(); else queue.shift()(); }   // (legs ready before it stands)
      bones.forEach(b => (b.rotation.x = angle * stand));  // legs swing down under it
      // the clean standing shape for this height: blended between the two nearest corrections
      const inf = STEPS.map((st, k) => { const lo = k ? STEPS[k - 1] : 0, hi = STEPS[k + 1];
        return stand <= st ? Math.max(0, (stand - lo) / (st - lo)) : hi === undefined ? 1 : Math.max(0, (hi - stand) / (hi - st)); });
      if (params.has('nostandfix')) inf.fill(0);   // (test stills: bones only)
      for (const ps of poseSets) ps.meshes.forEach(m => inf.forEach((v, k) => (m.morphTargetInfluences[k] = v)));   // (all of them: the pose shown can change, and a stale one flickers for a frame)
      return stand > 0 ? getRise() * stand : 0;
    },
  };
}
const nomLegs = legRig({ body: alienBody, mover: alien, parts: nomParts, hips: NOM_HIPS, angle: NOM_STAND, roundBottom: nomRoundBottom,
                         blend: 0.09, lower: 0.62, riseBox: [[0, -0.15, -0.1], [0.7, 0.6, 0.8], 0.02], poseSets: [alienPoses, nomStretch, nomWave, nomStrum] });
// Barry's: he gets up on his feet for his big good-morning stretch
const BEAR_HIPS = [[-0.52, 0.45, 0.25], [0.52, 0.45, 0.25]];
const BEAR_STAND = +(params.get('barrylegs') || 1.25);
const bearRoundBottom = S.lathe([[0, 0.0], [0.45, 0.02], [0.75, 0.08], [0.95, 0.18], [1.08, 0.33], [1.14, 0.55], [1.16, 0.75], [1.14, 0.95], [1.09, 1.35],
  [1.0, 1.75], [0.92, 2.08], [0.79, 2.38], [0.6, 2.6], [0.34, 2.73], [0, 2.77]], 1.08, 0.85);
const bearLegs = legRig({ body: bearBody, mover: bear, parts: bearParts, hips: BEAR_HIPS, angle: BEAR_STAND, roundBottom: bearRoundBottom,
                          blend: 0.14, lower: 0.95, riseBox: [[0, -0.2, -0.2], [1.2, 1.0, 1.45], 0.03], poseSets: [bearPoses, bearStretch, bearWave, bearTap], size: 1.75 });
nomStrum.meshes.forEach(m => (m.visible = false)); bearTap.meshes.forEach(m => (m.visible = false));

// =====================================================================
// Coffee pot for refills (plain geometry)
// =====================================================================
const pot = new THREE.Group(); alienArms.add(pot);
{
  const enamel = new THREE.MeshToonMaterial({ color: 0x5cc6c9, gradientMap: TOON_BANDS.cel });
  const prof = [[0, -0.13], [0.11, -0.13], [0.15, -0.08], [0.16, 0.0], [0.14, 0.08], [0.1, 0.12], [0.11, 0.135], [0, 0.135]].map(([x, y]) => new THREE.Vector2(x, y));
  pot.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 40), enamel));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), M.ceramic); knob.position.y = 0.16; pot.add(knob);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.034, 0.18, 14), enamel);
  spout.position.set(0.18, 0.03, 0); spout.rotation.z = -0.95; pot.add(spout);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 10, 24, Math.PI * 1.2), enamel);
  handle.position.set(-0.16, 0.0, 0); handle.rotation.z = Math.PI * 0.4; pot.add(handle);
  pot.userData.tip = new THREE.Object3D(); pot.userData.tip.position.set(0.255, 0.09, 0); pot.add(pot.userData.tip);
}
pot.visible = false; pot.scale.setScalar(1.25); pot.position.set(...UA([0, 0.5, 0.62]));   // between its paws
const POT_AWAY = [-.29,.18,-.67];
const stream = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshToonMaterial({ color: 0x5a3418, gradientMap: TOON_BANDS.cel }));
stream.visible = false; scene.add(stream);
const _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3();
function pourStream(from, to, t, flow) {        // a stream of coffee arcing from the spout into a mug
  from.getWorldPosition(_s1); to.getWorldPosition(_s2); _s2.y -= 0.02;
  if (_s1.y < _s2.y + 0.05) { stream.visible = false; return; }   // never pour uphill
  // leaves the spout sideways, then falls straight down into the mug
  const wob = 0.008 * Math.sin(t * 30);
  const bend = new THREE.Vector3(_s2.x + wob, _s1.y, _s2.z + wob);
  const curve = new THREE.QuadraticBezierCurve3(_s1.clone(), bend, _s2.clone());
  stream.geometry.dispose();
  stream.geometry = new THREE.TubeGeometry(curve, 16, .024*smooth((flow-.6)/.3), 8, false);
  stream.visible = true;
}

// =====================================================================
// Halloween: a jack-o'-lantern for the last week of October (glowing after dark), and bats on the 31st
// =====================================================================
const pumpkin = new THREE.Group(); scene.add(pumpkin);
pumpkin.position.set(1.18, 0, 1.55); pumpkin.rotation.y = -0.35;
const pumpkinGlow = new THREE.MeshBasicMaterial({ color: 0xffc94a }), pumpkinDark = new THREE.MeshBasicMaterial({ color: 0x3a2410 });
const pumpkinFace = [];
{
  const g = new THREE.SphereGeometry(0.3, 48, 32), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {        // ribbed and a little squashed
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x);
    const r = 0.93 + 0.07 * Math.abs(Math.cos(a * 4));
    pos.setXYZ(i, x * r, y * 0.78, z * r);
  }
  g.computeVertexNormals();
  const body = new THREE.Mesh(g, new THREE.MeshToonMaterial({ color: 0xf28c28, gradientMap: TOON_BANDS.cel }));
  body.position.y = 0.235; pumpkin.add(body);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.11, 10), new THREE.MeshToonMaterial({ color: 0x6b5a2e, gradientMap: TOON_BANDS.cel }));
  stem.position.y = 0.5; stem.rotation.z = 0.25; pumpkin.add(stem);
  const tri = (pts) => { const sh = new THREE.Shape(); sh.moveTo(...pts[0]); for (const q of pts.slice(1)) sh.lineTo(...q); return new THREE.ShapeGeometry(sh); };
  const parts = [tri([[-0.15, 0.06], [-0.05, 0.06], [-0.1, 0.15]]), tri([[0.05, 0.06], [0.15, 0.06], [0.1, 0.15]]),
                 tri([[-0.03, 0.0], [0.03, 0.0], [0, 0.05]]),
                 tri([[-0.17, -0.04], [0.17, -0.04], [0.12, -0.1], [0.07, -0.07], [0.02, -0.11], [-0.03, -0.07], [-0.08, -0.11], [-0.12, -0.08]])];
  for (const geo of parts) { const m = new THREE.Mesh(geo, pumpkinDark); m.position.set(0, 0.25, 0.288); pumpkin.add(m); pumpkinFace.push(m); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTexEarly(), color: 0xffa940, transparent: true, depthWrite: false, opacity: 0 }));
  glow.position.set(0, 0.26, 0.4); glow.scale.set(0.9, 0.7, 1); pumpkin.add(glow); pumpkin.userData.glow = glow;
}
function puffTexEarly() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,0.8)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
pumpkin.visible = false;
const batMat = new THREE.MeshBasicMaterial({ color: 0x2b2233, side: THREE.DoubleSide });
// =====================================================================
// Movie night: a little TV on the floor at the front right, facing them; popcorn in Barry's arms
// =====================================================================
const tv = new THREE.Group(); scene.add(tv);
tv.position.set(1.3, 0, 1.95); tv.rotation.y = -1.3;     // turned towards the two of them (we see the screen side-on)
const tvScreenMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
{
  const shell = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.46, 0.4, 3, 0.07), new THREE.MeshToonMaterial({ color: 0x7fb7a6, gradientMap: TOON_BANDS.cel }));
  shell.position.y = 0.33; tv.add(shell);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.32), tvScreenMat); scr.position.set(-0.03, 0.34, 0.202); tv.add(scr);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), M.black); knob.position.set(0.25, 0.4, 0.2); tv.add(knob);
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.015, 0.12, 8), M.black); leg.position.set(s * 0.22, 0.06, 0); tv.add(leg);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), M.black);
    ant.position.set(s * 0.07, 0.68, 0); ant.rotation.z = -s * 0.5; tv.add(ant);
  }
}
const tvGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTexEarly(), transparent: true, depthWrite: false, opacity: 0, toneMapped: false }));
tvGlow.position.set(-0.03, 0.36, 0.35); tvGlow.scale.set(1.1, 0.8, 1); tv.add(tvGlow);
const tvLight = new THREE.PointLight(0x88aaff, 0, 5, 1.2); tvLight.position.set(0, 0.5, 0.6); tv.add(tvLight);
tv.visible = false;

const popcorn = new THREE.Group(); bearArms.add(popcorn);
popcorn.position.set(...BA([0, 1.0, 1.28]));
{
  const prof = [[0, -0.1], [0.2, -0.1], [0.27, 0.0], [0.3, 0.1], [0.28, 0.1]].map(([x, y]) => new THREE.Vector2(x, y));
  const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8473c'; g.fillRect(i * 8, 0, 8, 8); }
  const stripes = new THREE.CanvasTexture(c); stripes.colorSpace = THREE.SRGBColorSpace; stripes.wrapS = THREE.RepeatWrapping; stripes.repeat.x = 3;
  popcorn.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 32), new THREE.MeshToonMaterial({ map: stripes, gradientMap: TOON_BANDS.cel, side: THREE.DoubleSide })));
  const kernelMat = new THREE.MeshToonMaterial({ color: 0xfff1c2, gradientMap: TOON_BANDS.cel });
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4, r = 0.2 * Math.sqrt((i + 0.5) / 22);
    const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), kernelMat);
    k.position.set(Math.cos(a) * r, 0.1 + 0.07 * (1 - r / 0.2), Math.sin(a) * r); k.rotation.set(i, i * 2, 0); popcorn.add(k);
  }
}
popcorn.visible = false;
const flyKernel = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), new THREE.MeshToonMaterial({ color: 0xfff1c2, gradientMap: TOON_BANDS.cel }));
flyKernel.visible = false; scene.add(flyKernel);

// =====================================================================
// Jamming along to music: a tambourine for Barry, maracas for Nom, and notes floating up
// =====================================================================
const gold = new THREE.MeshToonMaterial({ color: 0xe3a33d, gradientMap: TOON_BANDS.cel });
const tambourine = new THREE.Group(); bearArms.add(tambourine);
tambourine.position.set(...BA([0, 1.1, 1.3]));
{
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.07, 32, 1, true), new THREE.MeshToonMaterial({ color: 0xb5562f, gradientMap: TOON_BANDS.cel, side: THREE.DoubleSide }));
  ring.rotation.x = Math.PI / 2; tambourine.add(ring);
  const skin = new THREE.Mesh(new THREE.CircleGeometry(0.255, 32), new THREE.MeshToonMaterial({ color: 0xf6ead2, gradientMap: TOON_BANDS.cel, side: THREE.DoubleSide }));
  skin.position.z = -0.03; tambourine.add(skin);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2, j = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 14), gold);
    j.position.set(Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0.02); j.rotation.x = Math.PI / 2; tambourine.add(j);
  }
}
tambourine.visible = false;
const maracas = [-1, 1].map(s => {
  const g = new THREE.Group(); alienArms.add(g);
  g.position.set(...UA([s * 0.3, 0.5, 0.5]));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), new THREE.MeshToonMaterial({ color: s < 0 ? 0x5cc6c9 : 0xffd34d, gradientMap: TOON_BANDS.cel }));
  head.position.y = 0.17; head.scale.set(1, 1.15, 1); g.add(head);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 8, 24), new THREE.MeshToonMaterial({ color: 0xff6b9a, gradientMap: TOON_BANDS.cel }));
  band.position.y = 0.17; band.rotation.x = Math.PI / 2; g.add(band);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.16, 10), new THREE.MeshToonMaterial({ color: 0x9a6338, gradientMap: TOON_BANDS.cel }));
  handle.position.y = 0.04; g.add(handle);
  g.rotation.z = -s * 0.25; g.visible = false; return g;
});
const wood = new THREE.MeshToonMaterial({ color: 0xb5733f, gradientMap: TOON_BANDS.cel });
const drumSkin = new THREE.MeshToonMaterial({ color: 0xf6ead2, gradientMap: TOON_BANDS.cel });
const bongos = new THREE.Group(); bearBody.add(bongos);
bongos.position.set(0, 0.84, 1.3); bongos.rotation.x = 0.3;
for (const [x, r] of [[-0.4, 0.17], [0.4, 0.14]]) {          // a big one and a little one, under his paws
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.82, 0.26, 28), wood); shell.position.x = x; bongos.add(shell);
  const top = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 28), drumSkin); top.rotation.x = -Math.PI / 2; top.position.set(x, 0.131, 0); bongos.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.016, 8, 28), gold); rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.12, 0); bongos.add(rim);
}
{ const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.07), wood); bongos.add(bridge); }
bongos.visible = false;
const uke = new THREE.Group(); alienBody.add(uke);
uke.position.set(0.2, 0.52, 0.62); uke.rotation.set(0, 0, -0.45);   // body by its strumming paw, neck rising to the left
{
  const bodyMat = new THREE.MeshToonMaterial({ color: 0xd08a4a, gradientMap: TOON_BANDS.cel });
  for (const [x, r] of [[0, 0.15], [-0.17, 0.115]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), bodyMat); b.position.x = x; b.scale.z = 0.32; uke.add(b); }
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), M.black); hole.position.set(-0.08, 0.0, 0.05); uke.add(hole);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.03), new THREE.MeshToonMaterial({ color: 0x7a4a2e, gradientMap: TOON_BANDS.cel }));
  neck.position.set(-0.45, 0, 0.02); uke.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.075, 0.035), neck.material); head.position.set(-0.67, 0.0, 0.02); head.rotation.z = 0.15; uke.add(head);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 0.015), neck.material); bridge.position.set(0.07, 0, 0.05); uke.add(bridge);
  const strMat = new THREE.MeshBasicMaterial({ color: 0xf3ecdc });
  for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.004, 0.004), strMat); st.position.set(-0.3, -0.018 + i * 0.012, 0.058); uke.add(st); }
}
uke.visible = false;
const noteTex = ['♪', '♫'].map(ch => {
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d');
  g.font = 'bold 78px "Apple Symbols", "Segoe UI Symbol", "Noto Sans Symbols", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.strokeText(ch, 48, 52); g.fillStyle = '#7a4fc9'; g.fillText(ch, 48, 52);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
});
const pigNotes = Array.from({ length: 4 }, (_, i) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex[i % 2], transparent: true, depthWrite: false, toneMapped: false }));
  sp.visible = false; scene.add(sp); return sp;
});   // (Puedco's humming)
const notes = Array.from({ length: 6 }, (_, i) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex[i % 2], transparent: true, depthWrite: false, toneMapped: false }));
  sp.visible = false; sp.userData = { born: -1e9, x: 0 }; scene.add(sp); return sp;
});

// =====================================================================
// Little extras: a lamp after dark, hearts when patted, weather things, the festive season
// =====================================================================
const lamp = new THREE.Group(); scene.add(lamp); lamp.position.set(-2.62, 0, 0.35);
const lampShade = new THREE.MeshBasicMaterial({ color: 0xffe2a8, side: THREE.DoubleSide });
{
  const dark = new THREE.MeshToonMaterial({ color: 0x5a4636, gradientMap: TOON_BANDS.cel });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.05, 24), dark); base.position.y = 0.025; lamp.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.9, 10), dark); pole.position.y = 0.5; lamp.add(pole);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 0.24, 28, 1, true), lampShade); shade.position.y = 0.98; lamp.add(shade);
}
const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTexEarly(), color: 0xffc27a, transparent: true, depthWrite: false, toneMapped: false }));
lampGlow.position.set(0, 0.9, 0.05); lampGlow.scale.set(1.1, 1.1, 1); lamp.add(lampGlow);
const lampLight = new THREE.PointLight(0xffb066, 0, 4.5, 1.2); lampLight.position.set(0, 0.95, 0.2); lamp.add(lampLight);
lamp.visible = false;

const heartTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.translate(48, 50);
  g.fillStyle = '#ff5f8f'; g.strokeStyle = '#ffffff'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-46, 0, -28, -38, 0, -14); g.bezierCurveTo(28, -38, 46, 0, 0, 30); g.stroke(); g.fill();
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
})();
const hearts = [0, 1, 2].map(() => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, toneMapped: false })); h.visible = false; scene.add(h); return h; });

// Special days (days.js): the props
const dayProps = {};
{
  const t = (color, extra) => new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: TOON_BANDS.cel }, extra || {}));
  // New Year: paper bunting, HAPPY and the year above Nom (Barry's head is in the way of the rest: plain flags on his other side)
  const bunting = new THREE.Group(); scene.add(bunting); bunting.visible = false; dayProps.bunting = bunting; dayProps.flags = [];
  const flagCols = ['#e8588a', '#e0a11b', '#2fa3b0', '#8467d6', '#ee7434'];
  const string = (f, x0, x1) => bunting.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const x = x0 + (x1 - x0) * i / 12; return new THREE.Vector3(x, f(x), -0.7); })), 40, 0.011, 6), t(0x8a6a4a)));
  const upper = (x) => 3.0 + 0.03 * (x + 0.4) ** 2, lower = (x) => 2.54 + 0.06 * (x + 1.7) ** 2;
  string(upper, -8, 8); string(lower, -8, 0);
  const flag = (f, x, w, h, col) => {   // (it hangs from the string by its top edge; the letter, if any, is painted by drawBunting)
    const c = document.createElement('canvas'); c.width = 96; c.height = 112; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide, toneMapped: false })); m.geometry.translate(0, -h / 2, 0);
    m.position.set(x, f(x), -0.69); m.userData = { c, tx, col, tilt: Math.atan(f(x + 0.05) - f(x - 0.05)) * 5 }; bunting.add(m); dayProps.flags.push(m); };
  for (let i = 0; i < 5; i++) flag(upper, -2.72 + i * 0.41, 0.37, 0.4, flagCols[i]);
  for (let i = 0; i < 4; i++) flag(lower, -2.52 + i * 0.41, 0.37, 0.4, flagCols[(i + 2) % 5]);
  for (let i = 0; i < 4; i++) flag(upper, 1.12 + i * 0.32, 0.25, 0.3, flagCols[(i + 1) % 5]);
  dayProps.drawBunting = (year) => { if (dayProps.buntingYear === year) return; dayProps.buntingYear = year;
    const letters = 'HAPPY' + year;
    dayProps.flags.forEach((m, i) => { const { c, tx, col } = m.userData, x = c.getContext('2d'); x.clearRect(0, 0, 96, 112);
      x.fillStyle = col; x.beginPath(); if (letters[i]) { x.moveTo(2, 0); x.lineTo(94, 0); x.lineTo(94, 110); x.lineTo(48, 90); x.lineTo(2, 110); } else { x.moveTo(2, 0); x.lineTo(94, 0); x.lineTo(48, 110); } x.fill();
      if (letters[i]) { x.fillStyle = '#ffffff'; x.font = '900 74px ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(letters[i], 48, 49); }
      tx.needsUpdate = true; }); };
  // Lunar New Year: two red paper lanterns hanging from above, gold caps and tassels
  dayProps.lanterns = [[-2.1, 2.6, 0.1, 1.25], [1.55, 2.75, 0.6, 1.1]].map(([x, y, z, k]) => {
    const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);   // (pivots at the string's top: they sway)
    const red = t(0xe0302a), gold = t(0xe8b53a);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.2, 6), t(0x3a2a20)); string.position.y = 0.6; g.add(string);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22 * k, 28, 18), red); body.scale.y = 0.8; body.position.y = -0.22 * k; g.add(body);
    for (const sy of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * k, 0.11 * k, 0.05 * k, 20), gold); cap.position.y = -0.22 * k + sy * 0.18 * k; g.add(cap); }
    for (let i = 0; i < 6; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(0.221 * k, 0.004, 4, 32, Math.PI), t(0xb01e1a)); rib.scale.y = 0.8; rib.rotation.set(0, i * Math.PI / 6, Math.PI / 2); rib.position.y = -0.22 * k; g.add(rib); }
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.03 * k, 0.16 * k, 10), gold); tassel.position.y = -0.52 * k; g.add(tassel);
    g.visible = false; return g;
  });
  // Valentine's Day: a folded card between them (a heart on the front) and hearts drifting up behind
  const card = new THREE.Group(); card.position.set(-0.8, 0, 1.75); card.rotation.y = 0.3; card.scale.setScalar(1.3); scene.add(card);
  const cardTex = (() => { const c = document.createElement('canvas'); c.width = 96; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#fff4f6'; x.fillRect(0, 0, 96, 128); x.strokeStyle = '#ff8fab'; x.lineWidth = 6; x.strokeRect(6, 6, 84, 116);
    x.drawImage(heartTex.image, 12, 26, 72, 72); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), side > 0 ? t(0xffffff, { map: cardTex }) : t(0xfff4f6, { side: THREE.DoubleSide }));
    leaf.geometry.translate(side * 0.12, 0.16, 0); leaf.rotation.y = side * 0.5; leaf.position.z = side > 0 ? 0.01 : 0; leaf.rotation.x = -0.12; card.add(leaf);
  }
  card.visible = false; dayProps.card = card;
  dayProps.hearts = Array.from({ length: 7 }, () => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, toneMapped: false })); h.visible = false; scene.add(h); return h; });
  // Easter: painted eggs about the floor (and one on Barry's head: he's bad at hiding them), bunny ears for Nom (not a bunny)
  const eggCols = [[0x8fd3f4, 0xfff1a8], [0xffb3c7, 0xffffff], [0xc5e8a5, 0xff9fb8], [0xffe08a, 0x9ad0f5], [0xd8b8f0, 0xfff1a8]];
  const eggTex = ([a, b]) => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#' + a.toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 64); x.fillStyle = '#' + b.toString(16).padStart(6, '0');
    for (const y of [20, 40]) x.fillRect(0, y, 64, 6); for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(i * 8 + 4, 30, 2.5, 0, 7); x.fill(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; };
  dayProps.eggs = [[-0.85, 1.75, 0.3], [0.95, 1.65, -0.4], [-2.05, 1.45, 0.8], [1.55, 1.3, 0.2], [-0.1, 1.95, -1.1]].map(([x, z, a], i) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), t(0xffffff, { map: eggTex(eggCols[i]) }));
    e.scale.set(1.6, 2.1, 1.6); e.position.set(x, 0.075 * 2.1, z); e.rotation.set(0, a, i % 2 ? 0.5 : 0); if (i % 2) e.position.y = 0.12; scene.add(e); e.visible = false; return e;
  });
  const headEgg = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16), t(0xffffff, { map: eggTex(eggCols[1]) }));
  headEgg.scale.set(1.3, 1.7, 1.3); headEgg.position.set(0.05, 2.72, 0.2); headEgg.rotation.z = -0.2; bearBody.add(headEgg); headEgg.visible = false; dayProps.headEgg = headEgg;
  const ears = new THREE.Group(); ears.position.set(0, 1.34, 0.12); ears.rotation.x = 0.1; ears.scale.setScalar(1.7); alienBody.add(ears);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.016, 8, 32, Math.PI), t(0xffffff)); band.scale.set(1, 0.55, 1); ears.add(band);
  for (const sx of [-1, 1]) {
    const ear = new THREE.Group(); ear.position.set(sx * 0.07, 0.1, 0); ear.rotation.z = -sx * 0.18; ears.add(ear);
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 12), t(0xffffff)); outer.scale.set(1, 2.6, 0.45); outer.position.y = 0.12; ear.add(outer);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10), t(0xffb6c9)); inner.scale.set(1, 3.2, 0.4); inner.position.set(0, 0.12, 0.016); ear.add(inner);
  }
  ears.visible = false; dayProps.bunnyEars = ears;
  // Teddy Bear Day: a rosette on Barry's chest ("Best Bear")
  const rosette = new THREE.Group(); rosette.position.set(0.52, 1.55, 0.92); rosette.rotation.set(-0.15, 0.45, 0); rosette.scale.setScalar(1.45); bearBody.add(rosette);
  const blue = t(0x3d7fd9), goldR = t(0xf2c94c);
  for (const sx of [-1, 1]) { const tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.01), blue); tail.position.set(sx * 0.035, -0.12, -0.01); tail.rotation.z = sx * 0.25; rosette.add(tail); }
  const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 14), blue); frill.rotation.x = Math.PI / 2; rosette.add(frill);
  const middle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 24), goldR); middle.rotation.x = Math.PI / 2; middle.position.z = 0.01; rosette.add(middle);
  rosette.visible = false; dayProps.rosette = rosette;
  // World Crocodile Day: a party hat for Greg and a tiny cake with one candle in front of Nom
  dayProps.gregHat = partyHat(0xff8fb8, 0xfff1a8, 0.15, 0.34, croc); dayProps.gregHat.position.set(0.33, 0.56, 0.12); dayProps.gregHat.rotation.set(0.35, 0, -0.3);
  const cake = new THREE.Group(); cake.position.set(-0.62, 0, 1.75); cake.scale.setScalar(1.5); scene.add(cake);
  const sponge = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 32), t(0xf7e3c0)); sponge.position.y = 0.05; cake.add(sponge);
  const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 32), t(0x9ed98a)); icing.position.y = 0.11; cake.add(icing);   // (green, for Greg)
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.015, 32), gloss(0xfbf8f2, 0.2)); plate.position.y = 0.008; cake.add(plate);
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 10), t(0xff8fb8)); candle.position.y = 0.17; cake.add(candle);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffc24a })); flame.scale.y = 1.7; flame.position.y = 0.235; cake.add(flame);
  cake.visible = false; dayProps.cake = cake; dayProps.flame = flame;
  // World UFO Day: a little flying saucer that drifts across the sky every so often (Nom waves at it)
  const ufo = new THREE.Group(); scene.add(ufo);
  const hull = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 16), gloss(0xb9c3cc, 0.3)); hull.scale.y = 0.28; ufo.add(hull); ufo.scale.setScalar(1.5);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshToonMaterial({ color: 0x9ff0d8, gradientMap: TOON_BANDS.cel, transparent: true, opacity: 0.85 }));
  dome.position.y = 0.05; ufo.add(dome);
  dayProps.ufoLights = [0, 1, 2, 3, 4, 5].map(i => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
    l.position.set(0.25 * Math.cos(i * Math.PI / 3), -0.01, 0.25 * Math.sin(i * Math.PI / 3)); ufo.add(l); return l; });
  ufo.visible = false; dayProps.ufo = ufo;
  // Friday the 13th: a black cat strolls across the front now and then
  const cat = new THREE.Group(); scene.add(cat);
  const fur = t(0x26222a), eyeY = new THREE.MeshBasicMaterial({ color: 0xf5d442 });
  const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), fur); catBody.scale.set(1.6, 0.85, 0.85); catBody.position.y = 0.24; cat.add(catBody);
  const catHead = new THREE.Group(); catHead.position.set(0.25, 0.36, 0); cat.add(catHead);
  catHead.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), fur));
  for (const sz of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 10), fur); ear.position.set(0, 0.1, sz * 0.055); ear.rotation.x = sz * 0.3; catHead.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), eyeY); eye.scale.set(0.5, 1.1, 1); eye.position.set(0.09, 0.02, sz * 0.045); catHead.add(eye);
  }
  catHead.rotation.y = -0.6;   // (glancing out at us as it goes)
  dayProps.catLegs = [[0.15, 0.07], [0.15, -0.07], [-0.15, 0.07], [-0.15, -0.07]].map(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.2, 10), fur); leg.geometry.translate(0, -0.1, 0); leg.position.set(x, 0.2, z); cat.add(leg); return leg; });
  const tailCurve = new THREE.CatmullRomCurve3([[-0.22, 0.27, 0], [-0.33, 0.35, 0], [-0.36, 0.5, 0], [-0.3, 0.6, 0]].map(p => new THREE.Vector3(...p)));
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.022, 8), fur); cat.add(tail); dayProps.catTail = tail;
  cat.visible = false; dayProps.cat = cat;
  // Pizza Day, Pig Day: an open pizza box on the floor (Puedco's hopes, fulfilled)
  const pizza = new THREE.Group(); pizza.position.set(-0.55, 0, 1.6); pizza.rotation.y = 0.3; pizza.scale.setScalar(1.25); scene.add(pizza);
  const board = t(0xd9b98a);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.5), board); base.position.y = 0.02; pizza.add(base);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.5), board); lid.geometry.translate(0, 0, -0.25); lid.position.set(0, 0.04, -0.25); lid.rotation.x = 1.35; pizza.add(lid);
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 40, 1, false, 0, Math.PI * 2 * 7 / 8), t(0xf2c35a)); pie.position.y = 0.05; pizza.add(pie);   // (one slice already gone)
  const sauce = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.022, 40, 1, false, 0, Math.PI * 2 * 7 / 8), t(0xe8963a)); sauce.position.y = 0.052; pizza.add(sauce);
  for (let i = 0; i < 7; i++) { const a = (i + 0.5) * Math.PI * 2 / 8, pep = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 16), t(0xc0392b)); pep.position.set(0.11 * Math.sin(a), 0.066, 0.11 * Math.cos(a)); pizza.add(pep); }
  pizza.visible = false; dayProps.pizza = pizza;
}

function showDayProps(t, sp, W, costume) {
  // the New Year bunting: drops in at midnight and stays until 6 January (not before the countdown of a replayed midnight is over)
  const td = today(), newYear = td.getMonth() === 0 && td.getDate() <= 6, nyeS = D.nyeS;
  dayProps.bunting.visible = nyeS != null ? nyeS >= 0 : newYear;
  if (dayProps.bunting.visible) {
    dayProps.drawBunting(td.getFullYear() + (td.getMonth() === 11 ? 1 : 0));
    const k = nyeS == null ? 1 : Math.min(1, nyeS / 1.4), drop = 1 - k;
    dayProps.bunting.position.y = 1.5 * drop * drop * drop;
    dayProps.flags.forEach((m, i) => { m.rotation.z = m.userData.tilt + 0.035 * Math.sin(t * 1.1 + i * 0.9); m.rotation.x = 0.12 * Math.sin(t * 0.8 + i * 1.3) + 0.5 * drop; });
  }
  dayProps.lanterns.forEach((g, i) => { g.visible = sp === 'lunar'; g.rotation.z = 0.05 * Math.sin(t * 0.9 + i * 2); g.rotation.x = 0.03 * Math.sin(t * 0.7 + i); });
  dayProps.card.visible = sp === 'valentine';
  dayProps.hearts.forEach((h, i) => {   // drifting up behind them, each on its own slow loop
    h.visible = sp === 'valentine';
    if (!h.visible) return;
    const k = ((t * 0.07 + i * 0.37) % 1), x = -2.6 + ((i * 0.83) % 1) * 5 + 0.15 * Math.sin(t * 0.8 + i);
    h.position.set(x, 0.3 + 2.6 * k, -0.8); h.scale.setScalar(0.22 + 0.07 * (i % 3)); h.material.opacity = Math.min(1, Math.min(k / 0.15, (1 - k) / 0.25)) * 0.85;
  });
  dayProps.eggs.forEach(e => (e.visible = sp === 'easter'));
  dayProps.headEgg.visible = sp === 'easter' && !costumeClearance.has(costume) && !W.hats;
  dayProps.bunnyEars.visible = sp === 'easter' && !costumeClearance.has(costume) && !W.hats;
  dayProps.rosette.visible = sp === 'teddy';
  dayProps.gregHat.visible = sp === 'croc' && !gregSanta.visible;
  dayProps.cake.visible = sp === 'croc' && !tv.visible; dayProps.flame.scale.set(1 + 0.15 * Math.sin(t * 17), 1.7 + 0.3 * Math.sin(t * 23), 1);
  // the UFO: across the sky every 5 minutes, 14 s a pass (test ?ufo=s, seconds into a pass)
  const up = params.has('ufo') ? +params.get('ufo') + t : t % 300, ufoOn = sp === 'ufo' && up < 14 && !ceoOn();
  dayProps.ufo.visible = ufoOn;
  if (ufoOn) {
    const k = up / 14;
    dayProps.ufo.position.set(-3.3 + 6.6 * k, 2.35 + 0.12 * Math.sin(up * 1.7), -1.6);
    dayProps.ufo.rotation.set(0.15 * Math.sin(up * 2.3), up * 1.5, 0.12 * Math.sin(up * 1.9));
    dayProps.ufoLights.forEach((l, i) => l.material.color.setHex((Math.floor(up * 6) + i) % 3 ? 0xffe066 : 0x7ff5c8));
    if (up > 4 && D.ufoWaved !== Math.floor(t / 300) && !params.has('ufo')) { D.ufoWaved = Math.floor(t / 300); D.pendingWave = true; }   // (hello…?)
  }
  // the black cat: across the front every 7 minutes, 11 s a stroll (test ?cat=s)
  const cs = params.has('cat') ? +params.get('cat') + t : t % 420, catOn = sp === 'friday13' && cs < 11 && !ceoOn();
  dayProps.cat.visible = catOn;
  if (catOn) {
    dayProps.cat.position.set(-3.4 + 6.8 * cs / 11, 0.01 * Math.abs(Math.sin(cs * 7)), 1.85);
    dayProps.catLegs.forEach((l, i) => (l.rotation.z = 0.45 * Math.sin(cs * 7 + (i === 0 || i === 3 ? 0 : Math.PI))));
    dayProps.catTail.rotation.x = 0.2 * Math.sin(cs * 2);
  }
  dayProps.pizza.visible = ['pizza', 'pig', 'pancakepizza'].includes(sp) && !tv.visible;
}
// weather: rain behind them, sunglasses on hot days, scarves when it's cold
const rain = Array.from({ length: 46 }, (_, i) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.2), new THREE.MeshBasicMaterial({ color: 0x9fc4e8, transparent: true, opacity: 0.55, depthWrite: false }));
  const r = (k) => { const x = Math.sin(i * 91.7 + k * 37.1) * 43758.5453; return x - Math.floor(x); };
  m.userData = { x: -3 + r(1) * 5.1, z: -1.2 - r(2) * 0.8, speed: 2.4 + r(3) * 0.8, off: r(4) * 3.4 };
  m.rotation.z = 0.12; m.visible = false; scene.add(m); return m;
});
// sunglasses with a chunky coloured frame (so they read as glasses, not big eyes): rounded-square lenses,
// a thick rim with a heavier brow bar, a bridge and arms
const shadeLens = new THREE.MeshPhongMaterial({ color: 0x2c3c4e, shininess: 140, specular: 0x8fa4c4 });
const bearFrameMat = new THREE.MeshPhongMaterial({ color: 0xd8443a, shininess: 70, specular: 0x553333 });
const nomFrameMat = new THREE.MeshPhongMaterial({ color: 0xf3c12e, shininess: 70, specular: 0x554422 });
const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 });
function roundRect(w, h, rad) {
  const sh = new THREE.Shape(), x = -w / 2, y = -h / 2;
  sh.moveTo(x + rad, y); sh.lineTo(x + w - rad, y); sh.quadraticCurveTo(x + w, y, x + w, y + rad);
  sh.lineTo(x + w, y + h - rad); sh.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  sh.lineTo(x + rad, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - rad);
  sh.lineTo(x, y + rad); sh.quadraticCurveTo(x, y, x + rad, y); return sh;
}
function sunnyLens(r, frameMat) {
  const g = new THREE.Group();
  const w = r * 2.25, h = r * 1.8, t = r * 0.26;
  const outer = roundRect(w, h, r * 0.55);
  const innerW = w - 2 * t, innerH = h - t * 1.6 - t; // heavier brow at the top
  const inner = roundRect(innerW, innerH, r * 0.4);
  const holePath = new THREE.Path(inner.getPoints(12).map(p => new THREE.Vector2(p.x, p.y - t * 0.3)));
  outer.holes.push(holePath);
  const frame = new THREE.Mesh(new THREE.ExtrudeGeometry(outer, { depth: r * 0.16, bevelEnabled: true, bevelThickness: r * 0.05, bevelSize: r * 0.05, bevelSegments: 2, curveSegments: 12 }), frameMat);
  frame.position.z = -r * 0.08; g.add(frame);
  const lens = new THREE.Mesh(new THREE.ShapeGeometry(inner, 12), shadeLens); lens.position.set(0, -t * 0.3, 0); g.add(lens);
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.2, r * 0.8), glintMat);
  glint.position.set(-r * 0.4, 0, 0.004); glint.rotation.z = -0.6; g.add(glint);
  return g;
}
const bearSunnies = new THREE.Group(); bearBody.add(bearSunnies);
{
  const r = 0.17, y = EYE.y + 0.01;
  for (const sx of [-1, 1]) {
    const lens = sunnyLens(r, bearFrameMat);
    lens.position.set(sx * EYE.x, y, fz(EYE.x, y) + 0.06); lens.rotation.y = sx * 0.42; bearSunnies.add(lens);
    // an arm running back towards his ear
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.42), bearFrameMat);
    arm.position.set(sx * (EYE.x + 0.25), y + 0.07, fz(EYE.x, y) - 0.12); arm.rotation.y = sx * 0.55; bearSunnies.add(arm);
  }
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.024, 8, 20, Math.PI), bearFrameMat);
  bridge.position.set(0, y + 0.03, fz(0, y) + 0.07); bearSunnies.add(bridge);
}
bearSunnies.visible = false;
const nomSunnies = alienEyes.map(({ white }) => {
  const lens = sunnyLens(0.19, nomFrameMat); lens.position.z = 0.07; lens.visible = false; white.parent.add(lens); return lens;
});
const nomBridge = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.022, 8, 20, Math.PI), nomFrameMat);
nomBridge.position.set(0, 1.14, alienFrontZ(0, 1.14) + 0.05); nomBridge.visible = false; alienBody.add(nomBridge);
// Ellipses fitted to the rigged torsos. Rise over the shoulder sockets
// while keeping the front edge below the moving mouths.
function neckBand(nom, tube, mat) {
  const radius = nom ? .718 : 1.155, depth = nom ? .438 : .958;
  const geo = new THREE.TorusGeometry(radius,tube,16,80);
  const p = geo.attributes.position;
  for (let i=0;i<p.count;i++) {
    const x = p.getX(i), z = p.getY(i);
    const side = x/Math.hypot(x,z);
    const lift = nom ? .245*THREE.MathUtils.smoothstep(Math.abs(side),.315,.87) : .105*side**4;
    p.setXYZ(i,x,z*depth/radius,p.getZ(i)-lift);
  }
  geo.computeVertexNormals();
  const ring = new THREE.Mesh(geo,mat);
  ring.rotation.x = Math.PI/2;
  return ring;
}
function scarf(nom, parent) {
  const radius = nom ? .626 : .98, tube = nom ? .064 : .1;
  const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#d8343a'; g.fillRect(i * 8, 0, 8, 8); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.repeat.x = 10;
  const mat = new THREE.MeshToonMaterial({ map: tx, gradientMap: TOON_BANDS.cel });
  const grp = new THREE.Group(); parent.add(grp); grp.position.y = nom ? .642 : 1.66;
  grp.add(neckBand(nom,tube,mat));
  const end = new THREE.Mesh(new RoundedBoxGeometry(tube * 2, radius * 0.7, tube * 1.2, 3, tube * 0.5), mat);
  end.geometry.translate(0,-radius*.35,0);
  // Continue the stripes across the end, including its rounded edges.
  const tip = end.geometry.attributes.position;
  const uv = end.geometry.attributes.uv;
  for (let i=0;i<tip.count;i++) uv.setXY(i,-tip.getY(i)/radius*.12,.5);
  end.position.set(nom ? -.092 : -.23,0,nom ? .44 : .99);
  if (nom) end.scale.y = .75;
  grp.add(end);
  grp.userData.tail = end;
  grp.visible = false; return grp;
}
const bearScarf = scarf(false,bearBody);
const nomScarf = scarf(true,alienBody);

// festive: Santa hats, a little tree with twinkling lights, presents on Christmas Day, fireworks at New Year
const bearLag = follower(12), nomLag = follower(14);
const bearFabric = follower(8), nomFabric = follower(9);
const longScarves = [], ribbons = [], feltHats = [];
const SANTA_RED = new THREE.Color(0xae1427);   // the hats and Nom's Santa suit
function santaHat(r, h, parent) {
  const g = new THREE.Group();
  const red = new THREE.MeshToonMaterial({ color: SANTA_RED, gradientMap: TOON_BANDS.cel }), white = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_BANDS.cel });
  const coneGeo = new THREE.LatheGeometry(Array.from({length:11},(_,i)=>{
    const u = i/10;
    return new THREE.Vector2(r*(1-u)*(1+.24*u), h*u);
  }),40);
  const cone = new THREE.Mesh(coneGeo, red); cone.rotation.z = -0.25;
  const stand = new THREE.Group(); stand.add(cone); g.add(stand); g.userData.stand = stand; g.userData.r = r;   // (see standHatUp)
  const brim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, r * 0.24, 10, 32), white); brim.rotation.x = Math.PI / 2; g.add(brim);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(r * 0.3, 16, 12), white); cone.add(pom);
  const bend = bendCrown(coneGeo,h,pom);
  g.userData.drape = (lag,press) => {
    if (!g.visible) return;
    const bendX = .105-.88*lag.x+.13*press, bendZ = -.06+.68*lag.y;
    bend(h*bendX,h*bendZ,h*(.045+.48*(bendX*bendX+bendZ*bendZ)+.14*press));
    pom.scale.set(1+.08*press,1-.13*press,1);
  };
  pom.position.y = h;
  g.visible = false; parent.add(g); return g;
}
// A hat is placed roughly by hand, then settled onto the head: the head's surface is felt for under the brim, and the hat
// is tipped to lie on it and lowered until the brim just rests on it (so it neither sinks in nor floats).
function seatHat(hat, head, r) {
  hat.parent.updateMatrixWorld(true); head.updateMatrixWorld(true);
  const probe = new THREE.Mesh(head.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  probe.matrixAutoUpdate = false; probe.matrixWorld.copy(head.matrixWorld);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(hat.getWorldQuaternion(new THREE.Quaternion())), down = up.clone().negate();
  const ray = new THREE.Raycaster(), hits = [];
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2, p = hat.localToWorld(new THREE.Vector3(r * Math.cos(a), 0, r * Math.sin(a)));
    ray.set(p.addScaledVector(up, 0.3), down); ray.far = 0.8;
    const h = ray.intersectObject(probe)[0]; if (h) hits.push(h.point);
  }
  if (hits.length < 12) return;   // (not over the head: leave it where it was put)
  const c = hits.reduce((m, p) => m.add(p), new THREE.Vector3()).divideScalar(hits.length), n = new THREE.Vector3();
  hits.forEach((p, k) => n.add(new THREE.Vector3().subVectors(p, c).cross(new THREE.Vector3().subVectors(hits[(k + 1) % hits.length], c))));
  n.normalize(); if (n.dot(up) < 0) n.negate();
  const toParent = new THREE.Matrix4().copy(hat.parent.matrixWorld).invert();
  hat.position.copy(c.addScaledVector(n, r * 0.12).applyMatrix4(toParent));
  const yaw = hat.rotation.y;
  hat.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.transformDirection(toParent)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
}
// A hat seated on a sloping forehead points out at us; this stands its cone up (k: how far towards straight up), pivoting
// on the edge of its base so the base dips into the head behind the brim instead of lifting out of it at the front.
function standHatUp(hat, k) {
  const v = new THREE.Vector3(0, 1, 0).applyQuaternion(hat.quaternion.clone().invert());   // the head's up, seen from the hat
  const a = Math.atan2(v.z, v.y) * k, r = hat.userData.r, st = hat.userData.stand, zp = -Math.sign(a) * r * 0.9;
  st.position.set(0, 0, zp); st.rotation.x = a; st.children[0].position.set(0, 0, -zp);
}
const bearSanta = santaHat(0.3, 0.55, bearBody); bearSanta.position.set(-0.22, 2.62, 0.25); bearSanta.rotation.set(0.1, 0, 0.3);
seatHat(bearSanta, bearPoses.meshes[0], 0.3);
const nomSanta = santaHat(0.19, 0.38, alienBody); nomSanta.position.set(0, 1.42, 0.34); nomSanta.rotation.x = 0.55;   // on his forehead, in front of his ears
seatHat(nomSanta, alienPoses.meshes[0], 0.19); standHatUp(nomSanta, 0.8);
const pigSanta = santaHat(0.17, 0.34, puedcoBody); pigSanta.position.set(0, 1.735, 0.04); pigSanta.rotation.set(0.12, 0, -0.12);   // (between his ears)
const gregSanta = santaHat(0.13, 0.27, croc); gregSanta.position.set(0.37, 0.43, 0.03); gregSanta.rotation.set(0.15, 0, -0.35);   // on top of his head, in front of his horns
// now and then over the festive season Nom dresses up as Santa: the suit is painted on like the Captain's Day uniform
// (see patchUniforms), with a gold buckle on the belt; Barry keeps his Santa hat
const santaDay = (n) => santaSeason(n) && n.getDate() !== 31   // (party hats for New Year's Eve)
  && ((n.getMonth() === 11 && (n.getDate() === 24 || n.getDate() === 25))
  || (n.getFullYear() * 37 + n.getMonth() * 31 + n.getDate() * 7) % 3 === 0);   // about one festive day in three, and always on Christmas Eve and Day
// Halloween costumes (the pumpkin week): Barry is a vampire (cape with a tall red-lined collar, little fangs),
// Nom is his bat (flapping wings), and Greg gets a tiny witch's hat
const capeBlack = new THREE.MeshToonMaterial({ color: 0x1c1822, gradientMap: TOON_BANDS.cel, side: THREE.FrontSide });
const capeRed = new THREE.MeshToonMaterial({ color: 0xb3202e, gradientMap: TOON_BANDS.cel, side: THREE.BackSide });
const vampire = new THREE.Group(); bearBody.add(vampire); vampire.visible = false;
{
  const layer = (geo, y) => { for (const m of [capeBlack, capeRed]) { const mesh = new THREE.Mesh(geo, m); mesh.position.y = y; vampire.add(mesh); } };
  // the cape hangs round his back from the shoulders to the floor
  layer(new THREE.CylinderGeometry(1.0, 1.42, 1.5, 48, 1, true, Math.PI * 0.4, Math.PI * 1.2), 0.92);
  // and a tall collar behind his head that rises to two points, red inside
  const collarGeo = new THREE.CylinderGeometry(1.12, 0.95, 0.62, 64, 6, true, Math.PI * 0.5, Math.PI);
  { const pos = collarGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i);
      const a = Math.atan2(x, z);                                   // 0 = front, ±π = straight behind
      const side = Math.abs(Math.sin(a));                           // 1 at the sides, 0 at the back
      const v = (y + 0.31) / 0.62;                                  // 0 at the neck, 1 at the top edge
      pos.setY(i, -0.31 + v * (0.62 + 0.42 * Math.pow(side, 3) - 0.12 * (1 - side)));   // dips at the back, peaks at the sides
      const flare = 1 + 0.18 * v * v * side; pos.setX(i, x * flare); pos.setZ(i, z * flare);
    }
    collarGeo.computeVertexNormals(); }
  layer(collarGeo, 1.95);
  vampire.scale.set(1.04, 1, 0.88); vampire.position.z = -0.06;
  // the cape's tie round his neck with a gold clasp
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.035, 8, 64), capeBlack.clone()); tie.material.side = THREE.FrontSide;
  tie.rotation.x = Math.PI / 2; tie.position.y = 1.68; tie.scale.set(1, 0.95, 1.02); vampire.add(tie);
  const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), new THREE.MeshToonMaterial({ color: 0xf2c230, gradientMap: TOON_BANDS.cel }));
  clasp.scale.z = 0.5; clasp.position.set(0, 1.66, fz(0, 1.66) / 0.88 + 0.07); vampire.add(clasp);
  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshToonMaterial({ color: 0xc0182a, gradientMap: TOON_BANDS.cel }));
  gem.scale.z = 0.6; gem.position.copy(clasp.position); gem.position.z += 0.03; vampire.add(gem);
  const fangMat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_BANDS.cel });
  for (const sx of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.08, 10), fangMat);
    f.rotation.x = Math.PI; f.position.set(sx * 0.05, 1.885, (fz(0, 1.9) + 0.17) / 0.88); vampire.add(f);
  }
}
const batWings = [-1, 1].map(sx => {
  const sh = new THREE.Shape();
  // a bat wing: a long top edge out to the tip, then scallops back in along the bottom
  sh.moveTo(0, 0.12); sh.quadraticCurveTo(0.35, 0.32, 0.72, 0.2);
  sh.quadraticCurveTo(0.62, 0.05, 0.6, -0.08); sh.quadraticCurveTo(0.5, -0.02, 0.42, -0.12);
  sh.quadraticCurveTo(0.32, -0.05, 0.22, -0.16); sh.quadraticCurveTo(0.12, -0.08, 0, -0.14); sh.lineTo(0, 0.12);
  const wing = new THREE.Mesh(new THREE.ShapeGeometry(sh, 16), new THREE.MeshToonMaterial({ color: 0x3b2c4d, gradientMap: TOON_BANDS.cel, side: THREE.DoubleSide }));
  wing.scale.x = sx;
  wing.rotation.z = sx * 0.45; wing.scale.multiplyScalar(1.3);
  const pivot = new THREE.Group(); pivot.position.set(sx * 0.4, 1.02, -0.28); pivot.add(wing); pivot.visible = false;
  alienBody.add(pivot); return pivot;
});
const gregWitch = new THREE.Group(); croc.add(gregWitch); gregWitch.visible = false;
{
  const hatMat = new THREE.MeshToonMaterial({ color: 0x2a2238, gradientMap: TOON_BANDS.cel });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.015, 24), hatMat); gregWitch.add(brim);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.24, 20), hatMat); cone.position.y = 0.12; cone.rotation.z = -0.25; gregWitch.add(cone);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.087, 0.087, 0.03, 20), new THREE.MeshToonMaterial({ color: 0xff8a1f, gradientMap: TOON_BANDS.cel })); band.position.y = 0.02; gregWitch.add(band);
  gregWitch.position.set(0.37, 0.5, 0.02); gregWitch.rotation.z = -0.3; gregWitch.scale.setScalar(1.4);
}
// …and a different costume each day of Halloween week (vampires on the night itself)
const toon = (color, extra) => new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: TOON_BANDS.cel }, extra || {}));
const COSTUME_DAYS = ['vampire', 'pirate', 'vampire', 'witch', 'mummy', 'traveller', 'captain', 'vampire'];   // 24-31 Oct
let costumeAsked = null;   // { name (or null to take it off), until }: dressing up when asked in the chat, for an hour
function costumeToday(n) {
  if (params.has('costume')) return params.get('costume');
  if (costumeAsked && performance.now() < costumeAsked.until) return costumeAsked.name;
  if (params.has('halloween')) return 'vampire';
  if (santaDay(n)) return 'santa';
  if (special(n) === 'pirate') return 'pirate';   // (Talk Like a Pirate Day)
  return n.getMonth() === 9 && n.getDate() >= 24 ? COSTUME_DAYS[n.getDate() - 24] : null;
}
const COSTUME = { vampire: [vampire, ...batWings, gregWitch], pirate: [], witch: [], mummy: [], devil: [], ghost: [], traveller: [], captain: [], santa: [] };
const wear = (name, obj, parent) => { parent.add(obj); obj.visible = false; COSTUME[name].push(obj); return obj; };
{ const buckle = wear('santa', new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 4), gloss(0xd9b04a, 0.25)), alienBody);   // Santa Nom's square gold buckle
  buckle.rotation.z = Math.PI / 4; buckle.scale.set(1.2, 0.8, 1); var santaBuckle = buckle; }
// Barry the reindeer, to go with Santa Nom: soft plush antlers (in place of his Santa hat) and a red nose
{
  const felt = new THREE.MeshToonMaterial({ color: 0x8b5a36, gradientMap: TOON_BANDS.cel });
  const probe = new THREE.Mesh(bearPoses.meshes[0].geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const ray = new THREE.Raycaster();
  for (const s of [-1, 1]) {
    ray.set(new THREE.Vector3(s * 0.34, 4, 0.18), new THREE.Vector3(0, -1, 0));
    const hit = ray.intersectObject(probe)[0], y0 = hit ? hit.point.y - 0.03 : 2.7;   // (sat on the top of his head)
    const g = wear('santa', new THREE.Group(), bearBody); g.position.set(s * 0.34, y0, 0.18); g.scale.setScalar(0.7); g.rotation.z = -s * 0.3;   // small, leaning outwards
    const branch = (pts, r0, r1) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(s * x, y, z)));
      const geo = new THREE.TubeGeometry(curve, 16, 1, 10), pos = geo.attributes.position, c = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {   // taper from r0 to r1 along the branch
        const u = Math.floor(i / 11) / 16, p = curve.getPointAt(u, c), k = r0 + (r1 - r0) * u;
        pos.setXYZ(i, p.x + (pos.getX(i) - p.x) * k, p.y + (pos.getY(i) - p.y) * k, p.z + (pos.getZ(i) - p.z) * k);
      }
      geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, felt));
      const tip = new THREE.Mesh(new THREE.SphereGeometry(r1, 12, 10), felt); tip.position.copy(curve.getPointAt(1)); g.add(tip);
    };
    branch([[0, -0.05, 0], [0.06, 0.18, -0.02], [0.18, 0.38, -0.04], [0.32, 0.52, -0.02]], 0.1, 0.065);   // the main beam, curving outwards
    branch([[0.07, 0.2, -0.02], [-0.02, 0.33, 0.0], [-0.04, 0.45, 0.02]], 0.07, 0.055);                    // a tine pointing up
    branch([[0.17, 0.37, -0.04], [0.2, 0.5, 0.02], [0.18, 0.6, 0.05]], 0.06, 0.05);                      // and a smaller one
  }
  const nose = wear('santa', new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), gloss(0xd0182b, 0.15)), bearBody);   // over his own nose
  nose.position.set(0, 2.09, fz(0, 1.98) + 0.115); nose.scale.set(0.105, 0.085, 0.07);
}
// Suspend the bell and tassels from their top edges, so only the loose ends move.
const bellPivot = new THREE.Group(), tassels = [];
{
  const collar = wear('santa', new THREE.Group(), bearBody);
  const felt = toon(0x276045), brass = toon(0xffbe36);
  const band = neckBand(false,.088,felt);
  band.position.y = 1.63; collar.add(band);
  collar.add(bellPivot);
  bellPivot.position.set(0, 1.63, fz(0, 1.49) + .102);
  const bell = new THREE.Group(); bellPivot.add(bell);
  bell.position.y = -.14;
  solid(brass,[0,0,0],[.124,.127,.112],bell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.12,.015,8,32),brass);
  rim.rotation.x = Math.PI/2; bell.add(rim);
  solid(toon(0x6a3824),[0,-.05,.103],[.022,.022,.012],bell);
  solid(brass,[0,.12,0],[.041,.062,.041],bell);
}
const STAND_HEM = 0.32, STAND_BELT = 0.52;   // Nom's painted-on outfits standing: where they end, and Santa's belt (sitting: 0.6)
const BEAR_STAND_HEM = 0.5;                  // and where Barry's end when he stands
function placeBuckle(up) { const y = 0.6 + (STAND_BELT - 0.6) * up; santaBuckle.position.set(0, y, alienFrontZ(0, y) + 0.012); }
placeBuckle(0);
// Sewn felt hats. Bend the crown above the ribbon so its base stays seated.
function witchHat(r, h, band) {
  const g = new THREE.Group(), felt = toon(0x38254e, { side: THREE.DoubleSide });
  const brim = new THREE.Mesh(new THREE.TorusGeometry(.80, .21, 16, 64), felt);
  brim.geometry.rotateX(Math.PI / 2);
  brim.geometry.scale(1, .29, 1);
  const p = brim.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setY(i, p.getY(i) + .1*x*x + .055*x*p.getZ(i));
  }
  brim.geometry.computeVertexNormals();
  g.add(brim);
  const profile = [[.66,-.04],[.655,.06],[.59,.24],[.46,.47],[.34,.67],[.23,.82],[.13,.94],[.055,.99],[0,1]];
  const crown = new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y*h/r)),48);
  const v = crown.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const t = Math.max(0, v.getY(i)*r/h);
    v.setX(i, v.getX(i) - .62*t**3);
    v.setY(i, v.getY(i) - .28*t**8);
  }
  crown.computeVertexNormals();
  g.userData.bend = bendCrown(crown,h/r-.28);
  g.add(new THREE.Mesh(crown, felt));
  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(.62,.678,.235,48), toon(band));
  ribbon.position.y = .175; g.add(ribbon);
  const gold = toon(0xffcf61);
  const moon = new THREE.Shape();
  moon.moveTo(.09,.16);
  moon.bezierCurveTo(-.26,.23,-.25,-.24,.12,-.14);
  moon.bezierCurveTo(-.04,-.11,-.07,.08,.09,.16);
  const pin = new THREE.Mesh(new THREE.ExtrudeGeometry(moon,{depth:.025,bevelThickness:.008,bevelSize:.008,bevelSegments:2}),gold);
  pin.position.set(.07,.225,.675); g.add(pin);
  solid(gold,[.14,.24,.69],[.043,.043,.03],g);
  g.scale.setScalar(r);
  return g;
}
function tricorn(r) {
  const g = new THREE.Group(), black = toon(0x1d1a20);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.72, r * 0.5, 32), black); crown.position.y = r * 0.25; g.add(crown);
  const turn = new THREE.Group(); turn.rotation.y = -Math.PI / 2; g.add(turn);    // a corner pointing forward
  const brim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.82, r * 0.16, 10, 3), black); brim.rotation.x = Math.PI / 2; brim.position.y = r * 0.12; turn.add(brim);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.82, r * 0.05, 8, 3), toon(0xf2c230)); trim.rotation.x = Math.PI / 2; trim.position.y = r * 0.28; turn.add(trim);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 16, 12), toon(0xffffff)); skull.scale.z = 0.5; skull.position.set(0, r * 0.3, r * 0.68); g.add(skull);
  for (const a of [-0.7, 0.7]) { const bone = new THREE.Mesh(new THREE.BoxGeometry(r * 0.38, r * 0.05, r * 0.03), toon(0xffffff)); bone.rotation.z = a; bone.position.set(0, r * 0.14, r * 0.7); g.add(bone); }
  return g;
}
function devilTail(pts, w) {
  const g = new THREE.Group(), red = toon(0xc8202c);
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, w, 10), red));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(w * 3, w * 5, 4), red); tip.scale.z = 0.35;
  const end = curve.getPoint(1), dir = curve.getTangent(1);
  tip.position.copy(end).addScaledVector(dir, w * 2); tip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); g.add(tip);
  return g;
}
function horn(r, h, side) {
  const geo = new THREE.LatheGeometry([[.88,0],[1,.14],[.95,.29],[.72,.53],[.42,.78],[.16,.95],[0,1]]
    .map(([x,y]) => new THREE.Vector2(x*r,y*h)), 24);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i)/h;
    p.setX(i, p.getX(i) + side*r*(1.55*t*t-.5*t));
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, toon(0xcc2138));
}
const bearSheet = bedsheet(true, TOON_BANDS.cel), nomSheet = bedsheet(false, TOON_BANDS.cel);
const adjustable = new Map();
function adjustableHat(costume, hat) {
  adjustable.set(costume, {hat, rest:hat.rotation.z});
}
const classicWraps = [];
const costumeClearance = new Map(Object.entries({ witch:.55, ghost:.36, pirate:.22, santa:.16, devil:.11, traveller:.1 }));
const bandage = toon(0xf0e8d6);
{
  // ---- pirates: a tricorn and an eye patch for Barry; a patch and a gold earring for Nom; a little tricorn for Greg
  // a proper cartoon pirate hat: a big upturned front with gold trim and a skull and crossbones
  function pirateHat(w) {
    const g = new THREE.Group(), black = toon(0x1d1a20), gold = toon(0xf2c230), white = toon(0xffffff);
    const sh = new THREE.Shape();
    sh.moveTo(-w * 0.5, 0); sh.quadraticCurveTo(0, -w * 0.07, w * 0.5, 0);
    sh.quadraticCurveTo(w * 0.6, w * 0.1, w * 0.52, w * 0.2);
    sh.quadraticCurveTo(w * 0.3, w * 0.18, w * 0.17, w * 0.34);
    sh.quadraticCurveTo(0, w * 0.46, -w * 0.17, w * 0.34);
    sh.quadraticCurveTo(-w * 0.3, w * 0.18, -w * 0.52, w * 0.2);
    sh.quadraticCurveTo(-w * 0.6, w * 0.1, -w * 0.5, 0);
    const d = w * 0.22;
    const front = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: w * 0.03, bevelSize: w * 0.025, bevelSegments: 3, curveSegments: 20 }), black);
    front.position.z = -d; g.add(front);
    // the crown behind it
    const crown = new THREE.Mesh(new THREE.SphereGeometry(w * 0.36, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), black);
    crown.scale.set(1, 0.75, 0.8); crown.position.set(0, 0, -d - w * 0.12); g.add(crown);
    const trim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.5, 0.01], [-0.25, -0.03], [0, -0.04], [0.25, -0.03], [0.5, 0.01]].map(([x, y]) => new THREE.Vector3(x * w, y * w + w * 0.06, w * 0.04))), 24, w * 0.022, 8), gold);
    g.add(trim);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(w * 0.075, 20, 14), white); skull.scale.set(1, 0.95, 0.45); skull.position.set(0, w * 0.2, w * 0.035); g.add(skull);
    const jaw = new THREE.Mesh(new RoundedBoxGeometry(w * 0.075, w * 0.05, w * 0.03, 2, w * 0.012), white); jaw.position.set(0, w * 0.135, w * 0.04); g.add(jaw);
    for (const sx of [-1, 1]) { const eye = new THREE.Mesh(new THREE.CircleGeometry(w * 0.022, 12), black); eye.position.set(sx * w * 0.028, w * 0.2, w * 0.072); g.add(eye); }
    for (const a of [-0.6, 0.6]) { const bone = new THREE.Mesh(new RoundedBoxGeometry(w * 0.26, w * 0.035, w * 0.02, 2, w * 0.015), white); bone.rotation.z = a; bone.position.set(0, w * 0.17, w * 0.025); g.add(bone); }
    return g;
  }
  // a thin strap lying on a surface, through the given (x, y) points
  const strapOn = (pts, surf, r, parent) => wear('pirate', new THREE.Mesh(new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, surf(x, y)))), 40, r, 8), toon(0x111114)), parent);
  // Nom's knotted kerchief follows the forehead in front of the ear roots.
  const kerchief = wear('pirate', new THREE.Group(), alienBody);
  const silk = toon(0xc82a45), thread = toon(0xffb853);
  const arc = new THREE.CatmullRomCurve3(Array.from({length:33}, (_,i)=>{
    const a = (i/32-.5)*Math.PI;
    return new THREE.Vector3(.565*Math.sin(a),1.393-.045*Math.sin(a),.23*Math.cos(a));
  }));
  kerchief.add(new THREE.Mesh(new THREE.TubeGeometry(arc,48,.075,16),silk));
  const seam = new THREE.CatmullRomCurve3(arc.points.map(p=>p.clone().add(new THREE.Vector3(0,.036,.062))));
  kerchief.add(new THREE.Mesh(new THREE.TubeGeometry(seam,48,.009,8),thread));
  solid(silk,[-.51,1.42,.145],[.092,.09,.08],kerchief);
  for (const angle of [.34,1.03]) {
    const tie = solid(silk,[-.51-.115*Math.cos(angle),1.42+.115*Math.sin(angle),.12],[.15,.051,.045],kerchief);
    tie.rotation.z = -angle;
    ribbons.push({tie,angle});
  }
  const hoop = wear('pirate', new THREE.Mesh(new THREE.TorusGeometry(.071,.016,10,28),thread),alienBody);
  hoop.position.set(.619,.987,.105);
  const hat = wear('pirate', pirateHat(1.35), bearBody); hat.position.set(0, 2.6, 0.46); hat.rotation.set(-0.12, 0, 0.06);
  const patch = wear('pirate', new THREE.Mesh(new THREE.CircleGeometry(0.115, 32), toon(0x111114)), bearBody);
  patch.position.set(EYE.x, EYE.y, fz(EYE.x, EYE.y) + 0.065); patch.rotation.y = 0.42;
  const bearSurf = (x, y) => Math.max(fz(x, y), 0.05) + 0.03;
  strapOn([[EYE.x - 0.06, EYE.y + 0.09], [0.15, 2.35], [-0.05, 2.55]], bearSurf, 0.016, bearBody);   // up across his forehead, under the hat
  strapOn([[EYE.x + 0.1, EYE.y + 0.02], [0.62, 2.2], [0.8, 2.22], [0.92, 2.25]], bearSurf, 0.016, bearBody);   // and round the side of his head
  const nomEye = alienEyes[0];   // the one away from Barry
  const npatch = new THREE.Mesh(new THREE.CircleGeometry(EYE_R * 1.04, 40), toon(0x111114)); npatch.position.z = 0.075; wear('pirate', npatch, nomEye.white.parent);
  const nomSurf = (x, y) => Math.max(alienFrontZ(x, y), 0.05) + 0.035;
  strapOn([[-0.2, 1.27], [-0.11, 1.35], [-0.07, 1.39]], nomSurf, 0.014, alienBody);     // up between its ears
  strapOn([[-0.47, 1.14], [-0.58, 1.16], [-0.66, 1.18]], nomSurf, 0.014, alienBody);  // and round the side
  const ghat = wear('pirate', tricorn(0.13), croc); ghat.position.set(0.4, 0.55, 0.02); ghat.rotation.set(0, 0, -0.3); ghat.scale.setScalar(1.5);

  // ---- witches: bent felt hats and a broom leaning beside Nom
  const bh = wear('witch', witchHat(0.56, 0.72, 0xe07425), bearBody); bh.position.set(-0.06, 2.76, 0.02); bh.rotation.set(0.1, 0, 0.14);
  const nh = wear('witch', witchHat(0.39, 0.58, 0x87b957), alienBody); nh.position.set(0.02, 1.48, 0.25); nh.rotation.set(-0.05, 0, 0.12);   // on top of its head, between the ears
  for (const hat of [bh,nh]) feltHats.push({hat,base:hat.position.clone(),rotation:hat.rotation.clone()});
  adjustableHat('witch', nh);
  adjustableHat('santa', nomSanta);
  adjustableHat('pirate', kerchief);
  const broom = new THREE.Group(); wear('witch', broom, alien);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.5, 10), toon(0x8a5a33)); stick.position.y = 0.75; broom.add(stick);
  const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.42, 14, 1, true), toon(0xd9a441, { side: THREE.DoubleSide })); bristles.position.y = 0.18; broom.add(bristles);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 8, 20), toon(0x7a3fb0)); tie.rotation.x = Math.PI / 2; tie.position.y = 0.38; broom.add(tie);
  broom.position.set(-0.86, 0, -0.15); broom.rotation.set(0, 0, -0.22);
  const gw = gregWitch.clone(); wear('witch', gw, croc);

  // ---- mummies: bandages wrapped round them both (and Greg)
  const wrapB = (y, tilt, w) => { const rz = fz(0, y) + 0.01; const m = new THREE.Mesh(new THREE.TorusGeometry(1, w, 8, 64), bandage);
    m.rotation.set(Math.PI / 2, tilt, 0); m.scale.set(rz * 1.22, rz, 1); m.position.set(0, y, 0); classicWraps.push(wear('mummy', m, bearBody)); };
  [[0.55, 0.06], [0.95, -0.05], [1.5, 0.07], [1.75, -0.06], [2.38, 0.1]].forEach(([y, tl]) => wrapB(y, tl, 0.05));
  const prof = [[0.3, 0.69], [0.58, 0.7], [1.38, 0.5], [1.48, 0.42]];
  for (const [y, r] of prof) { const rz = alienFrontZ(0, y) + 0.005; const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 8, 64), bandage);
    m.rotation.set(Math.PI / 2, (y * 7 % 2 - 1) * 0.08, 0); m.scale.set(r + 0.01, rz, 1); m.position.y = y; classicWraps.push(wear('mummy', m, alienBody)); }
  const gb = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 40), bandage); gb.rotation.set(0, Math.PI / 2, 0.15); gb.scale.set(0.2, 0.21, 1); gb.position.set(-0.05, 0.03, 0); wear('mummy', gb, croc);

  // The hood, body and skirt share one surface, including the moving hem.
  wear('ghost', bearSheet.mesh, bearBody);
  wear('ghost', nomSheet.mesh, alienBody);

  // ---- time travellers: a very long striped scarf and a fedora for Barry; a fez and a bow tie for Nom (and a tiny fez for Greg)
  const scarfTex = (() => {
    const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d');
    const bands = [['#c8902e', 22], ['#7a2f3a', 14], ['#6b4a2e', 10], ['#2f6f6a', 18], ['#e9dcc0', 8], ['#8a5a9a', 12], ['#c8902e', 10],
                   ['#3f5f8a', 16], ['#7a2f3a', 24], ['#e9dcc0', 10], ['#6b8a3a', 14], ['#b5532c', 18], ['#6b4a2e', 12], ['#2f6f6a', 10],
                   ['#c8902e', 16], ['#8a5a9a', 10], ['#e9dcc0', 14], ['#7a2f3a', 8]];
    let y = 0; while (y < 256) for (const [col, h] of bands) { g.fillStyle = col; g.fillRect(0, y, 8, h); y += h; }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; return t;
  })();
  const scarfMat = toon(0xffffff, { map: scarfTex, side: THREE.DoubleSide });
  // a flat knitted strip following a path (stripes run along it), with a little fringe at the end
  function scarfStrip(pts, width, parent, stripesPerUnit = 1.6) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    const N = 80, pos = [], uv = [], idx = [], L = curve.getLength();
    // Carry the ribbon width through bends without flipping at the floor.
    const side = new THREE.Vector3().crossVectors(curve.getTangentAt(0), new THREE.Vector3(0,0,1));
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u);
      side.addScaledVector(tg,-side.dot(tg)).setLength(width / 2);
      pos.push(p.x - side.x, p.y - side.y, p.z - side.z, p.x + side.x, p.y + side.y, p.z + side.z);
      uv.push(0, u * L * stripesPerUnit, 1, u * L * stripesPerUnit);
      if (i < N) idx.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, scarfMat));
    const end = curve.getPointAt(1), tg = curve.getTangentAt(1);
    side.normalize();
    for (let k = 0; k < 6; k++) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(width * 0.025, width * 0.025, width * 0.35, 5), toon(0xc8902e));
      f.position.copy(end).addScaledVector(side, (k / 5 - 0.5) * width * 0.9).addScaledVector(tg, width * 0.16);
      f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg); grp.add(f);
    }
    longScarves.push(looseScarf(grp));
    return wear('traveller', grp, parent);
  }
  { // Barry's scarf: wrapped round his neck, one end down his front and trailing along the floor, the other over his shoulder
    const rc = document.createElement('canvas'); rc.width = 256; rc.height = 8; const rg = rc.getContext('2d');
    rg.translate(0, 8); rg.rotate(-Math.PI / 2); rg.drawImage(scarfTex.image, 0, 0);   // the same stripes, turned to run round the ring
    const st = new THREE.CanvasTexture(rc); st.colorSpace = THREE.SRGBColorSpace; st.wrapS = THREE.RepeatWrapping; st.repeat.set(2.5, 1); st.magFilter = THREE.NearestFilter;
    const ring = neckBand(false,.123,toon(0xffffff, { map: st })); ring.position.y = 1.66;
    wear('traveller', ring, bearBody);
    // Pass outside the mug on the floor, with the second end behind the arm.
    scarfStrip([[-.2,1.68,1.03],[-.23,1.32,1.045],[-.33,.95,1.04],[-.5,.62,1.2],[-.61,.32,1.48],[-.62,.03,1.8],[-.32,.02,2.08],[.17,.02,2.15]], .28, bearBody);
    scarfStrip([[.88,1.73,-.61],[1.12,1.54,-.43],[1.24,1.25,-.27],[1.32,.8,-.16],[1.36,.35,-.12],[1.38,.03,.08]], .28, bearBody);
  }
  { // Barry's fedora: a pinched crown with a dark band and a wide brim
    const felt = toon(0x6e5440), g = new THREE.Group();
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.64, 0.035, 40), felt); g.add(brim);
    const crownGeo = new THREE.CylinderGeometry(0.33, 0.38, 0.36, 40, 6);
    { const p = crownGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i);
        if (y > 0.17) p.setY(i, y - 0.09 * Math.exp(-(x * x) / 0.02) - 0.03);                 // the crease along the top
        const pinch = 1 - 0.12 * Math.max(0, (y + 0.18) / 0.36) * Math.max(0, z / 0.38);      // pinched at the front
        p.setX(i, x * pinch); }
      crownGeo.computeVertexNormals(); }
    const crown = new THREE.Mesh(crownGeo, felt); crown.position.y = 0.19; g.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.39, 0.08, 40), toon(0x2b2220)); band.position.y = 0.06; g.add(band);
    g.position.set(-0.04, 2.74, 0.02); g.rotation.set(0.1, 0, 0.1);
    wear('traveller', g, bearBody);
  }
  function fez(r) {
    const g = new THREE.Group(), red = toon(0xb3202e);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, r * 1.3, 32), red); body.position.y = r * 0.65; g.add(body);
    const piping = new THREE.Mesh(new THREE.TorusGeometry(r*.985,r*.048,8,36),toon(0xffc356));
    piping.rotation.x = Math.PI/2; piping.position.y = r*.135; g.add(piping);
    const pivot = new THREE.Group();
    pivot.position.set(r*.49, r*1.29, r*.73);
    g.add(pivot); tassels.push(pivot);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(r*.044, r*.044, r*.93, 8), toon(0x251827));
    cord.position.y = -r*.465; pivot.add(cord);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(r * 0.12, r * 0.45, 10), toon(0x15121a));
    tassel.position.y = -r*1.025; pivot.add(tassel);
    return g;
  }
  const nfez = wear('traveller', fez(0.2), alienBody); nfez.position.set(0.02, 1.47, 0.22); nfez.rotation.set(-0.05, 0, -0.12); nfez.scale.setScalar(1.15);
  adjustableHat('traveller', nfez);
  const gfez = wear('traveller', fez(0.07), croc); gfez.position.set(0.42, 0.56, 0.02); gfez.rotation.z = -0.35; gfez.scale.setScalar(1.6);
  { // Nom's bow tie, under its mouth
    const g = new THREE.Group(), red = toon(0x9b1d2c);
    for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.15, 4), red);
      w.rotation.z = sx * Math.PI / 2; w.rotation.x = Math.PI / 4; w.scale.set(1, 1, 0.45); w.position.x = sx * 0.075; g.add(w); }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), red); knot.scale.z = 0.6; g.add(knot);
    g.position.set(0, 0.73, alienFrontZ(0, 0.73) + 0.05); g.scale.setScalar(1.45); wear('traveller', g, alienBody);
  }
  // ---- Captain's Day: starship uniforms (painted onto their bodies by the shader below), rank pips, a badge, and stars behind them
  const goldPip = gloss(0xe0b84a, 0.25);
  const badge = (scale) => { const g = new THREE.Group();          // a simple white triangle with gold trim and a dark star, straight sides
    const sh = new THREE.Shape(); sh.moveTo(0, 0.075); sh.lineTo(0.058, -0.05); sh.lineTo(-0.058, -0.05); sh.lineTo(0, 0.075);
    const tri = (k, mat, z) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 }), mat);
      m.scale.set(k, k, 1); m.position.set(0, 0.006 * (1 - k), z); g.add(m); };
    tri(1.22, goldPip, -0.004);                       // gold trim round the edge
    tri(1.0, gloss(0xf4f2ee, 0.2), 0.004);            // white face
    const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, rr = i % 2 ? 0.0095 : 0.024; (i ? st.lineTo : st.moveTo).call(st, Math.cos(a) * rr, Math.sin(a) * rr); }
    const star = new THREE.Mesh(new THREE.ShapeGeometry(st), toon(0x2a2026)); star.position.set(0, -0.006, 0.026); g.add(star);   // a little dark star
    g.scale.setScalar(scale); return g; };
  { const b = wear('captain', badge(1.3), bearBody); b.position.set(0.42, 1.36, fz(0.42, 1.36) + 0.02); b.rotation.y = 0.35;
    for (let k = 0; k < 4; k++) { const pip = wear('captain', new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), goldPip), bearBody);   // four pips on his right collar
      const x = -0.34 - k * 0.075, y = 1.66 - k * 0.012; pip.scale.z = 0.6; pip.position.set(x, y, fz(-x, y) + 0.02); }
    const n = wear('captain', badge(0.75), alienBody); n.position.set(0.27, 0.64, alienFrontZ(0.27, 0.64) + 0.02); n.rotation.y = 0.3;
    for (let k = 0; k < 2; k++) { const pip = wear('captain', new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), goldPip), alienBody);
      const x = -0.2 - k * 0.055; pip.scale.z = 0.6; pip.position.set(x, 0.76, alienFrontZ(-x, 0.76) + 0.015); } }
  { const N = 140, pos = new Float32Array(N * 3), seed = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < N; i++) pos.set([-4 + 8 * seed(i), 0.4 + 3.4 * seed(i + 300), -2.4 - 1.2 * seed(i + 600)], i * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xcfe0ff, size: 0.07, map: puffTexEarly(), transparent: true, depthWrite: false, opacity: 0.9 }));
    stars.userData.base = pos.slice(); wear('captain', stars, scene); window.__stars = stars; }
  // ---- devils: little red horns and pointy tails
  for (const sx of [-1, 1]) {
    const h = wear('devil', horn(.109, .33, sx), bearBody); h.position.set(sx * 0.32, 2.62, 0.29); h.rotation.set(0.15, 0, -sx * 0.35);
    const nh2 = wear('devil', horn(.069, .22, sx), alienBody); nh2.position.set(sx * .125, 1.39, .19); nh2.rotation.set(0.4, 0, -sx * 0.3);
  }
  wear('devil', devilTail([[0.7, 0.3, -0.5], [1.25, 0.25, -0.3], [1.55, 0.55, -0.1], [1.5, 0.95, 0.05]], 0.04), bearBody);
  wear('devil', devilTail([[-0.45, 0.25, -0.25], [-0.85, 0.2, -0.15], [-1.0, 0.5, -0.05], [-0.92, 0.8, 0.0]], 0.03), alienBody);
}
// Captain's Day uniforms: a black band across the shoulders and colour below, painted onto the body by height.
const UNIFORM = { wrap: { value: 0 }, on: { value: 0 }, tug: { value: 0 }, nomOn: { value: 0 }, santa: { value: 0 }, stand: { value: 0 }, bearStand: { value: 0 } };   // (Nom's suit is on for the captain or Santa; stand: Nom up on his feet)
let uniformPatched = false;
// Each arm pose is its own body mesh, so painting by height would put the shoulder band and chest on arms that
// pass through them. Instead the arms (found from the sculpt's own arm shapes) get plain sleeves, with the paws
// (placed by where they sit at rest) left bare. xyz: the resting position; w: 0 on the arm, 1 elsewhere.
function sleeveCoords(mesh) {
  if (mesh.geometry.attributes.uniRest) return;
  const pp = mesh.geometry.attributes.position, n = pp.count, out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i);
    const arm = 1 - smooth01((mesh.userData.armDist(x, y, z) - 0.02) / 0.04);   // soft across the crease where the arm meets the body
    out.set(arm > 0 ? [...mesh.userData.toRest(x, y, z), 1 - arm] : [x, y, z, 1], i * 4);
  }
  mesh.geometry.setAttribute('uniRest', new THREE.BufferAttribute(out, 4));
}
const uniformQueue = [];   // pose meshes still to be given their resting coordinates, one a frame (drinking poses first)
function patchUniforms() {
  for (const [root, first] of [[bearBody, bearPoses.meshes], [alienBody, alienPoses.meshes]])
    for (const o of new Set([...first, ...root.children])) if (o.isMesh && o.userData.armDist) uniformQueue.push(() => sleeveCoords(o));
  const kit = [[bearBody, new THREE.Vector4(1.52, 1.76, 0.42, 0), new THREE.Color(0x80141b), new THREE.Vector4(0.56, 0.99, 1.08, 0.3)],     // Barry: command red
               [alienBody, new THREE.Vector4(0.73, 0.8, 0.3, 1), new THREE.Color(0x1f6f9e), new THREE.Vector4(0.33, 0.46, 0.43, 0.17)]];  // Nom: science blue
  for (const [root, cut, col, paw] of kit) {
    const walk = (o) => { if (o === bearMug || o === alienMug || o === croc) return;
      if (o.isMesh) for (const m of [].concat(o.material)) if (m.userData.plush && !m.userData.uniformed) {
        m.userData.uniformed = true;
        const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
        m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r);
          Object.assign(sh.uniforms, { uWrap: UNIFORM.wrap, uUni: root === bearBody ? UNIFORM.on : UNIFORM.nomOn, uTug: UNIFORM.tug, uCut: { value: cut }, uCol: { value: col }, uPaw: { value: paw },
                                       uSanta: root === bearBody ? { value: 0 } : UNIFORM.santa, uStand: root === bearBody ? UNIFORM.bearStand : UNIFORM.stand, uStandHem: { value: root === bearBody ? BEAR_STAND_HEM : STAND_HEM }, uSantaRed: { value: SANTA_RED } });
          sh.vertexShader = 'attribute vec4 uniRest; varying vec3 vUni, vRest, vPosed; varying float vArm, vLeg;\n' + sh.vertexShader
            .replace('#include <skinning_vertex>', '#include <skinning_vertex>\nvPosed = transformed;')   // (Nom standing: his shape once the legs have swung down)
            .replace('#include <begin_vertex>',
            '#include <begin_vertex>\nvUni = position; vRest = uniRest.xyz; vArm = 1.0 - uniRest.w;\n' +   // (w is 1 where there's no uniRest)
            '#ifdef RIG_LEG\nvLeg = RIG_LEG;\n#elif defined(USE_SKINNING)\nvLeg = skinIndex.y > 0.5 ? skinWeight.y : 0.0;\n#else\nvLeg = 0.0;\n#endif');   // (Nom's leg bones: how much this is leg)
          sh.fragmentShader = 'uniform float uWrap, uUni, uTug, uSanta, uStand, uStandHem; uniform vec4 uCut; uniform vec3 uCol; uniform vec4 uPaw; uniform vec3 uSantaRed; varying vec3 vUni, vRest, vPosed; varying float vArm, vLeg;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
            { float y = vPosed.y + uTug;                                                 // a tug pulls the whole top down a touch (and the hem stays level when Nom stands)
              float collar = uCut.y - 0.06 * smoothstep(0.0, 0.5, vUni.z) * (1.0 - abs(vUni.x));   // dips a little at the front
              bool feet = uCut.w < 0.5
                ? (length((vec3(abs(vUni.x), vUni.y, vUni.z) - vec3(0.58, 0.36, 0.62)) / vec3(0.54, 0.46, 0.66)) < 1.05    // his legs and feet stay furry
                   || (abs(vUni.x) > 0.2 && abs(vUni.x) < 0.62 && vUni.y > 0.7 && vUni.y < 1.25 && vUni.z > 0.98))                                    // and so do his paws
                : (vUni.y < 0.45 && vUni.z > 0.28);
              bool arm = vArm > 0.5;                                                        // the arms: all sleeve, down to the paw
              float toPaw = length(vec3(abs(vRest.x), vRest.y, vRest.z) - uPaw.xyz) - uPaw.w;
              #ifdef RIG_LEG
                // A plane through each wrist gives the sleeves an even cuff during a wave.
                if (arm) {
                  vec3 wrist = vec3(abs(vRest.x),vRest.y,vRest.z) - uPaw.xyz;
                  toPaw = dot(wrist, normalize(vec3(.78,.28,-.58))) - .48*uPaw.w;
                } else feet = RIG_LEG > 0.5;
                // Wrap the skinned surface in bind space so every fold moves with its limb.
                if (uWrap > .5 && RIG_EAR < .5) {
                  bool big = uCut.w < .5;
                  float unit = big ? .195 : .116;
                  float slant = vUni.x * (big ? .13 : -.115);
                  float row = (vUni.y + slant)/unit;
                  float fold = (vUni.y - slant*1.35)/unit;
                  bool face = !arm && vUni.y + slant*.48 > (big ? 1.765 : .735) && vUni.y - slant*.6 < (big ? 2.36 : 1.34);
                  bool ears = vUni.y + slant*.66 > (big ? 2.69 : 1.56);
                  if (!face && !ears && !feet && (!arm || toPaw > 0.)) {
                    float strip = arm ? toPaw/unit : (mod(floor(fold),4.) == 1. ? fold : row);
                    float edge = fract(strip);
                    float shade = .59 + .35*smoothstep(.0,.17,edge) + .09*smoothstep(.8,.98,edge);
                    diffuseColor.rgb = vec3(.97,.875,.693)*shade*(.95+.05*sin(floor(strip)*4.1));
                  }
                }
              #endif
              if (uSanta > 0.5) collar += 0.07;                                             // (Santa's suit comes up a little higher)
              float hem = uSanta > 0.5 ? 0.45 : uCut.z;                                     // (and stops above his feet)
              // Every costume painted on: when Nom (or Barry) is up on his feet it ends in one level waistline on his standing
              // shape, with his legs plush below it; sitting (and getting up), his legs and feet stay plush by their bones.
              if (arm) feet = toPaw < 0.0;
              else if (uStand > 0.5) feet = false;
              else if (vLeg > 0.5) feet = true;
              float up = smoothstep(0.2, 0.8, uStand);
              if (!arm) hem = mix(hem, uStandHem, up);                                      // (standing: down to the hips, lowered on the way up)
              float belt = mix(0.6, ${STAND_BELT.toFixed(3)}, up);                         // (Santa's belt comes down with it)
              if (uUni > 0.5 && (y < collar || arm) && (y > hem || arm) && !feet) {
                float gl = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
                vec3 c = y > uCut.x && !arm ? vec3(0.035, 0.032, 0.045) : uCol;   // a black band across the shoulders, colour below
                float scale = uCut.w < .5 ? 1. : .58;
                float piping = arm ? toPaw : abs(y-uCut.x);
                if (arm && piping < .09*scale) c = vec3(.035,.032,.045);
                if (abs(piping - (arm ? .06*scale : 0.)) < .015*scale) c = vec3(.94,.61,.16);
                if (uSanta > 0.5) {   // Santa: a red suit with fluffy white trim at the collar, hem and cuffs, and a black belt
                  bool trim = arm ? toPaw < 0.045 : (y < hem + 0.07 || y > collar - 0.08);
                  c = trim ? vec3(0.98, 0.96, 0.93) : (!arm && abs(y - belt) < 0.035 ? vec3(0.012, 0.01, 0.012) : uSantaRed); }
                diffuseColor.rgb = c * (0.85 + 0.2 * gl); } }`);
        };
        m.customProgramCacheKey = () => (prevKey ? prevKey.call(m) : '') + '-uniform' + (root === bearBody ? 'B' : 'N');
        m.needsUpdate = true;
      }
      o.children.forEach(walk); };
    walk(root);
  }
}
const TUG_TIMES = sipSchedule(17011, 40, 90, 200);   // Barry straightens his tunic now and then
const tree = new THREE.Group(); scene.add(tree); tree.position.set(1.4, 0, 1.45);
const treeLights = [];
{
  const green = new THREE.MeshToonMaterial({ color: 0x2f7d46, gradientMap: TOON_BANDS.cel });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 10), new THREE.MeshToonMaterial({ color: 0x7a4a2e, gradientMap: TOON_BANDS.cel })); trunk.position.y = 0.07; tree.add(trunk);
  for (const [y, r, h] of [[0.32, 0.32, 0.42], [0.56, 0.25, 0.36], [0.78, 0.17, 0.3]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 24), green); c.position.y = y; tree.add(c); }
  const cols = [0xff4d4d, 0xffd34d, 0x5cc6c9, 0xff8fd0, 0x9cff7a];
  for (let i = 0; i < 18; i++) {
    const u = i / 18, y = 0.18 + u * 0.72, rad = 0.3 * (1 - u * 0.8) + 0.01, a = i * 2.3;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), new THREE.MeshBasicMaterial({ color: cols[i % cols.length] }));
    b.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); b.userData.col = new THREE.Color(cols[i % cols.length]); tree.add(b); treeLights.push(b);
  }
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, rr = i % 2 ? 0.045 : 0.1; (i ? sh.lineTo : sh.moveTo).call(sh, Math.cos(a) * rr, Math.sin(a) * rr); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: 0xffd34d }));
  star.position.set(0, 0.98, 0); tree.add(star);
}
tree.visible = false;
function present(color, ribbon, size, x, z) {
  const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z);
  const box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.8, size), new THREE.MeshToonMaterial({ color, gradientMap: TOON_BANDS.cel })); box.position.y = size * 0.4; g.add(box);
  const rib = new THREE.MeshToonMaterial({ color: ribbon, gradientMap: TOON_BANDS.cel });
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.02, size * 0.82, size * 0.16), rib); r1.position.y = size * 0.4; g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.16, size * 0.82, size * 1.02), rib); r2.position.y = size * 0.4; g.add(r2);
  const lid = new THREE.Group(); lid.position.y = size * 0.8; g.add(lid);
  const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(size * 0.12, size * 0.04, 40, 6, 2, 3), rib); bow.position.y = size * 0.08; lid.add(bow);
  g.userData.lid = lid; g.userData.lidY = size * 0.8; g.visible = false; return g;
}
const gifts = [present(0x3f74b8, 0xffffff, 0.4, 0.9, 1.45), present(0xd8343a, 0xffd34d, 0.34, -1.02, 1.5)];   // Barry's at his feet, Nom's between them
// (little star sparks with a soft dark edge, tinted per burst: additive glows vanish on the cream background)
const fireworkTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32);
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 11 : 27; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
  g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(70, 55, 45, 0.6)'; g.stroke();
  return new THREE.CanvasTexture(c);
})();
const fireworks = Array.from({ length: 96 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireworkTex, transparent: true, depthWrite: false, toneMapped: false })); sp.visible = false; scene.add(sp); return sp; });

const bats = [0, 1].map(() => {
  const b = new THREE.Group();
  b.add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), batMat));
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(s * 0.16, 0.06); sh.lineTo(s * 0.13, -0.01); sh.lineTo(s * 0.1, 0.02); sh.lineTo(s * 0.06, -0.03); sh.lineTo(0, 0);
    const w = new THREE.Mesh(new THREE.ShapeGeometry(sh), batMat); b.add(w); b.userData[s] = w;
  }
  b.visible = false; scene.add(b); return b;
});

// =====================================================================
// Story time: a picture book Barry holds open towards Nom, and little pictures in a speech bubble
// =====================================================================
/** Little drawings for the book's pages and the speech bubble. */
const DOODLES = [
  (g, s) => {   // the moon and stars
    g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(0, 0, s * 0.42, 0, Math.PI * 2); g.fill();
    g.fillStyle = g.__bg; g.beginPath(); g.arc(s * 0.2, -s * 0.12, s * 0.36, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffd34d';
    for (const [x, y, r] of [[0.42, -0.35, 0.09], [0.5, 0.28, 0.06], [-0.05, 0.5, 0.05]]) star(g, x * s, y * s, r * s);
  },
  (g, s) => {   // Greg
    g.fillStyle = '#5b8a3c'; g.beginPath(); g.ellipse(-s * 0.08, s * 0.12, s * 0.42, s * 0.2, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(s * 0.32, -s * 0.02, s * 0.24, s * 0.2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#eedfb8'; g.beginPath(); g.ellipse(s * 0.4, s * 0.1, s * 0.2, s * 0.06, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e3a33d'; g.lineWidth = s * 0.07; g.lineCap = 'round';
    g.beginPath(); g.moveTo(s * 0.26, -s * 0.18); g.quadraticCurveTo(s * 0.28, -s * 0.42, s * 0.14, -s * 0.48); g.stroke();
    g.beginPath(); g.moveTo(s * 0.18, -s * 0.16); g.quadraticCurveTo(s * 0.02, -s * 0.3, -s * 0.12, -s * 0.26); g.stroke();
    g.fillStyle = '#111'; g.beginPath(); g.arc(s * 0.38, -s * 0.1, s * 0.05, 0, Math.PI * 2); g.fill();
  },
  (g, s) => {   // a little house with a lit window
    g.fillStyle = '#c98b5a'; g.fillRect(-s * 0.32, -s * 0.05, s * 0.64, s * 0.45);
    g.fillStyle = '#e0605a'; g.beginPath(); g.moveTo(-s * 0.42, -s * 0.03); g.lineTo(0, -s * 0.42); g.lineTo(s * 0.42, -s * 0.03); g.fill();
    g.fillStyle = '#ffd34d'; g.fillRect(-s * 0.2, s * 0.06, s * 0.16, s * 0.14);
    g.fillStyle = '#7a4a2e'; g.fillRect(s * 0.06, s * 0.12, s * 0.14, s * 0.28);
  },
  (g, s) => {   // a heart
    g.fillStyle = '#ff6b9a'; g.beginPath(); g.moveTo(0, s * 0.38);
    g.bezierCurveTo(-s * 0.55, 0, -s * 0.35, -s * 0.48, 0, -s * 0.18);
    g.bezierCurveTo(s * 0.35, -s * 0.48, s * 0.55, 0, 0, s * 0.38); g.fill();
  },
];
function star(g, x, y, r) {
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
}
function pageTexture(i) {
  const c = document.createElement('canvas'); c.width = 192; c.height = 256;
  const g = c.getContext('2d'); g.__bg = '#fbf6ea'; g.fillStyle = g.__bg; g.fillRect(0, 0, 192, 256);
  g.save(); g.translate(96, 100); DOODLES[i % DOODLES.length](g, 130); g.restore();
  g.strokeStyle = '#c9bfae'; g.lineWidth = 6; g.lineCap = 'round';      // lines of writing
  for (const [y, w] of [[190, 120], [212, 140], [234, 90]]) { g.beginPath(); g.moveTo(96 - w / 2, y); g.lineTo(96 + w / 2, y); g.stroke(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const PAGES = DOODLES.map((_, i) => pageTexture(i)).concat(DOODLES.map((_, i) => pageTexture(i + 2)));
function bubbleTexture(i) {
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const g = c.getContext('2d'); g.__bg = '#ffffff';
  g.fillStyle = '#ffffff'; g.strokeStyle = '#d8cdbd'; g.lineWidth = 5;
  g.beginPath(); g.ellipse(80, 72, 70, 60, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(98, 126); g.lineTo(122, 154); g.lineTo(76, 130); g.fill();   // little tail, pointing down to Barry
  g.save(); g.translate(80, 74); DOODLES[i % DOODLES.length](g, 82); g.restore();
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const BUBBLES = DOODLES.map((_, i) => bubbleTexture(i));

// Speech bubbles for their little chats: one spot above Nom, the tail pointing at whoever is talking
const chatTex = new Map();
function chatTexture(who, text, right = who === 'B') {
  const key = who + (right ? '>' : '<') + text;
  if (chatTex.has(key)) return chatTex.get(key);
  const c = document.createElement('canvas'); c.width = 640; c.height = 300;
  const g = c.getContext('2d');
  g.font = '600 46px ui-rounded, "SF Pro Rounded", "Avenir Next", system-ui, sans-serif';
  // wrap to at most two lines
  const words = text.split(' '), lines = [''];
  for (const w of words) { const tryL = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w; if (g.measureText(tryL).width > 540 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryL; }
  const w = Math.min(600, Math.max(...lines.map(l => g.measureText(l).width)) + 70), h = 60 + lines.length * 56;
  const x0 = (640 - w) / 2, y0 = 10;
  g.fillStyle = '#ffffff'; g.strokeStyle = who === 'B' ? '#c79a6e' : who === 'P' ? '#d9a3ab' : who === 'O' ? '#4f6fb0' : '#f08cb8'; g.lineWidth = 6;
  g.beginPath(); g.roundRect(x0, y0, w, h, 40); g.fill(); g.stroke();
  // tail: down-left towards Nom, down-right towards Barry (and Puedco, and Oompha in the living room: the bubble sits up to their left)
  const tx = right ? x0 + w - 70 : x0 + 90, dir = right ? 1 : -1;
  g.beginPath(); g.moveTo(tx - 24, y0 + h - 3); g.lineTo(tx + dir * 48, y0 + h + 52); g.lineTo(tx + 24, y0 + h - 3); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(tx - 24, y0 + h); g.lineTo(tx + dir * 48, y0 + h + 52); g.lineTo(tx + 24, y0 + h); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(tx - 21, y0 + h - 8, 42, 10);
  g.fillStyle = who === 'B' ? '#5a3b22' : who === 'P' ? '#3a2a2c' : who === 'O' ? '#2d3f66' : '#7a2453'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, 320, y0 + 36 + 28 + i * 56 - (lines.length === 1 ? 6 : 0)));
  const tx2 = new THREE.CanvasTexture(c); tx2.colorSpace = THREE.SRGBColorSpace; tx2.anisotropy = 4;
  tx2.userData.tip = [(tx + dir * 48 - 320) / 640, (150 - (y0 + h + 52)) / 300];   // (where the tail's point is, as a fraction of the bubble from its middle)
  chatTex.set(key, tx2); return tx2;
}
const chatBubble = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
chatBubble.visible = false; chatBubble.renderOrder = 10; scene.add(chatBubble);
const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: BUBBLES[0], transparent: true, depthWrite: false }));
bubble.visible = false; scene.add(bubble);

// Pancake Day: Barry's frying pan (held out in both paws), the pancake in it, and the plate they land on
const pan = new THREE.Group(); bearArms.add(pan); pan.visible = false;
{
  const iron = new THREE.MeshToonMaterial({ color: 0x2c2c30, gradientMap: TOON_BANDS.cel }), wood = new THREE.MeshToonMaterial({ color: 0x8a5a34, gradientMap: TOON_BANDS.cel });
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.06, 36, 1, true), iron); dish.material.side = THREE.DoubleSide; pan.add(dish);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.21, 36), iron); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.03; pan.add(floor);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.36, 12), wood); handle.rotation.z = Math.PI / 2; handle.position.set(0.42, 0.01, 0); pan.add(handle);
}
const pancakeMat = new THREE.MeshToonMaterial({ color: 0xf0c27a, gradientMap: TOON_BANDS.cel });
const pancakeGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.035, 32);
const pancake = new THREE.Mesh(pancakeGeo, pancakeMat); pan.add(pancake); pancake.position.y = -0.005;
const panPlate = new THREE.Group(); scene.add(panPlate); panPlate.position.set(0.95, 0, 1.55); panPlate.visible = false;
panPlate.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.02, 36), gloss(0xfbf8f2, 0.2)));
const panStack = Array.from({ length: 6 }, (_, i) => { const c = new THREE.Mesh(pancakeGeo, pancakeMat); c.position.y = 0.03 + i * 0.036; c.rotation.y = i; panPlate.add(c); return c; });
const butter = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.06), new THREE.MeshToonMaterial({ color: 0xfff0a0, gradientMap: TOON_BANDS.cel })); panPlate.add(butter);
// Lunar New Year: a little lion-dance head for Nom (red, gold trim, big eyes, a mouth that flaps)
const lionHead = new THREE.Group(); lionHead.visible = false;
{
  const red = new THREE.MeshToonMaterial({ color: 0xe0302a, gradientMap: TOON_BANDS.cel }), gold = new THREE.MeshToonMaterial({ color: 0xf2c94c, gradientMap: TOON_BANDS.cel }), white = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_BANDS.cel });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 20), red); head.scale.set(1.1, 0.8, 0.95); lionHead.add(head);
  const brow = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 8, 32, Math.PI), gold); brow.position.set(0, 0.06, 0.12); brow.rotation.x = -0.4; lionHead.add(brow);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), white); eye.position.set(sx * 0.13, 0.08, 0.27); lionHead.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), new THREE.MeshBasicMaterial({ color: 0x111111 })); pupil.position.set(sx * 0.13, 0.08, 0.35); lionHead.add(pupil);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 12), gold); ear.position.set(sx * 0.24, 0.27, 0.02); ear.rotation.z = -sx * 0.4; lionHead.add(ear);
  }
  const horn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), gold); horn.position.set(0, 0.3, 0.12); lionHead.add(horn);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), gold); jaw.position.set(0, -0.08, 0.14); lionHead.add(jaw); lionHead.userData.jaw = jaw;
  const fringe = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.05, 8, 32), white); fringe.rotation.x = Math.PI / 2 - 0.2; fringe.position.y = -0.14; fringe.scale.set(1.1, 0.95, 1); lionHead.add(fringe);
}
alienBody.add(lionHead); lionHead.position.set(0, 1.12, 0.3);

const book = new THREE.Group();
bearArms.add(book);
book.position.set(...BA([0, 1.13, 1.42]));
book.rotation.y = -0.3;                           // turned a little towards Nom
const toonMat = (color, map = null) => new THREE.MeshToonMaterial({ color, map, gradientMap: TOON_BANDS.cel, side: THREE.DoubleSide });
const BOOK_W = 0.5, BOOK_H = 0.64;
function bookHalf(side) {
  const g = new THREE.Group();
  const cover = new THREE.Mesh(new RoundedBoxGeometry(BOOK_W + 0.03, BOOK_H + 0.05, 0.03, 2, 0.012), toonMat(0x3f74b8));
  cover.position.set(side * (BOOK_W / 2 + 0.01), 0, -0.02); g.add(cover);
  const block = new THREE.Mesh(new THREE.BoxGeometry(BOOK_W, BOOK_H, 0.03), toonMat(0xf3ecdc));
  block.position.set(side * BOOK_W / 2, 0, 0.0); g.add(block);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(BOOK_W * 0.96, BOOK_H * 0.96), toonMat(0xffffff, PAGES[0]));
  face.position.set(side * BOOK_W / 2, 0, 0.016); g.add(face);
  g.userData.face = face; book.add(g); return g;
}
const bookL = bookHalf(-1), bookR = bookHalf(1);
const flip = new THREE.Group(); book.add(flip);      // the page being turned, hinged at the spine
const flipFront = new THREE.Mesh(new THREE.PlaneGeometry(BOOK_W * 0.96, BOOK_H * 0.96), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_BANDS.cel, side: THREE.FrontSide }));
const flipBack = new THREE.Mesh(new THREE.PlaneGeometry(BOOK_W * 0.96, BOOK_H * 0.96), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_BANDS.cel, side: THREE.BackSide }));
for (const m of [flipFront, flipBack]) { m.position.x = BOOK_W / 2; flip.add(m); }
flip.position.z = 0.022;
book.visible = false;
const CROC_HUG = { p: [0.04, 0.46, 0.68], r: [0, -0.4, 0.08] };
const CROC_SCALE = 0.76;       // across Nom's tummy, resting on its paws
const CROC_FLOOR = { p: [-.31,.19,-.83], r: [0,-1.55,0] };
const CROC_FETCH = 3.4;        // seconds to fetch Greg (or put him back)

// Greg waits behind Nom. Turn in the seat, gather him with both paws,
// lift him clear of the mug, then settle him in Nom’s lap. Reversible.
function gregFetch(c) {
  const phase = (a,b) => smooth01((c-a)/(b-a));
  const gather = pulse(c,.18,.36,.43,.63);
  const carry = pulse(c,.42,.61,.79,.97);
  return {
    stand:0,
    turn:-1.10*pulse(c,.055,.35,.49,.88),
    right:pulse(c,.095,.31,.51,.83),
    left:pulse(c,.15,.35,.56,.91),
    glance:pulse(c,0,.095,.43,.78),
    grab:gather, held:phase(.30,.58), carry,
    lean:.054*pulse(c,.03,.19,.28,.45)-.068*pulse(c,.54,.68,.72,.89),
    plop:.65*gather+.42*pulse(c,.81,.92,.94,1),
  };
}

// a little "clink!" sparkle for toasts
const sparkTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); g.translate(64, 64);
  const star = (r1, r2, n) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r2 : r1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); };
  star(58, 16, 4); g.fillStyle = '#ffe36b'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#f2a81d'; g.stroke();
  return new THREE.CanvasTexture(c);
})();
const sparks = [0, 1, 2].map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false })); sp.visible = false; scene.add(sp); return sp; });

// Transporter sparkles for the 'beam' surprise: gold and ice-blue twinkles with a dark rim, so they show on the cream
const beamSparkTex = ['#ffd75e', '#9fdcff'].map(fill => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.translate(32, 32);
  g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 7 : 28; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
  g.fillStyle = fill; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(90, 70, 40, 0.75)'; g.stroke();
  g.beginPath(); g.arc(0, 0, 6, 0, 2 * Math.PI); g.fillStyle = '#ffffff'; g.fill();
  return new THREE.CanvasTexture(c);
});
const _beamGlow = new THREE.Color(0.35, 0.6, 0.8);
const beamSparks = Array.from({ length: 22 }, (_, i) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: beamSparkTex[i % 2], transparent: true, depthWrite: false }));
  sp.visible = false; sp.renderOrder = 2; sp.userData = { seed: i * 137.508 }; scene.add(sp); return sp;
});

// =====================================================================
// Steam from the bear's mug
// =====================================================================
const puffTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,0.9)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();
const steam = Array.from({ length: 4 }, () => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false }));
  scene.add(s); return s;
});
const tmp = new THREE.Vector3();
function updateSteam(t, strength) {
  bearMug.userData.top.getWorldPosition(tmp);
  steam.forEach((p, i) => {
    const life = (t * 0.45 + i / steam.length) % 1;
    p.position.set(tmp.x + Math.sin(t * 2 + i * 1.7) * 0.05, tmp.y + 0.04 + life * 0.36, tmp.z + 0.05);
    const sc = 0.11 + life * 0.13; p.scale.set(sc, sc, sc);
    p.material.opacity = Math.sin(life * Math.PI) * 0.35 * strength;
  });
}

// =====================================================================
// Animation
// =====================================================================
/** 0 = resting, 1 = drinking. One sip every `period` seconds, about 3 s long. */
function sip(t, period, offset) {
  if (params.has('rest')) return 0;
  const p = (t + offset) % period, start = period - 3.2;
  if (p < start) return 0;
  const s = p - start;
  if (s < 0.8) return smooth(s / 0.8);
  if (s < 2.4) return 1;
  return 1 - smooth((s - 2.4) / 0.8);
}
// Sips now happen at relaxed, random moments (roughly once a minute each) rather than on a fast fixed beat.
function sipSchedule(seed, first, minGap, maxGap) {
  let r = seed; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const starts = []; let t = first;
  for (let i = 0; i < 4000; i++) { starts.push(t); t += 3.2 + minGap + rand() * (maxGap - minGap); }
  return { starts, span: t };
}
function sipAt(t, sched) {
  if (params.has('rest')) return 0;
  t = t % sched.span;
  const a = sched.starts; let lo = 0, hi = a.length - 1;
  if (t < a[0]) return 0;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (a[m] <= t) lo = m; else hi = m - 1; }
  const s = t - a[lo];
  if (s < 0.8) return smooth(s / 0.8);
  if (s < 2.4) return 1;
  if (s < 3.2) return 1 - smooth((s - 2.4) / 0.8);
  return 0;
}
const BEAR_SIPS = sipSchedule(12345, 8, 45, 100);    // bear: first sip after ~8 s, then every 45-100 s
const ALIEN_SIPS = sipSchedule(67890, 22, 35, 80);   // alien: first sip after ~22 s, then every 35-80 s
// The alien's moods: every so often it shows one for a few seconds, in between sips.
const MOODS = ['curious', 'giggle', 'sleepy', 'curious', 'giggle'];
const MOOD_TIMES = sipSchedule(24680, 14, 12, 28);
function lastStart(t, sched) {
  t = t % sched.span; const a = sched.starts;
  if (t < a[0]) return { i: -1, since: Infinity };
  let lo = 0, hi = a.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (a[m] <= t) lo = m; else hi = m - 1; }
  return { i: lo, since: t - a[lo] };
}
// Nom's eyes follow the mouse: the app sends the pointer position (in window points, from bottom-left).
let mouse = null, mouseMovedAt = -1e9;
window.setMouse = (x, y) => { mouse = { x, y: window.innerHeight - y }; mouseMovedAt = performance.now(); };
if (params.has('mouse')) { const [mx, my] = params.get('mouse').split(',').map(Number); mouse = { x: mx, y: my }; mouseMovedAt = 1e15; }
const watchingMouse = () => mouse && performance.now() - mouseMovedAt < 10000;   // stops after 10 s without movement
/** the pointer is right by them (just above or beside the window) */
const mouseNear = () => watchingMouse() && performance.now() - mouseMovedAt < 1500 &&
  mouse.x > -90 && mouse.x < window.innerWidth + 90 && mouse.y > -130 && mouse.y < window.innerHeight + 30;
const _eyePos = new THREE.Vector3();
function lookAtMouse(white, pupil) {
  camera.updateMatrixWorld();
  white.getWorldPosition(_eyePos).project(camera);
  const ex = (_eyePos.x + 1) / 2 * window.innerWidth, ey = (1 - _eyePos.y) / 2 * window.innerHeight;
  const dx = mouse.x - ex, dy = -(mouse.y - ey), d = Math.hypot(dx, dy) || 1;
  const m = 0.12 * Math.min(1, d / 120);              // pupils centre when the pointer is right in front of the eye
  placePupil(pupil, dx / d * m, dy / d * m);
}
// blinks: irregular gaps, and now and then a quick double blink, so they never blink like clockwork
function blinkSchedule(seed, minGap, maxGap) {
  let r = seed; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const starts = []; let t = rand() * maxGap;
  for (let i = 0; i < 6000; i++) { starts.push(t); if (rand() < 0.15) { t += 0.32; starts.push(t); } t += minGap + rand() * (maxGap - minGap); }
  return { starts, span: t };
}
const BLINKS_B = blinkSchedule(4242, 2.8, 7.5), BLINKS_N = blinkSchedule(777, 2.2, 6);   // Nom blinks a bit more often
const blinking = (t, sched) => !params.has('rest') && lastStart(t, sched).since < 0.15;
// glances: Nom looks over at Barry now and then (every third time Barry looks back), and Barry turns to Nom now and then
const GLANCES = sipSchedule(8642, 6, 8, 20), BARRY_LOOKS = sipSchedule(1357, 15, 25, 50);
const bump = (s, len) => s >= 0 && s < len ? smooth(Math.min(s / 0.3, (len - s) / 0.3)) : 0;


// =====================================================================
// Director: decides what the buddies are doing (coffee, sleeping, birthday)
// =====================================================================
const BEAR_MUG_HOLD = BA([0, 1.04, 1.24]), BEAR_MUG_FLOOR = BA([0, 0.24, 1.55]);   // mugs go down in front of their feet
const ALIEN_MUG_HOLD = UA([0, 0.44, 0.58]), ALIEN_MUG_FLOOR = UA([0, 0.22, 0.78]);
const ALIEN_MUG_SIDE = UA([-0.55, 0.22, 0.62]);   // out of the way while Nom cuddles Greg
// Spots on the floor for the mugs, fixed to the characters' places (not their bodies), so a mug stays put
// while they lean and turn.
const bearFloor = new THREE.Object3D(); bearFloor.position.set(0, 0.24, 1.55); bear.add(bearFloor);
const nomFloor = new THREE.Object3D(); alien.add(nomFloor);
const REFILL_MUG_SPOT = [-.54,.22,.98];
const GREG_MUG_SPOT = [.58, .22, .83];  // opposite the paw reaching for Greg
const NOM_FLOOR = [0, 0.22, 0.78], NOM_SIDE = [-0.55, 0.22, 0.62];
const D = { sleep: params.has('preview') || params.has('rest') ? 0 : 1,   // they start the day asleep and wake up with a stretch
            lastT: null, bdayStart: null, thanksStart: null, pendingBday: false, pendingThanks: false, hats: false,
            deep: !(params.has('preview') || params.has('rest')), wakeStart: null,
            bMug: params.has('preview') || params.has('rest') ? 0 : 1, nMug: params.has('preview') || params.has('rest') ? 0 : 1,   // mugs on the floor (0 = in hand)
            croc: params.has('preview') || params.has('rest') ? 0 : 1,   // Nom wakes up holding Greg
            pendingAct: null, actStart: null, act: null, pot: 0, waveStart: null, lastWave: -1e9, wasNear: false, barryJoin: false };
// Little things they do now and then while awake (one every 4-8 minutes), in this order.
const ACTS = ['toast', 'croc', 'refill', 'story', 'stretch', 'toast', 'croc', 'refill', 'toast', 'story', 'stretch'];
const ACT_LEN = { toast: 5, croc: 19, stretch: 10, story: 48, refill: 17, movie: 62, presents: 15, pancakes: 15, dance: 12 };
const FLIPS = [4.2, 7.4, 10.6], FLIP_AIR = 1.1;   // pancakes: when Barry tosses each one (the last flips twice: showing off, deadpan)
const MUG_MOVE = 1.6;
/** presents are opened once a year (remembered in this Mac's web storage) */
function giftsOpened() { try { return localStorage.getItem('dbGifts') === String(today().getFullYear()) || D.giftHat; } catch { return !!D.giftHat; } }
function markGiftsOpened() { try { localStorage.setItem('dbGifts', String(today().getFullYear())); } catch {} }
const CHAT_TIMES = sipSchedule(97531, 420, 720, 1080);   // a chat every 12-18 minutes (the first after ~7 min)
const SURPRISE_TIMES = sipSchedule(24601, 1500, 2400, 5400);
/** -1..1 sway for whoever is doing a ghost noise right now (0 otherwise). */
function booLift(W, who) {
  const c = W.chat;
  if (!c || c.fx !== 'boo' || c.who !== who || !/o{3,}|BOO|Mwa|Whoo/i.test(c.text)) return 0;
  return pulse(c.lineT,0,.45,c.len-.55,c.len);
}
function booSway(W, who, t) {
  return Math.sin(t * 4.2) * booLift(W, who);
}
const BOO_TIMES = sipSchedule(31337, 90, 180, 360);   // ghost day: a spooky noise every 3-6 minutes   // a hiccup, sneeze or lost Greg every 40-90 minutes
/** how long a line stays up: long enough to read it */
const lineLength = (ln) => ln[4] ?? (ln[1] ? 1.6 + 0.065 * ln[1].length : 1.6);   // (a line can give its own length: the New Year countdown ticks once a second)
const chatCtx = () => { const n = today(); return { hour: n.getHours(), day: n.getDay(), month: n.getMonth(), date: n.getDate() }; };
/** one of Puedco's hellos or byes that fits the day (the Christmas ones on Christmas Day) */
const pickFit = (list) => { const sp = list === PUEDCO_HELLO && DAY_HELLO[special()]; if (sp) return sp[Math.floor(Math.random() * sp.length)];   // (his Pig Day and Pizza Day hellos first)
  const c = chatCtx(), fits = list.filter(x => !x.when || x.when(c)), xm = fits.filter(x => x.xmas), from = xm.length ? xm : fits; return from[Math.floor(Math.random() * from.length)]; };
/** a chat that fits the moment, not one heard recently (time-of-day ones get first go) */
function pickChat() {
  const n = today();
  const c = { hour: n.getHours(), day: n.getDay(), month: n.getMonth(), date: n.getDate(), rain: isRainy(), hot: isHot(), cold: isCold(), costume: costumeToday(n), special: special(n),
              activeMin: D.activeSince == null ? 0 : (performance.now() - D.activeSince) / 60000 };
  D.heard = D.heard || [];
  const pig = D.visiting ? PUEDCO.filter(x => (!x.when || x.when(c)) && !D.heard.includes(x)) : [];
  const pigX = pig.filter(x => x.xmas);   // (on Christmas Day, his Christmas chats first)
  if (pigX.length) { const pick = pigX[Math.floor(Math.random() * pigX.length)]; D.heard.push(pick); return pick; }
  if (pig.length && Math.random() < 0.85) { const pick = pig[Math.floor(Math.random() * pig.length)]; D.heard.push(pick); return pick; }   // (while he's here, mostly his chats)
  const day = (DAY_CHATS[c.special] || []).filter(x => !D.heard.includes(x));   // (on a special day, its chats first)
  if (day.length && Math.random() < 0.75) { const pick = day[Math.floor(Math.random() * day.length)]; D.heard.push(pick); return pick; }
  const fits = CHATS.filter(x => !x.when || x.when(c));   // (Puedco's chats come up more while he's here)
  let fresh = fits.filter(x => !D.heard.includes(x));
  if (!fresh.length) { D.heard = []; fresh = fits; }
  const timely = fresh.filter(x => x.when && Math.random() < 0.6);
  const pool = timely.length ? timely : fresh;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  D.heard.push(pick); return pick;
}    // seconds to bend down and put a mug on the floor (or pick it up)
const ACT_TIMES = sipSchedule(13579, 150, 240, 480);
// Puedco drops in once a week, on Tuesdays: at a time between 10 am and 6 pm that's different each week, or as soon as
// they're awake after it (until 9 pm). Remembered on this device, so restarting the app doesn't bring him back twice.
const PUEDCO_FROM = new Date(2026, 11, 8);   // (a surprise: he first turns up on Tuesday 8 December 2026; nothing of him before that)
window.friendReady = () => params.has('visit') || today() >= PUEDCO_FROM;
function visitDueNow(n) {
  if (n < PUEDCO_FROM) return false;
  if (isXmasDay(n)) return n.getHours() >= 7 && n.getHours() * 60 + n.getMinutes() < XMAS_LEAVE - 30;   // (Christmas Day: from 7 am, all day, even after a restart)
  const pigDay = ['pig', 'pizza', 'pancakepizza'].includes(special(n));   // (he also turns up on Pig Day and Pizza Day, hoping)
  if ((n.getDay() !== 2 && !pigDay) || n.getHours() >= 21) return false;
  const key = n.toDateString(), dueMin = 600 + ((n.getFullYear() * 53 + n.getMonth() * 31 + n.getDate() * 17) % 480);
  if (n.getHours() * 60 + n.getMinutes() < dueMin) return false;
  try { return localStorage.getItem('dbPuedco') !== key; } catch { return !D.visitedToday; }
}
const visitedToday = (n) => { try { return localStorage.getItem('dbPuedco') === n.toDateString(); } catch { return !!D.visitedToday; } };
function markVisited(n) { D.visitedToday = true; try { localStorage.setItem('dbPuedco', n.toDateString()); } catch {} }
const VISIT_LEN = 20 * 60, PIG_IN = 2.6, PIG_OUT = 2.6;               // he stays about 20 minutes; hopping in and out takes a moment
// On Christmas Day he comes over for the whole day: he stays until 9:30 pm, when he heads home to look after his person
const isXmasDay = (n) => n.getMonth() === 11 && n.getDate() === 25, XMAS_LEAVE = 21 * 60 + 30;
const visitLen = () => D.visitLen || VISIT_LEN;
// Music: the app listens (only if you allow it in Settings) and tells us roughly how loud it is and when the beats land
const MUSIC = { on: false, level: 0, lastBeat: -1e9, bpm: 110, bass: false };
window.setMusic = (on, level, beat, bpm, bass) => {
  MUSIC.on = !!on; MUSIC.level = level || 0; MUSIC.bass = !!bass;
  if (beat) MUSIC.lastBeat = performance.now();
  if (bpm > 40 && bpm < 220) MUSIC.bpm = bpm;
  if (on) lastActivityMs = performance.now();               // music wakes them up and keeps them awake
};
// Pats: the app tells us where you clicked; if it was on one of them, they react
const raycaster = new THREE.Raycaster();
window.pat = (x, y) => {
  camera.updateMatrixWorld(); scene.updateMatrixWorld(true);
  raycaster.setFromCamera(new THREE.Vector2(x / window.innerWidth * 2 - 1, y / window.innerHeight * 2 - 1), camera);
  const shown = (o) => { for (let a = o; a; a = a.parent) if (!a.visible) return false; return true; };
  if (ceo.visible && raycaster.intersectObject(ceoButton, true).length) { D.ceoNext = true; lastActivityMs = performance.now(); return true; }   // (the review's button)
  if (D.vamp && !D.vamp.tapped && vamps[D.vamp.k].visible && raycaster.intersectObject(vamps[D.vamp.k], true).length) { D.vamp.tapped = D.vampNow; lastActivityMs = performance.now(); return true; }   // (caught one!)
  const hit = raycaster.intersectObjects([bear, alien, puedco], true).find(h => h.object.isMesh && shown(h.object) && !(h.object.material && h.object.material.transparent));
  if (!hit) return false;
  let who = 'B';
  for (let a = hit.object; a; a = a.parent) { if (a === croc) { who = 'G'; break; } if (a === alien) { who = 'N'; break; } if (a === puedco) { who = 'P'; break; } if (a === bear) break; }
  const actor = who === 'B' ? bear : alien;
  const centre = actor.getWorldPosition(new THREE.Vector3()).project(camera);
  const side = Math.max(-1,Math.min(1,(x/window.innerWidth*2-1-centre.x)*4));
  D.pat = { who, side, at: performance.now() / 1000 }; lastActivityMs = performance.now(); D.napUntil = 0;
  return true;
};
// Weather, from the app (Open-Meteo): WMO weather code, temperature in °C, daytime or not
const WEATHER = { known: false, code: 0, temp: 20, day: true };
window.setWeather = (code, temp, day) => { if (code === null) { WEATHER.known = false; return; } WEATHER.known = true; WEATHER.code = code; WEATHER.temp = temp; WEATHER.day = !!day; };
const isRainy = () => (params.has('rain')) || (WEATHER.known && ((WEATHER.code >= 51 && WEATHER.code <= 67) || (WEATHER.code >= 80 && WEATHER.code <= 82) || WEATHER.code >= 95));
const isHot = () => params.has('hot') || (WEATHER.known && WEATHER.temp >= 30 && WEATHER.day);
const isCold = () => params.has('cold') || (WEATHER.known && WEATHER.temp <= 12);
/** today's date, or a pretend one for testing (?date=12-25) */
function today() {
  const n = new Date();
  if (params.has('date')) { const p = params.get('date').split('-').map(Number); if (p.length === 3) n.setFullYear(p[0], p[1] - 1, p[2]); else n.setMonth(p[0] - 1, p[1]); }   // (m-d, or y-m-d)
  if (params.has('hour')) n.setHours(+params.get('hour'), 0);
  return n;
}
// New Year: seconds from midnight (negative before) while it's close (10 min before to 20 min after), else null.
// Test ?nye=s: the clock starts s seconds from midnight (e.g. ?nye=-20).
function nyeSecs(t) {
  if (params.has('nye')) return +params.get('nye') + t;
  const n = today(), s = n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds() + n.getMilliseconds() / 1000;
  if (n.getMonth() === 11 && n.getDate() === 31 && s > 86400 - 600) { D.nyeLive = true; return s - 86400; }
  if (n.getMonth() === 0 && n.getDate() === 1 && s < 1200 && D.nyeLive) return s;   // (open before midnight: the show runs on into the new year)
  // Missed it (the Mac asleep, the phone closed)? The first time they're opened on New Year's Day, the whole show plays
  // once, a "midnight" of their own 30 s after opening: countdown, the jump, Greg, fireworks (remembered, NYE_KEY).
  if (n.getMonth() === 0 && n.getDate() === 1) {
    if (D.nyeReplay === undefined) {
      let seen = false; try { seen = localStorage.getItem(NYE_KEY) === String(n.getFullYear()); } catch {}
      D.nyeReplay = seen ? null : t + 30;   // (after they've woken up and had their stretch)
    }
    if (D.nyeReplay != null && t - D.nyeReplay < 1200) return t - D.nyeReplay;
  }
  return null;
}
const NYE_KEY = 'buddies.nyeSeen';
function markNyeSeen() {   // (once midnight's happened, live or replayed: no replay later that day)
  if (D.nyeMarked) return; D.nyeMarked = true;
  const n = today(); try { localStorage.setItem(NYE_KEY, String(n.getFullYear() + (n.getMonth() === 11 ? 1 : 0))); } catch {}
}
/** today's special day (days.js), or null; test ?day=name */
const special = (n = today()) => specialDay(n, params.get('day'));
const isFestive = (n) => n.getMonth() === 11 || (n.getMonth() === 0 && n.getDate() <= 6);   // the tree and Puedco's sweater
const santaSeason = (n) => n.getMonth() === 11;   // Santa hats and Santa Nom: put away once it's the new year
window.doActivity = (name) => { if (ACT_LEN[name]) D.pendingAct = name; if (name === 'wave') D.pendingWave = true; if (name === 'nap') D.napUntil = performance.now() + 4 * 60000; if (name === 'presents') { D.giftScarf = D.giftHat = false; } if (name === 'chat') D.chatNow = true; if (name === 'jam') D.demoJam = performance.now() + 40000; if (name === 'visit' && !D.visiting && window.friendReady()) D.pendingVisit = true; };
let lastActivityMs = performance.now();
// Talking with you (the web app's chat): lines like the scripted chats' [who, words, Barry's face, Nom's face], played as
// soon as they're awake, even in the middle of an activity; lines that arrive while a talk is playing are added to its end.
window.sayLines = (lines, then) => {
  lastActivityMs = performance.now();
  D.pendingTalk = D.pendingTalk ? { lines: D.pendingTalk.lines.concat(lines), then: then || D.pendingTalk.then } : { lines, then };
};
/** what's going on, for the chat: time, costume, weather and what they're up to */
window.sceneState = () => {
  const n = today();
  return { hour: n.getHours(), minute: n.getMinutes(), weekday: n.getDay(), month: n.getMonth() + 1, date: n.getDate(),
    costume: costumeToday(n), festive: isFestive(n), weather: WEATHER.known ? { code: WEATHER.code, temp: Math.round(WEATHER.temp), day: WEATHER.day } : null,
    hot: isHot(), cold: isCold(), rain: isRainy(), activity: D.act, asleep: D.sleep > 0.5, puedco: !!D.visiting, friendKnown: window.friendReady(),
    dayNote: DAY_NOTES[special(n)] || null };
};
window.playBirthday = () => { D.pendingBday = true; lastActivityMs = performance.now(); };   // hats for the party; all day only on the birthday itself
window.nudge = () => { lastActivityMs = performance.now(); D.napUntil = 0; };
/** dress up (any costume, any day) for an hour; null takes it off, even in Halloween week */
window.wearCostume = (name) => { costumeAsked = { name: COSTUME[name] ? name : null, until: performance.now() + 60 * 60000 }; };   // someone's here (the web app calls this when it's opened)
window.birthdayThanks = () => { D.pendingThanks = true; lastActivityMs = performance.now(); };
window.setBirthdayDay = (on) => { D.hats = !!on; };
function wantsSleep() {
  if (MUSIC.on || ceoOn()) return false;
  if (params.has('sleep')) return true;
  if (params.has('preview') || params.has('rest')) return false;
  if (D.napUntil > performance.now()) return true;           // a nap, when asked for one
  if (D.nyeS != null && D.nyeS > -300) return false;           // (they stay up to see the New Year in, and wake for it)
  const idleMin = (performance.now() - Math.max(lastActivityMs, mouseMovedAt)) / 60000;
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  const night = h >= 22 || h < 6.5;
  return idleMin >= (night ? 2 : 10);      // doze off after 10 min without the mouse moving (2 min late at night)
}
function direct(t) {
  const dt = D.lastT === null ? 0 : Math.max(0, Math.min(0.5, t - D.lastT)); D.lastT = t;
  const nyeS = D.nyeS = nyeSecs(t);
  if (nyeS != null && nyeS >= 0 && !params.has('nye')) markNyeSeen();
  if (D.pendingBday) { D.bdayStart = t; D.pendingBday = false; }
  if (D.pendingThanks) { D.thanksStart = t; D.pendingThanks = false; }
  let bdayT = params.has('bday') ? +params.get('bday') : (D.bdayStart === null ? Infinity : t - D.bdayStart);
  if (bdayT > BDAY_LEN) bdayT = Infinity;
  const thanksT = D.thanksStart === null ? Infinity : t - D.thanksStart;
  const awakeForce = bdayT < BDAY_LEN || thanksT < 4;
  if (params.has('sleep')) D.sleep = Math.min(1, +params.get('sleep') || 1);
  else if (wantsSleep() && !awakeForce) D.sleep = Math.min(1, D.sleep + dt / 7);   // drift off over ~7 s
  else D.sleep = Math.max(0, D.sleep - dt / 2.5);                                   // wake up a bit quicker
  // birthday: cheers (lift mugs) from 1.5 s to 5 s, again 11-13 s
  const pulse = (a, b) => smooth(Math.min((bdayT - a) / 0.6, (b - bdayT) / 0.6));
  const cheer = bdayT < BDAY_LEN ? Math.max(pulse(1.5, 5), pulse(11, 13.5)) : 0;
  const party = bdayT < BDAY_LEN ? smooth(Math.min(bdayT / 0.5, (BDAY_LEN - bdayT) / 1.0)) : 0;
  const thanks = thanksT < 4 ? smooth(Math.min(thanksT / 0.3, (4 - thanksT) / 0.5)) : 0;

  // waking up: once properly asleep, the moment they wake they have a big stretch and a yawn
  if (D.sleep > 0.95) D.deep = true;
  if (D.deep && D.sleep < 0.9) { D.deep = false; D.wakeStart = t; }
  let wakeT = params.has('wake') ? +params.get('wake') : (D.wakeStart === null ? Infinity : t - D.wakeStart);

  // the occasional activity
  let act = null, actT = Infinity;
  if (params.has('act')) { act = params.get('act'); actT = +(params.get('at') || 0); }
  else {
    if (ceoOn()) { D.act = D.pendingAct = null; D.pendingVisit = false; }   // (nothing goes on behind Oompha's office: no story, movie or visit)
    else if (D.pendingAct) { D.act = D.pendingAct; D.actStart = t; D.pendingAct = null; }
    else if (!params.has('preview') && !params.has('rest') && D.sleep < 0.01 && bdayT === Infinity && wakeT > 8 && !D.stretchSoon && !MUSIC.on) {
      const a = lastStart(t, ACT_TIMES);
      if (a.since < 0.1 && D.act === null) {
        D.act = ACTS[a.i % ACTS.length]; D.actStart = t;
        if (Math.min(D.bLevel ?? 1, D.nLevel ?? 1) < 0.4) D.act = 'refill';   // running low: time for a top-up
        const td = today();
        if (td.getMonth() === 11 && td.getDate() === 25 && !giftsOpened()) D.act = 'presents';   // Christmas morning!
        // evenings: story time or movie night (taking turns, about once an hour);
        // weekend daytime: a movie now and then (every couple of hours)
        const now = new Date(), h = now.getHours(), wd = now.getDay();
        if ((h >= 19 || h < 5) && t - (D.lastCosy ?? -1e9) > 3600) { D.act = D.cosyFlip ? 'movie' : 'story'; D.cosyFlip = !D.cosyFlip; D.lastCosy = t; }
        else if ((wd === 0 || wd === 6) && h >= 10 && h < 17 && t - (D.lastMovie ?? -1e9) > 7200) D.act = 'movie';
        if (D.act === 'movie') D.lastMovie = t;
        const sd = special(td);   // (special days: pancakes, a lion dance)
        if ((sd === 'pancake' || sd === 'pancakepizza') && D.act !== 'refill' && a.i % 2 === 0) D.act = 'pancakes';
        if (sd === 'lunar' && D.act !== 'refill' && a.i % 2 === 0) D.act = 'dance';
      }
    }
    if (D.act) { actT = t - D.actStart; act = D.act; if (actT > ACT_LEN[act] || D.sleep > 0.3) { D.act = null; act = null; actT = Infinity; } }
  }
  if (act === 'stretch') { wakeT = actT - MUG_MOVE - 0.2; act = null; }
  // jamming: whenever music is playing (and nothing else is going on)
  // a jam session on request (from the menu): 40 seconds of play-along to a steady beat
  if (D.demoJam && performance.now() < D.demoJam) {
    MUSIC.on = true; MUSIC.bpm = 112; const p = 60 / 112, nowS = performance.now() / 1000;
    if (Math.floor(nowS / p) !== D.fakeBeat) { D.fakeBeat = Math.floor(nowS / p); MUSIC.lastBeat = performance.now(); }
  } else if (D.demoJam) { D.demoJam = 0; MUSIC.on = false; }
  if (params.has('jam')) { if (!params.has('preview')) MUSIC.on = true; const p = 60 / 112; if (Math.floor(t / p) !== D.fakeBeat) { D.fakeBeat = Math.floor(t / p); MUSIC.lastBeat = performance.now() - (t % p) * 1000; } }
  const jamming = MUSIC.on && !act && D.sleep < 0.5 && bdayT === Infinity;   // the same stretch as on waking, once the mugs are down

  // Nom's crocodile: comes out for a cuddle, and always when Nom is asleep
  // beaming Greg aboard: Nom's mug goes down while Barry gives the order, then Greg arrives straight in Nom's arms
  const beamChat = D.chat && D.chat.conv.fx === 'beam' ? D.chat : null;
  const beamT = beamChat ? t - beamChat.start - lineLength(beamChat.conv.lines[0]) : -Infinity;   // from the start of Nom's line
  if (beamT >= 0 && D.beamAt == null && D.nMug >= 1) { D.beamAt = t; D.croc = 1; }
  const wantCroc = (beamChat && D.beamAt != null) || (D.pendingAct === 'croc' && D.croc > 0) || (act === 'presents' && actT > 5.5 && actT < ACT_LEN.presents - 2 * MUG_MOVE - 0.4) || ((act === 'croc' || act === 'story' || act === 'movie') && actT < ACT_LEN[act] - 2 * MUG_MOVE - 0.4) || D.sleep > 0.5 || (nyeS != null && nyeS > 13 && nyeS < 45) || (special() === 'croc' && t % 600 > 120 && !act);   // (Crocodile Day: Greg gets cuddles most of the day)   Greg listens to stories and watches movies too
  D.wantCroc = wantCroc;   // (so the mug goes straight down in its spot beside him, out of Greg's way)
  // mugs: put down (bending over) before sleeping, stretching or cuddling Greg; picked up again afterwards
  const stretchWindow = wakeT > -MUG_MOVE - 0.5 && wakeT < 5;
  // (mugs also go down to jump for midnight: nyeS)
  // Nom's own wake-up clock: he puts Greg away first, then has his stretch and yawn (after Barry's, if Greg took a while).
  // nomT runs like wakeT, but its stretch (2 s in) starts just after Greg's back in his spot.
  const wakeFrom = Math.round((t - wakeT) * 100);   // (which wake-up this is)
  if (D.nomWakeFor !== wakeFrom) { D.nomWakeFor = wakeFrom; D.nomGregAway = null; }
  if (wakeT < 20 && D.nomGregAway == null && !(D.croc > 0) && !(D.pot > 0)) D.nomGregAway = t;
  const nomT = !isFinite(wakeT) || params.has('wake') ? wakeT : D.nomGregAway == null ? Math.min(wakeT, 1.6) : Math.min(wakeT, t - D.nomGregAway + 1.6);
  const nomStretchWindow = nomT > -MUG_MOVE - 0.5 && nomT < 5;
  D.stretchSoon = stretchWindow || nomStretchWindow;   // (Nom puts his mug beside him, out of the way of his feet, when he gets up to stretch)
  const bearWants = D.sleep > 0.02 || stretchWindow || (nyeS != null && nyeS > -6 && nyeS < 13) || ((act === 'pancakes' || act === 'dance') && actT < ACT_LEN[act] - MUG_MOVE - 0.2) || (act === 'story' && actT < ACT_LEN.story - MUG_MOVE - 0.2)
                  || (act === 'refill' && actT < 14.8)    // Barry sets his mug down next to Nom for a top-up
                  || (act === 'movie' && actT < ACT_LEN.movie - MUG_MOVE - 0.2) || (act === 'presents' && actT < ACT_LEN.presents - MUG_MOVE - 0.2) || jamming || D.jamIn > 0;
  const wantPot = act === 'refill' && actT < 11.4;
  const nomWants = bearWants || nomStretchWindow || beamChat || wantCroc || D.croc > 0 || wantPot || D.pot > 0;
  // instruments come out once the mugs are down, and go away before they're picked up
  D.jamIn = (jamming && D.bMug >= 1 && D.nMug >= 1) ? Math.min(1, (D.jamIn || 0) + dt / 1.12) : Math.max(0, (D.jamIn || 0) - dt / .88);
  if (params.has('jam')) D.jamIn = params.has('entry') ? +params.get('entry') : 1;
  // who plays what: bass -> a laid-back groove (bongos + shaker); guitar -> the band (bongos + ukulele)
  // or, every other time, the party set (tambourine + maracas)
  if (D.jamIn > 0 && !D.jamSet) { D.jamSet = MUSIC.bass ? 'groove' : (D.jamFlip ? 'party' : 'band'); D.jamFlip = !D.jamFlip; }
  if (D.jamIn === 0) D.jamSet = null;
  if (params.has('jamset')) D.jamSet = params.get('jamset');
  const step = (v, up) => up ? Math.min(1, v + dt / MUG_MOVE) : Math.max(0, v - dt / MUG_MOVE);
  if (params.has('mug')) D.bMug = D.nMug = +params.get('mug');
  else { D.bMug = step(D.bMug, bearWants); D.nMug = step(D.nMug, nomWants); }
  if (params.has('croc')) { D.nMug = 1; D.croc = +params.get('croc'); }
  else if (wantCroc && D.nMug >= 1) D.croc = Math.min(1, D.croc + dt / CROC_FETCH);   // scoops Greg into his lap
  else if (!wantCroc) D.croc = Math.max(0, D.croc - dt / CROC_FETCH);                // and puts him back the same way
  if (D.croc === 0 && !beamChat) D.beamAt = null;
  // the sparkles build while Barry speaks and die away as Greg appears; Greg fades in over 1.8 s
  const beamIn = D.beamAt != null ? Math.max(0.001, smooth((t - D.beamAt) / 1.8)) : 0;
  const beamSpark = beamChat ? smooth(Math.min(1, (beamT + 1.4) / 1.2)) * (1 - smooth((beamT - 1.2) / 1.0)) : 0;
  if (params.has('pot')) { D.pot = +params.get('pot'); D.nMug = 1; }
  else if (wantPot && D.nMug >= 1) D.pot = Math.min(1, (D.pot || 0) + dt / CROC_FETCH);   // fetch the coffee pot while seated
  else if (!wantPot) D.pot = Math.max(0, (D.pot || 0) - dt / CROC_FETCH);

  // the stretch: Barry's arms go up 0.8-2 s, stay till 3.8 s, come down by 4.8 s; mugs back up by 6.5 s
  const stretch = wakeT < 6.5 ? smooth(Math.min((wakeT - 0.8) / 1.2, (4.8 - wakeT) / 1.0)) : 0;
  const yawn = wakeT < 6.5 ? smooth(Math.min((wakeT - 1.2) / 0.6, (3.9 - wakeT) / 0.6)) : 0;
  const nomYawn = nomT < 6.5 ? smooth(Math.min((nomT - 2.2) / 0.5, (4.4 - nomT) / 0.5)) : 0;
  // (he doesn't get up for it until Greg's put away: a slow start-up can hold him back with Greg, and getting up while he's
  //  still turned round with his arms down for him looks like stray legs)
  const nomFree = 1 - smooth01(Math.max(D.croc, D.pot) / 0.12);
  const nomStretchAmt = nomT < 6.5 ? nomFree * smooth(Math.min((nomT - 2.0) / 0.7, (4.7 - nomT) / 0.7)) : 0;

  // the toast: turn towards each other 0-1 s, clink at 1.5 s, a sip together, settle back by 5 s
  // Story time: Barry lifts the book and opens it. A page turns every 5 s, Nom dozes off towards the end,
  // the book closes at 42 s, then mugs back up
  const storyT = act === 'story' ? actT : Infinity;
  const BOOK_ON = 1.76, BOOK_OFF = 42.4;
  const bookOut = storyT < ACT_LEN.story ? smooth(Math.min((storyT - BOOK_ON) / .92, (BOOK_OFF + .82 - storyT) / .82)) : 0;
  const bookOpen = storyT < ACT_LEN.story ? smooth(Math.min((storyT - BOOK_ON - .78) / 1.12, (BOOK_OFF - storyT) / 0.8)) : 0;
  const reading = storyT > 4 && storyT < BOOK_OFF - 1;
  const page = reading ? Math.floor((storyT - 4) / 5) : 0, pageT = reading ? ((storyT - 4) % 5) : 0;
  const storyDoze = storyT < ACT_LEN.story ? smooth(Math.min((storyT - 26) / 8, (BOOK_OFF + 2.1 - storyT) / 1.5)) : 0;

  // movie night: mugs down, Greg and the popcorn come out, the TV comes on at 3.5 s; a scary bit around 30 s
  // (Nom hides behind Greg); Nom nods off near the end; TV off at 55 s, then everything is put away
  const movieT = act === 'movie' ? actT : Infinity;
  const tvOn = movieT < ACT_LEN.movie ? smooth(Math.min((movieT - 3.5) / 0.5, (55 - movieT) / 0.5)) : 0;
  const bowl = movieT < ACT_LEN.movie ? smooth(Math.min((movieT - 2.2) / 0.5, (56.2 - movieT) / 0.5)) : 0;
  const scary = movieT < ACT_LEN.movie ? smooth(Math.min((movieT - 29.5) / 0.4, (36 - movieT) / 0.8)) : 0;
  const movieDoze = movieT < ACT_LEN.movie ? smooth(Math.min((movieT - 43) / 6, (55.5 - movieT) / 1.2)) : 0;
  const watching = movieT < ACT_LEN.movie ? smooth(Math.min((movieT - 3) / 0.8, (55.5 - movieT) / 0.8)) : 0;
  const doze = Math.max(storyDoze, movieDoze);

  // refill: mug down (0-1.6 s), reach for the pot (to 5 s), pour for Barry (5.4-8 s), then into its own mug (8.6-11 s), take it back (to 14.8 s)
  const refillT = act === 'refill' ? actT : Infinity;
  const pourBarry = refillT < 20 ? smooth(Math.min((refillT - 5.4) / 0.6, (8.0 - refillT) / 0.6)) : 0;   // into Barry's mug
  const pourNom = refillT < 20 ? smooth(Math.min((refillT - 8.6) / 0.6, (11.0 - refillT) / 0.6)) : 0;     // then its own
  const holdOut = refillT < 20 ? smooth(Math.min((refillT - 1.6) / 0.8, (12.3 - refillT) / 0.8)) : 0;   // Barry turns to watch

  // waving hello when your pointer comes close (Nom first; Barry joins in if you stay)
  const near = mouseNear();
  // waves as soon as your pointer has been near them for a moment (once per visit, at most every 15 s)
  const idle = !act && !MUSIC.on && D.sleep < 0.05 && D.bMug < 0.05 && D.nMug < 0.05 && wakeT > 3 && nomT > 3 && bdayT === Infinity;
  if (near) { if (D.nearSince == null) D.nearSince = t; } else { D.nearSince = null; D.wavedThisVisit = false; }
  if (near && idle && !D.wavedThisVisit && t - D.nearSince > 0.25 && t - D.lastWave > 15) {
    D.waveStart = t; D.lastWave = t; D.barryJoin = false; D.wavedThisVisit = true;
  }
  if (D.pendingWave && D.sleep < 0.05) { D.waveStart = t; D.lastWave = t; D.barryJoin = true; D.wavedThisVisit = true; D.pendingWave = false; }   // asked to wave: both do
  let waveT = params.has('wave') ? +params.get('wave') : (D.waveStart === null ? Infinity : t - D.waveStart);
  if (waveT > 1.2 && waveT < 1.3 && near) D.barryJoin = true;
  const waveN = waveT < 3.2 ? smooth(Math.min(waveT / 0.35, (3.2 - waveT) / 0.35)) : 0;
  const waveB = (D.barryJoin || params.has('wave')) && waveT < 4.2 ? smooth(Math.min((waveT - 1.2) / 0.4, (4.2 - waveT) / 0.4)) : 0;

  // little chats: about every 15 minutes, when they're not busy with something else
  const nowMs = performance.now();
  if (nowMs - mouseMovedAt > 5 * 60000) D.activeSince = null; else if (D.activeSince == null) D.activeSince = nowMs;
  if (!params.has('preview') && !params.has('rest') && lastStart(t, CHAT_TIMES).since < 0.1) D.chatDueAt = t;
  const freeToChat = !act && !MUSIC.on && D.sleep < 0.05 && bdayT === Infinity && wakeT > 6 && nomT > 6 && D.bMug < 0.05 && D.nMug < 0.05 && !(waveT < 4.5);
  if (!params.has('preview') && !params.has('rest') && lastStart(t, SURPRISE_TIMES).since < 0.1) D.surpriseDueAt = t;
  if (D.surpriseDueAt != null && t - D.surpriseDueAt < 300 && freeToChat && !D.chat) {
    D.chat = { conv: SURPRISES[Math.floor(Math.random() * SURPRISES.length)], start: t }; D.surpriseDueAt = null;
  }
  if (!params.has('preview') && !params.has('rest') && costumeToday(today()) === 'ghost' && lastStart(t, BOO_TIMES).since < 0.1) D.booDueAt = t;
  if (D.booDueAt != null && t - D.booDueAt < 120 && freeToChat && !D.chat) { D.chat = { conv: BOOS[Math.floor(Math.random() * BOOS.length)], start: t }; D.booDueAt = null; }
  if (params.has('boo')) D.chat = { conv: BOOS[+params.get('boo')], start: t - +(params.get('ct') || 0) };
  if (params.has('surprise')) D.chat = { conv: SURPRISES[+params.get('surprise')], start: t - +(params.get('ct') || 0) };
  if ((D.chatNow || (D.chatDueAt != null && t - D.chatDueAt < 120)) && freeToChat && !D.chat) {
    D.chat = { conv: pickChat(), start: t }; D.chatNow = false; D.chatDueAt = null;
  }
  if (params.has('chat')) D.chat = { conv: CHATS[+params.get('chat')], start: t - +(params.get('ct') || 0) };
  // Puedco drops in now and then (or when asked): hops in from the right, says hello, stays a while, says goodbye, hops off
  if (!params.has('preview') && !params.has('rest') && D.sleep < 0.05 && D.visitStart == null && !act && !D.inspecting && visitDueNow(today())) {
    const n = today(), back = isXmasDay(n) && visitedToday(n);   // (Christmas, after a restart: he's already here, no second hello)
    D.pendingVisit = true; D.visitBack = back; markVisited(n);
  }
  if (D.pendingVisit && !D.inspecting) {   // (Puedco waits until Oompha's inspection is over: never the two of them together)
    const n = today(), xmas = isXmasDay(n) && !params.has('visit');
    D.visitLen = xmas ? Math.max(VISIT_LEN, (XMAS_LEAVE - n.getHours() * 60 - n.getMinutes()) * 60 - n.getSeconds()) : VISIT_LEN;
    D.visitStart = D.visitBack ? t - PIG_IN - 0.7 : t; D.saidHello = !!D.visitBack; D.saidBye = false; D.pendingVisit = D.visitBack = false;
  }
  let visitT = params.has('visit') ? +params.get('visit') : D.visitStart == null ? Infinity : t - D.visitStart;
  if (visitT > visitLen()) { visitT = Infinity; D.visitStart = null; }
  D.visiting = visitT < visitLen();
  if (D.visiting && !params.has('visit')) for (const at of [4.5 * 60, 11 * 60]) if (visitT > at && D.pigChatAt !== at && (D.pigChatAt ?? 0) < at) { D.pigChatAt = at; D.chatNow = true; }   // (a couple of chats while he's here)
  if (visitT < 1) D.pigChatAt = 0;
  if (visitT > PIG_IN && visitT < visitLen() && !D.saidHello && !params.has('visit')) { D.saidHello = true; D.chat = { conv: pickFit(PUEDCO_HELLO), start: t }; }
  if (visitT > visitLen() - PIG_OUT - 9 && visitT < visitLen() && !D.saidBye && !params.has('visit'))   // (only while he's actually here)
    { D.saidBye = true; if (!D.chat) D.chat = { conv: pickFit(PUEDCO_BYE), start: t }; }
  if (D.pendingTalk && D.sleep < 0.1) {                          // you said something: their answer comes first
    if (D.chat && D.chat.conv.talk) { D.chat.conv.lines.push(...D.pendingTalk.lines); D.chat.conv.then = D.pendingTalk.then || D.chat.conv.then; }
    else D.chat = { conv: { lines: D.pendingTalk.lines.slice(), then: D.pendingTalk.then, talk: true }, start: t };
    D.pendingTalk = null;
  }
  // the New Year countdown, in time with the clock (Nom and Barry take turns), then the cheers
  if (nyeS != null && nyeS >= -11 && nyeS < -8 && !D.nyeCounted) { D.nyeCounted = true; D.chat = { conv: NYE_COUNT, start: t - (nyeS + 11) }; }
  let chat = null;
  if (D.chat) {
    if (((act && !D.chat.conv.talk) || D.sleep > 0.1) && D.chat.conv !== NYE_COUNT) D.chat = null;   // something else came up (never the New Year countdown)
    else {
      let ct = t - D.chat.start;
      for (const ln of D.chat.conv.lines) {
        const len = lineLength(ln);
        if (ct < len) { chat = { who: ln[0], text: ln[1], bFace: ln[2] || 'normal', nFace: ln[3] || 'normal', lineT: ct, len,
                                 fx: D.chat.conv.fx, line: D.chat.conv.lines.indexOf(ln) }; break; }
        ct -= len;
      }
      if (!chat && !params.has('chat') && !params.has('surprise')) { if (D.chat.conv.then) window.doActivity(D.chat.conv.then); D.chat = null; }
    }
  }
  if (ceoOn()) {   // Oompha's office: his lines, held until the button is pressed (the last press ends it: see ceoPose)
    D.chat = null; chat = null; D.pendingTalk = null;
    if (D.ceoStep == null) { D.ceoStep = params.has('ceostep') ? +params.get('ceostep') : -1; D.ceoLineAt = t; }
    if (D.ceoNext) { D.ceoNext = false; if (D.ceoStep < CEO_REVIEW.length - 1) { D.ceoStep++; D.ceoLineAt = t; if (D.ceoStep === ceoVerdictStep()) D.ceoEndAt = t; } else if (D.ceoDoneAt == null) D.ceoDoneAt = t; }
    const waiting = D.ceoStep < 0, k = Math.floor((t - D.ceoLineAt) / 10);
    const text = D.ceoDoneAt != null ? '' : waiting ? (((t - D.ceoLineAt) % 10) < 6.5 ? CEO_WAIT[k % CEO_WAIT.length] : '') : CEO_REVIEW[D.ceoStep];
    if (text) chat = { who: 'O', text, bFace: 'normal', nFace: 'normal', lineT: waiting ? (t - D.ceoLineAt) % 10 : t - D.ceoLineAt, len: waiting ? 6.5 : 1e9, fx: null, line: 0 };
  }

  // presents: Barry's box opens at 2.5 s (a scarf!), Nom's at 5.5 s (a Santa hat for Greg, who comes out to wear it)
  const presentsT = act === 'presents' ? actT : Infinity;
  if (presentsT > 2.5 && presentsT < 100) D.giftScarf = true;
  if (presentsT > 5.5 && presentsT < 100) { D.giftHat = true; markGiftsOpened(); }
  // New Year: party hats from 6 pm on New Year's Eve and all New Year's Day, fireworks for the first 20 minutes of the year (or of the replay)
  const td2 = today();
  const nyeEvening = (td2.getMonth() === 11 && td2.getDate() === 31 && td2.getHours() >= 18) || (td2.getMonth() === 0 && td2.getDate() === 1) || nyeS != null;   // (and party hats all New Year's Day)
  // midnight: a crouch on the last second, then up on their feet jumping for joy (hopping in turn, arms up) for about 11 s,
  // then Nom fetches Greg and snuggles up against Barry to watch the fireworks
  const nyeUp = nyeS == null ? 0 : smooth(Math.min(nyeS / 0.4, (11 - nyeS) / 1.2));
  const nyeCrouch = nyeS == null ? 0 : pulse(nyeS, -1.2, -0.35, -0.1, 0.2);
  const nyeHopB = nyeS == null ? 0 : nyeUp * Math.abs(Math.sin(Math.PI * nyeS * 1.5)), nyeHopN = nyeS == null ? 0 : nyeUp * Math.abs(Math.cos(Math.PI * nyeS * 1.5));
  let nyeHug = nyeS == null ? 0 : smooth(Math.min((nyeS - 13) / 2, (45 - nyeS) / 2));
  // the lion dance (Lunar New Year): up on their feet, hopping in turn and swaying, Nom in a little lion head
  const danceT = act === 'dance' ? actT : Infinity, danceUp = danceT < 12 ? smooth(Math.min((danceT - MUG_MOVE) / 0.6, (12 - MUG_MOVE * 0.5 - danceT) / 0.8)) : 0;
  const danceSway = danceUp ? danceUp * Math.sin(danceT * 2.4) : 0;
  // pancakes: Barry brings out a pan, tosses three, and they land on a plate on the floor
  const panT = act === 'pancakes' ? actT : Infinity, panOut = panT < 15 ? smooth(Math.min((panT - MUG_MOVE - 0.2) / 0.7, (15 - MUG_MOVE - panT) / 0.7)) : 0;
  const flipK = FLIPS.findIndex(f => panT >= f && panT < f + FLIP_AIR), flipU = flipK < 0 ? -1 : (panT - FLIPS[flipK]) / FLIP_AIR;
  const landed = FLIPS.filter(f => panT >= f + FLIP_AIR + 0.4).length;
  if (panT < 15 && landed > (D.panLanded || 0)) { D.panLanded = landed; D.pancakes = Math.min(6, (D.pancakes || 0) + 1); }
  if (panT >= 15) D.panLanded = 0;
  const midnight = params.has('fireworks') || (nyeS != null && nyeS >= 0) || (td2.getMonth() === 0 && td2.getDate() === 1 && td2.getHours() === 0 && td2.getMinutes() < 20);
  const toastT = act === 'toast' ? actT : Infinity;
  const toastTurn = toastT < 5 ? smooth(Math.min(toastT / 1.0, (5 - toastT) / 1.0)) : 0;
  const toastRaise = toastT < 5 ? Math.max(0.5 * smooth(Math.min((toastT - 0.4) / 0.8, (4.2 - toastT) / 0.6)),
                                            smooth(Math.min((toastT - 1.9) / 0.6, (3.6 - toastT) / 0.6))) : 0;
  const clink = toastT < 5 ? Math.max(0, 1 - Math.abs(toastT - 1.6) / 0.35) : 0;
  return { act, actT, visitT, wakeT, nomWakeT: nomT, idle, sleep: D.sleep, bdayT, cheer: Math.max(cheer, nyeUp, danceUp * 0.7, midnight && D.sleep < 0.5 ? 0.7 * (1 - nyeHug) * smooth(Math.sin(t * 0.8) * 2) : 0), party, thanks, nyeUp: Math.max(nyeUp, danceUp), nyeCrouch,
           nyeHopB: Math.max(nyeHopB, danceUp ? 0.5 * danceUp * Math.abs(Math.sin(Math.PI * danceT * 1.2)) : 0), nyeHopN: Math.max(nyeHopN, danceUp ? 0.5 * danceUp * Math.abs(Math.cos(Math.PI * danceT * 1.2)) : 0),
           nyeHug, danceUp, danceSway, panT, panOut, flipK, flipU,
           hats: D.hats || bdayT < BDAY_LEN || thanksT < 4 || params.has('bday') || params.has('hats') || nyeEvening || midnight, presentsT, midnight,
           stretch, yawn, nomYawn, nomStretch: nomStretchAmt, nomFree, bMug: D.bMug, nMug: D.nMug, croc: D.croc, beamIn, beamSpark,
           toastTurn, toastRaise, clink, bookOut, bookOpen, reading, page, pageT, doze,
           pot: D.pot || 0, pourBarry, pourNom, holdOut, chat, movieT, tvOn, bowl, scary: Math.max(scary, D.vampScare || 0), watching, jamIn: D.jamIn || 0, jamSet: D.jamSet || 'party', waveN, waveB, waveT, dt };
}
const BDAY_LEN = 22;

// --- Zzz while asleep ---
const zTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.font = 'bold 52px "Avenir Next", "Helvetica Neue", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.strokeText('z', 32, 34); g.fillStyle = '#6b5fa8'; g.fillText('z', 32, 34);
  return new THREE.CanvasTexture(c);
})();
function makeZs(n) { return Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s; }); }
const bearZs = makeZs(3), alienZs = makeZs(3);
const _zp = new THREE.Vector3();
function updateZs(zs, origin, t, amount, size) {
  zs.forEach((z, i) => {
    const life = (t * 0.3 + i / zs.length) % 1;
    z.visible = amount > 0.01;
    z.position.set(origin.x + life * 0.45 * size + Math.sin(t * 1.5 + i) * 0.05, origin.y + life * 0.9 * size, origin.z);
    const sc = (0.12 + life * 0.16) * size; z.scale.set(sc, sc, sc);
    z.material.opacity = Math.sin(life * Math.PI) * amount;
  });
}

// --- Birthday props: party hats and confetti ---
function partyHat(color, stripe, r, h, parent) {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 40, 1, true), new THREE.MeshToonMaterial({ color, gradientMap: TOON_BANDS.cel, side: THREE.DoubleSide }));
  cone.position.y = h / 2; g.add(cone);
  for (const f of [0.25, 0.55]) {          // two stripes
    const band = new THREE.Mesh(new THREE.TorusGeometry(r * (1 - f) * 1.01, r * 0.07, 8, 40), new THREE.MeshToonMaterial({ color: stripe, gradientMap: TOON_BANDS.cel }));
    band.rotation.x = Math.PI / 2; band.position.y = h * f; g.add(band);
  }
  const pom = new THREE.Mesh(new THREE.SphereGeometry(r * 0.32, 20, 14), new THREE.MeshToonMaterial({ color: stripe, gradientMap: TOON_BANDS.cel }));
  pom.position.y = h; g.add(pom);
  g.visible = false; parent.add(g); return g;
}
const bearHat = partyHat(0x5cc6c9, 0xffd34d, 0.24, 0.48, bearBody);
bearHat.position.set(-0.36, 2.5, 0.3); bearHat.rotation.set(0.15, 0, 0.5);   // jaunty, on the side of his head
const alienHat = partyHat(0xffd34d, 0x5cc6c9, 0.17, 0.36, alienBody);
alienHat.position.set(0, 1.42, 0.08); alienHat.rotation.x = 0.12;
const CONFETTI_COLORS = [0xff6b9a, 0xffd34d, 0x5cc6c9, 0x8f7cf0, 0xff9f45, 0x7bd389];
const confetti = Array.from({ length: 70 }, (_, i) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.06), new THREE.MeshBasicMaterial({ color: CONFETTI_COLORS[i % CONFETTI_COLORS.length], side: THREE.DoubleSide }));
  const r = (k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  m.userData = { x: -2.7 + r(1) * 4.6, z: 0.6 + r(2) * 1.4, delay: r(3) * 7, speed: 0.45 + r(4) * 0.35, spin: 2 + r(5) * 5, sway: r(6) * 6.28 };
  m.visible = false; scene.add(m); return m;
});
function updateConfetti(bdayT) {
  for (const c of confetti) {
    const u = c.userData, life = bdayT - u.delay;
    const y = 3.6 - life * u.speed;
    c.visible = bdayT < BDAY_LEN && life > 0 && y > 0.02;
    if (!c.visible) continue;
    c.position.set(u.x + Math.sin(life * 2 + u.sway) * 0.15, y, u.z);
    c.rotation.set(life * u.spin, life * u.spin * 0.7, life * 1.3);
  }
}
const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const BEAR_BEND = 0.5, BEAR_BEND_AT = new THREE.Vector3(0, 0.05, 0.85);   // Barry bends forward from his feet
const NOM_BEND = 0.38, NOM_BEND_AT = new THREE.Vector3(0, 0.02, 0.4);
const _pv = new THREE.Vector3(), _mq = new THREE.Quaternion(), _aq = new THREE.Quaternion(), _hq = new THREE.Quaternion();
/** Rotate/scale a body about a point (its feet) instead of its origin. */
const _yAxis = new THREE.Vector3(0, 1, 0), _gp = new THREE.Vector3(), _gq = new THREE.Quaternion(), _gq2 = new THREE.Quaternion(), _ge = new THREE.Euler(), _gm = new THREE.Matrix4();
function pivotAbout(obj, p) {
  _pv.copy(p).multiply(obj.scale).applyEuler(obj.rotation);
  obj.position.set(p.x - _pv.x, p.y - _pv.y, p.z - _pv.z);
}
/** A mug in the hands (hold), or set on its spot on the floor (k = 1). On the way, it rides down
 *  with the hands as they bend over, and lets go at the bottom. */
function placeMug(mug, arms, hold, floorSpot, k) {
  arms.updateMatrixWorld(true);
  floorSpot.getWorldPosition(_pv); arms.worldToLocal(_pv);              // the floor spot, seen from the hands
  floorSpot.getWorldQuaternion(_mq); arms.getWorldQuaternion(_aq); _mq.premultiply(_aq.invert());   // upright on the floor
  const g = smooth((k-.045)/.455);                                // reaches the floor at the bottom of the bend
  mug.position.set(hold[0] + (_pv.x - hold[0]) * g, hold[1] + (_pv.y - hold[1]) * g, hold[2] + (_pv.z - hold[2]) * g);
  // Keep a little clearance over the rim of the feet until touchdown.
  mug.position.y += (mug===bearMug ? .094 : .05)*Math.sin(Math.PI*g);
  _hq.setFromEuler(mug.rotation);
  mug.quaternion.copy(_hq.slerp(_mq, g));
}

function pose(t) {
  const W = direct(t); window.__W = W;
  // a pat: how long ago, and who
  const patAge = params.has('pat') ? +(params.get('pt') || 0.3) : (D.pat ? performance.now() / 1000 - D.pat.at : 99);
  const patWho = params.has('pat') ? params.get('pat') : (D.pat ? D.pat.who : null);
  const patB = patWho === 'B' && patAge < 1.6, patN = patWho === 'N' && patAge < 1.8, patG = patWho === 'G' && patAge < 1.6, patP = patWho === 'P' && patAge < 1.6;
  const squish = patB ? 0.1 * Math.sin(patAge * 13) * Math.exp(-patAge * 2.6) : 0;
  const now = today(), hour = now.getHours();
  const costume = costumeToday(now);
  const ghost = costume === 'ghost';
  const floatB = ghost ? booLift(W,'B') : 0, floatN = ghost ? booLift(W,'N') : 0;
  const sleepB = drowsy(t,W.sleep,0), sleepN = drowsy(t,Math.max(W.sleep,W.doze),.065);
  const waveLeanB = (D.barryJoin || params.has('wave')) ? greeting(W.waveT-1.2,3) : 0;
  const waveLeanN = greeting(W.waveT,3.2);
  const patLean = pulse(patAge,0,.22,.47,.94)-.36*pulse(patAge,.65,.91,1,1.34);
  const patSide = params.has('pat') ? 1 : D.pat?.side || 0;
  const quiet = W.idle && !W.party && !W.thanks && !W.chat && !W.jamIn && !W.croc && !W.pot && !W.scary &&
    !W.waveB && !W.waveN && !patB && !patN && !params.has('rest');
  // Match sip()'s start (3.2 seconds before wrap), including the release after wrap.
  const ageB = params.has('preview') ? (t+8)%9 : lastStart(t,BEAR_SIPS).since;
  const ageN = params.has('preview') ? (t+2.5)%7 : lastStart(t,ALIEN_SIPS).since;
  const coffee = !params.has('rest') && !W.jamIn && !W.chat && !W.toastRaise && !W.cheer;
  const sipB = drinking(ageB, Number(coffee && !W.bMug && !W.waveB));
  const sipN = drinking(ageN, Number(coffee && !W.nMug && !W.waveN));
  const hasHat = adjustable.has(costume);
  const clock = t%106;
  const cycle = Math.floor(t/106);
  const kind = params.get('moment') || (clock < 61 ? (cycle%2 ? 'tug' : 'copy') : (hasHat && cycle%2===0 ? 'fix' : 'pat'));
  const age = params.has('mt') ? +params.get('mt') : clock-(clock<61?34:74);
  const allowed = (kind==='copy' || (cast && (kind!=='fix' || hasHat))) && !params.has('solo') && !params.has('soloalien');
  const share = quiet && ageB>4.5 && ageN>4.5 && !params.has('preview');
  // Start a shared gesture only on its first beat. Ease out on interruption.
  if (age < 0 || age > 6 || !share) D.duetOn = false;
  else if (age < .55 && allowed) D.duetOn = true;
  const fade = (value, on) => (value || 0) + (Number(on)-(value || 0))*Math.min(1, W.dt*8);
  D.duetWeight = fade(D.duetWeight, !!D.duetOn);
  const shared = allowed ? (params.has('mt') ? 1 : D.duetWeight) : 0;
  const pair = duet(kind, age, shared);
  const waking = W.act==='story' ? W.actT-42.32 : W.act==='movie' ? W.actT-53.42 : -1;
  const offering = W.act==='croc' && W.croc>.99;
  const meet = offering ? contact('offer',W.actT-8.7,1) :
    waking>=0 ? contact('wake',waking,1) : contact(kind,age,shared);
  const nestle = smooth((Math.max(W.doze,W.sleep)-.57)/.43);
  const support = nestle*(1-W.sleep);
  const together = Math.max(meet.offer,meet.tug,meet.pat,meet.nudge);
  const looking = Math.max(meet.notice,meet.offer,meet.nudge);

  for (const [name,{hat,rest}] of adjustable) hat.rotation.z = rest + (name===costume ? .26*pair.crooked : 0);
  D.idleLife = fade(D.idleLife, quiet && !params.has('preview'));
  const idleLife = params.has('idleLife') ? 1 : D.idleLife;
  D.freeHands = fade(D.freeHands,ageB>4.5 && ageN>4.5);
  const life = idleGestures(t,idleLife*(1-shared)*(params.has('idleLife') ? 1 : D.freeHands));
  const weightB = idleLife*pulse(t%17,2,3.1,4.4,6);
  const weightN = idleLife*pulse(t%13,7,7.9,9.3,10.4);
  const hug = snuggle(t, smooth((W.croc-.95)/.05)*(1-meet.offer)*(1-W.sleep)*(1-W.watching)*(1-W.bookOut));
  const slumpB = pulse(W.wakeT,4.23,4.9,5,5.54);
  const slumpN = pulse(W.nomWakeT,4.25,4.77,4.95,5.62);
  const night = hour >= 18 || hour < 5, dark = hour >= 19 || hour < 6;
  // the beat (when jamming): a quick pulse on each beat, and a slow sway every two beats
  const sinceBeat = params.has('jam') ? (t % (60 / 112)) : (performance.now() - MUSIC.lastBeat) / 1000;
  const beat = Math.exp(-sinceBeat / 0.13) * W.jamIn;
  const sway = Math.sin(Math.PI * sinceBeat / (60 / MUSIC.bpm) + (D.swayFlip ? Math.PI : 0)) * W.jamIn * (D.jamSet === 'groove' ? 0.6 : 1);
  if (sinceBeat < D.lastSinceBeat) D.swayFlip = !D.swayFlip;   // a new beat
  const newBeat = sinceBeat < (D.lastSinceBeat ?? 1e9); D.lastSinceBeat = sinceBeat;
  if (newBeat) D.beatN = (D.beatN || 0) + 1;
  const beatPhase = Math.min(1, sinceBeat / (60 / MUSIC.bpm));          // 0 on the beat, 1 just before the next
  const gear = smooth(W.jamIn), gearSize = smooth(gear/.32);
  const drums = W.jamIn > 0.01 && W.jamSet !== 'party', strum = W.jamIn > 0.01 && W.jamSet === 'band';          // what the director says is happening
  const zz = smooth((W.sleep - 0.45) / 0.55);  // eyes closed / leaning: second half of falling asleep
  const bearDown = W.bMug, nomDown = W.nMug;   // 0 = mug in hand, 1 = on the floor (in between: bending to put it down / pick it up)
  // Bear: breathes; sips now and then; on birthdays he raises his mug for a toast.
  let bs = params.has('preview') ? sip(t, 9, 4.8) : sipAt(t, BEAR_SIPS);
  const munch = W.bowl > 0.9 && W.watching > 0.9 && W.scary < 0.1 ? smooth(Math.min(((W.movieT + 2) % 7) / 0.5, (1.6 - ((W.movieT + 2) % 7)) / 0.5)) : 0;
  bs = Math.max(bs * (1 - bearDown) * (1 - W.waveB), W.cheer * 0.6, W.toastRaise * 0.8, W.bookOut * 0.35, W.panOut * 0.4,
                W.bowl * 0.25 + 0.5 * munch, W.jamSet === 'party' ? W.jamIn * (0.22 + 0.3 * beat) : 0);   // book / popcorn bowl / tambourine held up
  const breath = 1 + .035*life.inhale - .029*life.sigh + (0.012 + 0.014 * zz) * Math.sin(t * (1.6 - 0.8 * zz));   // slower, deeper breaths when asleep
  const tall = 1 + 0.045 * W.stretch;          // stretching up tall
  const bSquash = 1 - .035*slumpB - .028*sipB.exhale - .035*waveLeanB - 0.09 * Math.sin(Math.PI * W.bMug);   // squashes down a little as he bends over
  bearBody.scale.set((1 + (breath - 1) * 0.5) / Math.sqrt(tall) / Math.sqrt(bSquash) * (1 + squish * 0.6), breath * tall * bSquash * (1 - squish), 1);
  bearBody.rotation.x = 0.07 * zz - 0.09 * W.stretch + BEAR_BEND * Math.sin(Math.PI * bearDown) ;   // nods asleep, leans back to stretch, bends to reach the floor
  bearBody.rotation.x += 0.05 * beat;   // head-bopping to the music
  bearBody.rotation.z = 0.045 * sway - 0.025 * zz + 0.05 * W.toastTurn + 0.03 * Math.sin(t * 5) * W.stretch * (1 - W.stretch);
  bearBody.rotation.z += 0.07 * booSway(W, 'B', t);   // swaying like a ghost while he moans
  if (!params.has('solo')) bear.rotation.y = -0.2 - 0.14 * W.toastTurn + 0.3 * W.watching;    // turns towards Nom for a toast, or to the TV
  if (!params.has('solo') && (!params.has('rest') || params.has('idleLife'))) {           // now and then he looks over at Nom (and back when Nom looks at him)
    const g = lastStart(t, GLANCES), own = lastStart(t, BARRY_LOOKS).since;
    const look = Math.max(g.i % 3 === 0 ? bump(g.since - 0.4, 1.8) : 0, bump(own, 2.4));
    bear.rotation.y -= 0.13 * look * (1 - zz) * (1 - W.watching) * (1 - W.stretch) * (1 - W.bookOut);
  }
  const bearStand = params.has('barrystand') ? +params.get('barrystand') :
    Math.max(W.nyeUp, W.wakeT>3.8 ? 1-smooth((W.wakeT-3.93)/.91) : smooth01(W.stretch*1.6));
  const landingB = pulse(W.wakeT,4.18,4.77,4.82,5.27);
  bearBody.scale.y *= 1-.046*landingB;
  bearBody.rotation.z += .046*landingB;
  bearBody.rotation.x += balance(bearStand,W.stretch) + sleepB.pitch + .09*slumpB
    - .055*sipB.swallow + .04*sipB.exhale + .05*pair.reach - (patB ? .07*patLean : 0);
  bearBody.rotation.z += .033*weightB + pair.barry + .105*pair.reach - waveLeanB + .026*sleepB.twitch
    - (patB ? .095*patSide*patLean : 0);
  if (!params.has('solo')) bear.rotation.y -= (kind==="fix" ? .07 : .28)*pair.notice;
  bearBody.rotation.x += .055*life.sigh + .067*life.rub + .062*looking;
  bearBody.rotation.z += .047*life.shift + .097*meet.pat + .055*meet.pull
    + .081*meet.accept + .07*meet.nudge - .052*support + .023*nestle;
  if (!params.has('solo')) bear.rotation.y -= .16*looking + .064*support;
  pivotAbout(bearBody, BEAR_BEND_AT);
  bearArms.rotation.x = -BEAR_ARM_LIFT * bs - .055*weightB - .032*sipB.swallow;
  bear.position.y = (cast ? cast.bear.stand(bearStand) : bearLegs.set(bearStand)) + .21*floatB + .16*W.nyeHopB;   // up on his feet for his stretch (or jumping for the New Year)
  bearBody.scale.y *= 1 - .07*W.nyeCrouch;
  bear.rotation.y -= .22*W.nyeHug;   // (turned to Nom, snuggled up against him)
  bearBody.rotation.z += .09*W.danceSway;   // (swaying in the lion dance)
  bearBlob.position.y = (.005 - bear.position.y) / bear.scale.y;   // (his shadow stays on the floor)
  UNIFORM.bearStand.value = bearStand;
  roomAbove(bear.position.y + (costumeClearance.get(costume) || 0));                                // (and the view eases back to keep his head in)
  const tapHit = W.jamSet === 'groove' ? ((D.beatN || 0) % 2 === 0) : true;
  if (cast) {
    cast.bear.arms(bearArms.rotation.x, W.stretch, W.waveB ? W.waveT : Infinity,
      drums && W.jamIn > .85, D.beatN || 0, tapHit ? smooth((beatPhase-.3)/.5) : 1, 1-bearDown, {adjust:weightB, reach:pair.reach});
  } else {
    bearPoses.show(bs);
    if (W.stretch > 0.06) {                       // arms up in a big Y
      bearPoses.meshes.forEach(m => (m.visible = false));
      bearStretch.showExtra(Math.min(BEAR_STRETCH.length - 1, Math.round(W.stretch * BEAR_STRETCH.length - 0.5)));
    } else bearStretch.meshes.forEach(m => (m.visible = false));
    if (W.waveB > 0.06 && W.stretch <= 0.06) {          // waving hello
      bearPoses.meshes.forEach(m => (m.visible = false));
      bearWave.showExtra(Math.floor(W.waveT * 4) % 2);
    } else bearWave.meshes.forEach(m => (m.visible = false));
    // bongos: a paw comes down on each beat (left, right, left…); half as often for a bass groove
    if (W.jamIn > 0.3 && drums && W.waveB <= 0.06 && (beatPhase > 0.3 || !tapHit)) {
      bearPoses.meshes.forEach(m => (m.visible = false));
      bearTap.showExtra((D.beatN || 0) % 2);
    } else bearTap.meshes.forEach(m => (m.visible = false));
  }
  bearMug.rotation.set((MUG_TILT + BEAR_ARM_LIFT * bs - (0.5 + MUG_TILT) * smooth((bs - 0.6) / 0.4)), 0, 0);
  // for a refill, Barry sets his mug down by Nom (and it stays there until he picks it up again)
  if (W.act==='refill' || W.pot > 0) D.bSide = 1;
  else if (bearDown < 0.02) D.bSide = 0;
  bearFloor.position.set(...lerp3([0, 0.24, 1.55], [-.67, .24, 1.48], D.bSide || 0)); bearFloor.position.y -= bear.position.y / bear.scale.y;   // (on the floor while he's up)
  placeMug(bearMug, bearArms, BEAR_MUG_HOLD, bearFloor, bearDown);
  // popcorn and tambourine ride in his paws, kept upright
  popcorn.visible = W.bowl > 0.01; popcorn.scale.setScalar(0.4 + 0.6 * W.bowl); popcorn.rotation.x = BEAR_ARM_LIFT * bs - 0.15;
  tambourine.visible = W.jamIn > 0.01 && W.jamSet === 'party'; tambourine.scale.setScalar(gearSize);
  tambourine.position.set(...BA([-.29*(1-gear),.55+.55*gear,1+.3*gear]));
  bongos.visible = drums; bongos.scale.setScalar(gearSize);
  bongos.position.set(.32*(1-gear),.32+.52*gear,1+.30*gear);
  bongos.rotation.x = .3-.36*(1-gear);
  tambourine.rotation.set(BEAR_ARM_LIFT * bs - 0.25, 0.2, 0.35 * beat * Math.sin(t * 40));
  // reading aloud: little mouth movements in bursts, like words
  const chatting = W.chat && W.chat.who === 'B' && W.chat.text && W.chat.lineT < W.chat.len - 0.5;
  const talk = (W.reading && W.pageT > 0.9 && W.pageT < 4.4) || chatting ? Math.max(0, Math.sin(t * 11)) * (0.5 + 0.5 * Math.sin(t * 2.3)) : 0;
  // coffee level: goes down a little with every sip, back up when Nom pours
  D.bLevel = Math.min(1, Math.max(0.22, (D.bLevel ?? 1) - (bs > 0.9 && W.toastRaise === 0 ? W.dt * 0.05 : 0) + (W.pourBarry > 0.6 ? W.dt * 0.4 : 0)));
  bearMug.userData.setLevel(D.bLevel);
  bearYawn.visible = W.yawn > 0.05 || talk > 0.15 || sipB.exhale > .12 || life.sigh>.13; bearMouthLine.visible = !bearYawn.visible;
  const mo = Math.max(W.yawn, .43*life.sigh, .47*sipB.exhale, 0.32 * talk, 0.45 * W.scary, 0.3 * munch * Math.max(0, Math.sin(t * 14)));
  if (W.scary > 0.3 || munch > 0.3) { bearYawn.visible = true; bearMouthLine.visible = false; }
  bearYawn.scale.set(0.075 * (0.6 + 0.4 * mo), 0.1 * mo, 0.04);

  // the pan: out in front at chest height, a little jerk up on each toss, the pancake up, over and back down
  pan.visible = W.panOut > 0.01;
  if (pan.visible) {
    const toss = W.flipK >= 0 ? pulse(W.flipU, 0, 0.08, 0.15, 0.3) : 0, catchDip = W.flipK >= 0 ? pulse(W.flipU, 0.85, 0.95, 1, 1.15) : 0;
    pan.position.set(...BA([0.05, 0.75 + 0.35 * W.panOut + 0.08 * toss - 0.04 * catchDip, 1.25 + 0.2 * W.panOut]));
    pan.scale.setScalar(smooth(W.panOut / 0.4));
    pan.rotation.set(BEAR_ARM_LIFT * bs + 0.25 - 0.25 * toss, 0.35, 0);   // (kept level, tipped towards us so the pancake shows)
    const u = W.flipU, n = W.flipK === FLIPS.length - 1 ? 2 : 1;
    pancake.visible = W.panT < FLIPS[FLIPS.length - 1] + FLIP_AIR + 0.4 || W.flipK >= 0;
    pancake.position.y = u >= 0 ? -0.005 + 0.9 * Math.sin(Math.PI * u) : -0.005;
    pancake.rotation.x = u >= 0 ? -Math.PI * 2 * n * smooth01(u) : 0;
  }
  // the plate on the floor: the day's pancakes pile up (from the first batch on)
  const pcakes = special() === 'pancake' || special() === 'pancakepizza' ? (D.pancakes || 0) : 0;
  panPlate.visible = pcakes > 0 && !tv.visible;
  panStack.forEach((c, i) => (c.visible = i < pcakes)); butter.position.y = 0.03 + pcakes * 0.036 + 0.01;
  lionHead.visible = W.danceUp > 0.02;
  if (lionHead.visible) { lionHead.scale.setScalar(1.55 * smooth(W.danceUp / 0.5)); lionHead.userData.jaw.rotation.x = 0.35 * Math.max(0, Math.sin(t * 9)); }
  // the book: appears from his lap, opens, and turns its pages
  book.visible = W.bookOut > 0.01;
  if (book.visible) {
    const lift = W.bookOut, pageReach = W.reading ? pulse(W.pageT,3.92,4.37,4.7,5) : 0;
    book.position.set(...BA([.23+.19*(1-W.bookOpen),.55+.58*lift,.96+.46*lift]));
    book.scale.setScalar(smooth(lift/.38));
    book.rotation.z = -.23*(1-lift) + .045*pageReach + .018*Math.sin(t*2.1)*W.bookOpen;
    book.rotation.x = BEAR_ARM_LIFT * bs - 0.15;           // kept upright while his arms lift
    const o = W.bookOpen;
    bookL.rotation.y = 0.22 * o; bookR.rotation.y = -0.22 * o - Math.PI * (1 - o);   // closed = right half folded over
    const k = W.page * 2;
    bookL.userData.face.material.map = PAGES[(k + 1) % PAGES.length];
    bookR.userData.face.material.map = PAGES[(k + 2) % PAGES.length];
    const ft = W.reading ? smooth((W.pageT - 4.2) / 0.7) : 0;              // the last 0.8 s of each page: turn it
    flip.visible = ft > 0 && ft < 1;
    flip.rotation.y = -0.22 - (Math.PI - 0.44) * ft;
    flipFront.material.map = PAGES[(k + 2) % PAGES.length]; flipBack.material.map = PAGES[(k + 3) % PAGES.length];
    if (ft >= 1 - 1e-6) bookR.userData.face.material.map = PAGES[(k + 4) % PAGES.length];
    for (const m of [bookL.userData.face.material, bookR.userData.face.material, flipFront.material, flipBack.material]) m.needsUpdate = true;
  }
  // chat bubbles: in the app they're drawn natively above the buddies (crisp text); here as a fallback
  const native = window.__sayHandler || (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.say);   // (the web app draws them as page bubbles)
  const lineKey = W.chat && W.chat.text && W.chat.lineT < W.chat.len - 0.25 ? W.chat.who + W.chat.text : null;
  if (native && lineKey !== D.saidKey) {
    D.saidKey = lineKey;
    if (lineKey) {
      bearBody.updateMatrixWorld(true); alienBody.updateMatrixWorld(true); camera.updateMatrixWorld();
      puedco.updateMatrixWorld(true);
      oompha.updateMatrixWorld(true);
      const head = W.chat.who === 'O' ? oomphaBody.localToWorld(_eyePos.set(0.25, 1.85, 0.3)) : W.chat.who === 'B' ? bearBody.localToWorld(_eyePos.set(-0.35, 2.7, 0.4)) : W.chat.who === 'P' ? puedcoBody.localToWorld(_eyePos.set(-0.2, 1.95, 0.2))
                 : alienBody.localToWorld(_eyePos.set(0.1, window.__WEB ? 2.6 : 1.62, 0.3));   // (web: above his ears, clear of Barry)
      head.project(camera);
      native.postMessage({ show: true, who: W.chat.who, text: W.chat.text,
                           x: (head.x + 1) / 2 * window.innerWidth, y: (head.y + 1) / 2 * window.innerHeight });
    } else native.postMessage({ show: false });
  }
  if (!native && W.chat && W.chat.text) {
    const c = W.chat, a = smooth(Math.min(c.lineT / 0.18, (c.len - c.lineT) / 0.3));
    chatBubble.visible = a > 0.01;
    const insp = c.who === 'O' && D.inspectAt != null;   // (Oompha's inspection: beside him, in the living room)
    const guest = c.who === 'P' || insp;   // (bubble up and to the left of the guest's head, the tail pointing down to him, wherever he's standing)
    chatBubble.material.map = chatTexture(c.who, c.text, c.who === 'B' || guest); chatBubble.material.opacity = a;
    const sz = 1.0 * (0.85 + 0.15 * smooth(c.lineT / 0.25));
    chatBubble.scale.set(1.7 * sz, 1.7 * sz * 300 / 640, 1);
    if (guest) {
      const head = c.who === 'P' ? puedcoBody.localToWorld(_eyePos.set(0, 1.95, 0.2)) : oomphaBody.localToWorld(_eyePos.set(0, 1.9, 0.3));
      const [tipX, tipY] = chatBubble.material.map.userData.tip;
      chatBubble.position.set(head.x - tipX * chatBubble.scale.x, head.y + 0.08 - tipY * chatBubble.scale.y, 1.6);
    } else chatBubble.position.set(c.who === 'O' ? 0.55 + camera.position.x - CAM_POS.x : -1.35, c.who === 'O' ? 2.55 : 2.42, 1.6);
  } else chatBubble.visible = false;
  // a speech bubble with the picture he's describing
  const bub = W.reading ? smooth(Math.min((W.pageT - 0.9) / 0.4, (4.3 - W.pageT) / 0.4)) : 0;
  bubble.visible = bub > 0.01;
  if (bubble.visible) {
    bubble.material.map = BUBBLES[(W.page + 1) % BUBBLES.length];
    bubble.position.set(-1.25, 2.5, 1.0);               // in the space above Nom, its tail pointing at Barry
    const sz = 0.7 * (0.7 + 0.3 * bub); bubble.scale.set(sz, sz, sz); bubble.material.opacity = bub;
  }
  const bFace = W.chat ? W.chat.bFace : 'normal';
  const happy = meet.accept>.46 || meet.press>.3 || patB || sipB.content>.35 || (W.jamIn > 0.5) || (bFace === 'happy' && !chatting) || (bs > 0.5 && W.cheer < 0.5 && W.bookOut < 0.5 && W.holdOut < 0.5) || W.waveB > 0.5 || W.party > 0.5 || W.nyeUp > 0.3 || W.nyeHug > 0.5 || W.thanks > 0.5 || W.yawn > 0.3 || W.stretch > 0.5;
  const ls = lastStart(t, BEAR_SIPS);
  const nodding = (hour >= 22 || hour < 2) && !params.has('preview') && !params.has('rest') && ls.i % 3 === 1 && ls.since > 1.0 && ls.since < 2.5;
  if (nodding) bearBody.rotation.x += 0.14 * smooth((ls.since - 1.0) / 0.5);   // dozing off mid-sip…
  if ((hour >= 22 || hour < 2) && ls.i % 3 === 1 && ls.since > 2.5 && ls.since < 2.9) bearBody.rotation.z += 0.05 * Math.sin((ls.since - 2.5) * 40);   // …and jolting awake
  const sleepy = !happy && (life.rub>.55 || life.sigh>.3 || sleepB.shut || zz > 0.5 || nodding || bFace === 'sleepy' || blinking(t, BLINKS_B));
  bearEyes.forEach((e, i) => {
    e.visible = !happy && !sleepy;
    // his eyes follow your pointer too (a small shift on his face)
    let ox = 0, oy = 0;
    if (watchingMouse() && W.sleep < 0.3 && e.visible) {
      camera.updateMatrixWorld(); bearBody.updateMatrixWorld(true);
      bearBody.localToWorld(_eyePos.set((i ? 1 : -1) * EYE.x, EYE.y, fz(EYE.x, EYE.y))).project(camera);
      const ex = (_eyePos.x + 1) / 2 * window.innerWidth, ey = (1 - _eyePos.y) / 2 * window.innerHeight;
      const dx = mouse.x - ex, dy = -(mouse.y - ey), d = Math.hypot(dx, dy) || 1, m = 0.035 * Math.min(1, d / 120);
      ox = dx / d * m; oy = dy / d * m;
    }
    if (bFace === 'wonder') { ox = 0.012 * (i ? 1 : -1); oy = 0.035; }   // gazing upwards
    if (W.watching > 0.5) { ox = 0.03; oy = W.scary > 0.3 ? 0.01 : -0.005; }   // watching the TV
    ox -= .04*looking; oy -= .032*(looking+support); ox -= .043*pair.notice; oy -= .02*pair.notice;
    const x = (i ? 1 : -1) * EYE.x + ox, y = EYE.y + oy;
    e.position.set(x, y, fz(Math.abs(x), y));
  });
  bearHappy.forEach(e => (e.visible = happy));
  bearSleepy.forEach(e => (e.visible = sleepy));
  updateSteam(t, isHot() ? 0 : (1 - bs) * (1 - bearDown) * (1 + 0.8 * W.holdOut));
  const headwear = costumeClearance.has(costume);
  bearHat.visible = alienHat.visible = W.hats && !headwear;
  // cocoa with a marshmallow in the evening, coffee the rest of the day
  const sp = special(), cocoa = night || sp === 'chocolate';   // (cocoa all day on Chocolate Day)
  M.coffee.color.setHex(cocoa ? 0x6b3f22 : C.coffee);
  const icedDay = isHot();   // a cold drink on a scorcher (no steam)
  bearMug.userData.marsh.visible = alienMug.userData.marsh.visible = cocoa && !icedDay;
  bearMug.userData.latte.visible = alienMug.userData.latte.visible = sp === 'coffee' && !cocoa && !icedDay;
  showDayProps(t, sp, W, costume);
  bearMug.userData.setCold(icedDay); alienMug.userData.setCold(icedDay);
  // the lamp after dark
  lamp.visible = dark;
  if (dark) { const fl = 0.95 + 0.05 * Math.sin(t * 3.1); lampLight.intensity = 1.8 * fl; lampGlow.material.opacity = 0.5 * fl; }
  // weather
  const rainy = isRainy(), hot = isHot(), cold = isCold();
  rain.forEach(d => { d.visible = rainy; if (!rainy) return; const u = d.userData, y = 3.4 - ((t * u.speed + u.off) % 3.6); d.position.set(u.x + y * 0.12, y, u.z); });
  bearSunnies.visible = hot && W.sleep < 0.5; nomSunnies.forEach(l => (l.visible = hot && W.sleep < 0.5)); nomBridge.visible = hot && W.sleep < 0.5;
  // the festive season: Santa hats (December only), the tree (1 Dec - 6 Jan), and presents on Christmas Day
  const festive = isFestive(now);
  bearSanta.visible = santaSeason(now) && !W.hats && !headwear;
  nomSanta.visible = costume === 'santa' || bearSanta.visible;
  pigSanta.visible = false; PIG_SWEATER.value = festive || params.has('sweater') ? 1 : 0;   // (on Santa Nom days Barry's a reindeer instead)
  // Cold weather must not put a second wrap over a collar, sheet or uniform.
  const winterWrap = !['traveller','santa','ghost','captain','mummy'].includes(costume);
  bearScarf.visible = winterWrap && !!(cold || (festive && D.giftScarf));
  bearScarf.scale.setScalar(1); if (W.presentsT < 4) bearScarf.scale.setScalar(Math.max(0.01, smooth((W.presentsT - 2.5) / 0.6)));
  nomScarf.visible = cold && winterWrap;
  gregSanta.visible = !['pirate','witch','traveller'].includes(costume) && !!(santaSeason(now) && (D.giftHat || params.has("gifthat")));
  tree.visible = festive && !tv.visible;
  tree.position.set(...(W.visitT < visitLen() ? [1.72, 0, -0.15] : [1.4, 0, 1.45]));   // (stepped aside for Puedco)
  if (tree.visible) treeLights.forEach((b, i) => b.material.color.copy(b.userData.col).multiplyScalar(0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7))));
  const xmas = now.getMonth() === 11 && now.getDate() === 25;
  gifts.forEach((g, i) => {
    const openAt = i === 0 ? 2.5 : 5.5, since = isFinite(W.presentsT) ? W.presentsT - openAt : -1;
    g.visible = tree.visible && xmas && (isFinite(W.presentsT) ? since < 1.2 : !giftsOpened());   // (once opened they stay gone)
    if (!g.visible) return;
    g.userData.lid.position.y = g.userData.lidY + (since > 0 ? since * 1.6 : 0); g.userData.lid.rotation.z = since > 0 ? since * 4 : 0;
    g.scale.setScalar(since > 0.3 ? Math.max(0.01, 1 - (since - 0.3) / 0.6) : 1);
  });
  // hearts for pats
  hearts.forEach((h, i) => {
    const age = patAge - i * 0.18; h.visible = (patB || patN || patG || patP) && age > 0 && age < 1.4;
    if (!h.visible) return;
    const head = patWho === 'B' ? bearBody.localToWorld(_zp.set(0.2 * (i - 1), 2.7, 0.5)) : patWho === 'N' ? alienBody.localToWorld(_zp.set(0.15 * (i - 1), 1.7, 0.3))
      : patWho === 'P' ? puedcoBody.localToWorld(_zp.set(0.15 * (i - 1), 1.95, 0.3)) : croc.localToWorld(_zp.set(0.3, 0.6, 0.1));
    h.position.set(head.x + 0.12 * Math.sin(age * 5 + i), head.y + age * 0.5, head.z + 0.2);
    const sz = 0.2 * Math.min(1, age / 0.15); h.scale.set(sz, sz, sz); h.material.opacity = Math.min(1, (1.4 - age) / 0.4);
  });
  // New Year fireworks
  fireworks.forEach((f, i) => {
    f.visible = W.midnight || (ceo.visible && D.ceoEndAt != null && t - D.ceoEndAt < 12);   // (and for Oompha's verdict)
    if (!f.visible) return;
    const burst = Math.floor(i / 16), period = 2.4, phase = (t + burst * 0.8) % period, n = Math.floor((t + burst * 0.8) / period);
    const r = (k) => { const x = Math.sin((n * 7 + burst) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    const a = (i % 16) / 16 * Math.PI * 2, sp = 0.6 + 0.3 * r(3);
    const left = (burst + n) % 2 === 0, cx = left ? -2.5 + r(1) * 0.7 : 0.95 + r(1) * 0.35;   // in the open sky either side of them
    f.position.set(cx + Math.cos(a) * sp * phase, (left ? 2.05 : 1.85) + r(2) * 0.6 + Math.sin(a) * sp * phase - 0.25 * phase * phase, 0.4);
    f.material.color.setHSL(r(4), 0.85, 0.55); f.material.opacity = Math.min(1, phase / 0.08) * Math.max(0, 1 - phase / 1.6);
    f.material.rotation = a + phase * 3;
    const sz = 0.15 * (1 - phase / 2.4); f.scale.set(sz, sz, sz);
  });
  // maracas in Nom's paws, shaken on the beat
  uke.visible = strum; uke.scale.setScalar(1.45*gearSize);
  uke.position.set(.2-.26*(1-gear),.17+.35*gear,.49+.13*gear);
  uke.rotation.z = -.45 + .03*beat - .65*(1-gear);
  maracas.forEach((m, i) => { m.visible = W.jamIn > 0.01 && W.jamSet !== 'band' && (W.jamSet === 'party' || i === 1); const ready = smooth((W.jamIn-.12*i)/.88);
    m.position.set(...UA([(i?1:-1)*(.41-.11*ready),.18+.32*ready,.5]));
    m.scale.setScalar(smooth(ready/.32)); m.rotation.x = 0.5 * beat * Math.sin(t * 36 + i * 2); });
  // musical notes drift up on the beats
  if (newBeat && W.jamIn > 0.5) { const n = notes[(D.noteI = ((D.noteI || 0) + 1) % notes.length)]; n.userData.born = t; n.userData.x = -1.6 + Math.random() * 2.0; }
  notes.forEach(n => {
    const age = t - n.userData.born; n.visible = age >= 0 && age < 2.2 && W.jamIn > 0.01;
    if (!n.visible) return;
    n.position.set(n.userData.x + 0.15 * Math.sin(age * 3), 1.6 + age * 0.55, 1.4);
    const sz = 0.26 * (0.8 + 0.2 * Math.sin(age * 6)); n.scale.set(sz, sz, sz);
    n.material.opacity = Math.min(1, age / 0.2, (2.2 - age) / 0.5);
  });
  // the TV: flickering colours from the movie (a red flash at the scary bit)
  tv.visible = W.tvOn > 0.001 || (W.movieT < ACT_LEN.movie && W.movieT > 2.5 && W.movieT < 57);
  if (tv.visible) {
    const scene_ = Math.floor(t / 1.7), r = (k) => { const x = Math.sin(scene_ * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    const col = new THREE.Color().setHSL(0.5 + 0.25 * r(1), 0.6, 0.55 + 0.15 * r(2));
    if (W.scary > 0.2) col.lerp(new THREE.Color(Math.sin(t * 18) > 0 ? 0xff3b2f : 0x220000), W.scary);
    const fl = (0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7)) * W.tvOn;
    tvScreenMat.color.copy(col).multiplyScalar(fl);
    tvGlow.material.color.copy(col); tvGlow.material.opacity = 0.55 * fl;
    tvLight.color.copy(col); tvLight.intensity = 3.0 * fl;
  }
  // a piece of popcorn tossed over to Nom now and then (Nom catches it)
  const tossT = W.bowl > 0.9 && W.watching > 0.9 && W.scary < 0.1 ? ((W.movieT + 5) % 5) : 9;
  flyKernel.visible = tossT < 0.9; D.kernelCatch = tossT > 0.45 && tossT < 1.3;
  if (flyKernel.visible) {
    bearBody.updateMatrixWorld(true); alienBody.updateMatrixWorld(true);
    popcorn.getWorldPosition(_s1); _s1.y += 0.15;
    alienBody.localToWorld(_s2.set(0, 0.9, 0.45));
    const u = tossT / 0.9;
    flyKernel.position.lerpVectors(_s1, _s2, u); flyKernel.position.y += Math.sin(Math.PI * u) * 0.45;
    flyKernel.rotation.set(t * 9, t * 7, 0);
  }
  // Halloween week: the jack-o'-lantern (lit after dark); bats flit about on the 31st
  const mon = now.getMonth(), day = now.getDate(), hr = now.getHours();
  const halloween = params.has('halloween') || (mon === 9 && day >= 24);
  pumpkin.visible = halloween && !tv.visible;
  // a different costume each day of Halloween week
  for (const k in COSTUME) COSTUME[k].forEach(o => (o.visible = k === costume));
  const wrapped = cast && costume === 'mummy';
  if (wrapped) for (const wrap of classicWraps) wrap.visible = false;
  UNIFORM.wrap.value = wrapped ? 1 : 0;

  const captain = costume === 'captain', santa = costume === 'santa';
  if (santa) {
    const swing = .1*W.stretch + .16*W.waveB + .23*W.jamIn;
    bellPivot.rotation.z = -bearBody.rotation.z + swing*Math.sin(7*t);
  }
  if (costume === 'traveller') {
    const swing = .08 + .15*W.waveN + .1*W.nomStretch + .2*W.jamIn;
    tassels.forEach((pivot, i) => { pivot.rotation.z = .66 + swing*Math.sin(5*t + i); });
  }
  if ((captain || santa || wrapped) && !uniformPatched) { patchUniforms(); uniformPatched = true; }
  if ((captain || santa) && uniformQueue.length) uniformQueue.shift()();
  UNIFORM.on.value = captain ? 1 : 0; UNIFORM.nomOn.value = captain || santa ? 1 : 0; UNIFORM.santa.value = santa ? 1 : 0;
  { const tg = params.has('tug') ? +params.get('tug') : lastStart(t, TUG_TIMES).since;      // the tug: down sharply, then it settles back
    UNIFORM.tug.value = captain && !params.has('rest') || params.has('tug') ? 0.07 * (tg < 0.25 ? smooth(tg / 0.25) : Math.max(0, 1 - (tg - 0.25) / 0.9)) * (tg < 1.15 ? 1 : 0) : 0; }
  bearMug.userData.setTea(captain);
  if (captain && window.__stars) { const st = window.__stars, p = st.geometry.attributes.position, b = st.userData.base;
    for (let i = 0; i < p.count; i++) { let x = b[i * 3] - t * 0.05 * (1 + (i % 3) * 0.4); x = ((x + 4) % 8 + 8) % 8 - 4; p.setX(i, x); }
    p.needsUpdate = true; st.material.opacity = 0.75 + 0.15 * Math.sin(t * 1.7); }
  vampire.children.forEach(c => { if (c.geometry.type === 'ConeGeometry') c.visible = !bearYawn.visible; });   // fangs tuck away for a yawn
  batWings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (0.35 + 0.18 * Math.sin(t * 2.2)); });
  if (halloween) {
    const lit = params.has('night') || hr >= 18 || hr < 6;
    const flick = lit ? 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3) : 0;
    pumpkinFace.forEach(f => (f.material = lit ? pumpkinGlow : pumpkinDark));
    pumpkin.userData.glow.material.opacity = 0.55 * flick;
  }
  const batsOut = params.has('halloween') || (mon === 9 && day === 31);
  bats.forEach((b, i) => {
    const cyc = (t * 0.07 + i * 0.5) % 1;                       // a pass every ~14 s, then gone for a while
    b.visible = batsOut && cyc < 0.35;
    if (!b.visible) return;
    const u = cyc / 0.35;
    b.position.set(-2.4 + u * 4.6, 2.3 + 0.35 * Math.sin(u * 9 + i) + i * 0.25, 0.9 + 0.3 * i);
    const flap = Math.sin(t * 22 + i) * 0.7;
    b.userData[-1].rotation.y = flap; b.userData[1].rotation.y = -flap;
  });
  updateConfetti(W.bdayT);
  bearBody.updateMatrixWorld(true); alienBody.updateMatrixWorld(true);
  updateZs(bearZs, bearBody.localToWorld(_zp.set(0.8, 2.05, 0.6)), t, zz, 0.95);
  updateZs(alienZs, alienBody.localToWorld(_zp.set(0.3, 1.45, 0.3)), t + 1.7, Math.max(zz, smooth((W.doze - 0.6) / 0.4)), 0.75);

  // Alien: sways, hops every 5 s, drinks every 7 s, blinks, glances over at the bear.
  let us = params.has('preview') ? sip(t, 7, 6.3) : sipAt(t, ALIEN_SIPS);
  const drink = us * (1 - nomDown) * (1 - W.waveN);
  us = Math.max(drink, W.cheer * 0.7, W.toastRaise * 0.85, 0.5 * Math.max(W.pourBarry, W.pourNom), W.jamSet !== 'band' ? W.jamIn * (0.15 + (W.jamSet === 'groove' ? 0.25 : 0.45) * beat) : 0);   // lifts the pot a little to pour
  // how long since its last sip began (for the contented "mmm" afterwards)
  const sinceSip = ageN;
  const afterSip = !params.has('rest') && sinceSip > 0.5 && sinceSip < 7.5;          // mouth closed from the moment the cup reaches it
  // an occasional mood, never during or just after a sip
  let mood = params.get('expr') || null, moodT = 1.5;
  if (!mood && (params.has('idleLife') || (!params.has('preview') && !params.has('rest')))) {
    const m = lastStart(t, MOOD_TIMES);
    if (m.since < 3.6 && us === 0 && !afterSip) { mood = MOODS[m.i % MOODS.length]; moodT = m.since; }
  }
  if (mood === 'content') mood = null;
  if (W.jamIn > 0 || W.sleep > 0.05 || W.nomYawn > 0 || W.croc > 0 || W.toastTurn > 0 || W.bookOut > 0 || W.pot > 0 || W.waveN > 0) mood = null;
  const cuddle = meet.offer<.2 && W.croc > 0.95 && W.sleep < 0.3 && W.bookOut < 0.5 && W.watching < 0.5;     // awake and hugging the crocodile
  const nz = Math.max(zz, W.doze);                   // asleep, or dozing off during the story
  if (W.party > 0.3 || W.thanks > 0.3) { mood = 'giggle'; moodT = (W.thanks > 0.3 ? t : W.bdayT) % 3.6; }   // giggly on birthdays
  const nFace = W.chat ? W.chat.nFace : null;
  if (patN && !W.chat) { mood = 'giggle'; moodT = 0.4 + patAge; }
  if (nFace) { mood = { curious: 'curious', wonder: 'curious', giggle: 'giggle', sleepy: 'sleepy', groan: 'sleepy' }[nFace] || null; moodT = 1.5 + (nFace === 'giggle' ? W.chat.lineT % 1.8 : 0); }
  const nomTalking = W.chat && W.chat.who === 'N' && W.chat.text && W.chat.lineT < W.chat.len - 0.5;
  const ease = mood ? smooth(Math.min(moodT / 0.4, (3.6 - moodT) / 0.4)) : 0;   // fade in and out

  const pickup = gregFetch(params.has('greg') ? 0 : W.croc || W.pot);
  // he gets up on his feet for a big stretch too (ahead of his arms going up), and up on tiptoes at the top of it
  const tiptoe = 0.05 * smooth01((W.nomStretch - 0.75) / 0.25);
  pickup.stand = W.nomFree * Math.max(W.nyeUp, W.nomWakeT>4 ? 1-smooth((W.nomWakeT-4.03)/.73) : smooth01(W.nomStretch*1.6));
  UNIFORM.stand.value = pickup.stand; placeBuckle(smooth01((pickup.stand - 0.2) / 0.6));
  alien.position.y = 0;
  alien.position.y += (cast ? cast.alien.stand(pickup.stand) : nomLegs.set(pickup.stand)) + tiptoe;
  if (mood === 'giggle') alien.position.y += Math.abs(Math.sin(moodT * 16)) * 0.035 * ease;   // little giggly bounce
  const fx = W.chat && W.chat.fx;
  if (fx === 'hiccup' && /hic/.test(W.chat.text) && W.chat.lineT < 0.35) alien.position.y += 0.09 * Math.sin(Math.PI * W.chat.lineT / 0.35);   // hic!
  if (patN) alien.position.y += 0.05 * Math.abs(Math.sin(patAge * 9)) * Math.exp(-patAge * 1.5);
  alien.position.y += .145*floatN + 0.07 * beat + .24*W.nyeHopN*W.nomFree;   // (and jumping for the New Year)
  if (special() === 'coffee' && pickup.stand < 0.05) alien.position.y += 0.06 * (1 - W.sleep) * pulse(t % 23, 0, 0.3, 2.6, 3) * Math.abs(Math.sin(t * 9));   // (Coffee Day: little bursts of very bouncy Nom)                                                              // bouncing to the beat
  let tilt = params.has('rest') ? 0 : 0.035 * Math.sin(t * 1.3);
  if (mood === 'curious') tilt += 0.14 * ease;                  // head tilt
  if (mood === 'sleepy') tilt += 0.07 * ease * Math.sin(moodT * 1.2);   // slow, dozy sway
  if (cuddle && W.watching < 0.5) tilt += 0.09 * Math.sin(t * 2.2);
  tilt += 0.06 * sway + 0.03 * Math.sin(t * 34) * W.scary;   // dancing / shivering at the scary bit
  if (nFace === 'groan') tilt += 0.05 * Math.sin(t * 9) * Math.max(0, 1 - W.chat.lineT / 1.2);   // a little head shake              // rocking the crocodile side to side
  tilt -= 0.07 * W.toastTurn + 0.12 * W.pourBarry + 0.13 * W.nyeHug;   // (snuggled up against Barry for the fireworks)            // leans in for a toast, or to pour for Barry
  if (W.waveN > 0) tilt += 0.022 * Math.sin(W.waveT * 9) * W.waveN;   // wiggles as it waves
  tilt += .134*life.wonder - .066*meet.tug - .085*meet.offer + .058*meet.rouse;
  tilt += pickup.lean + pair.nom - .06*pair.look + .072*pair.away + .036*weightN + waveLeanN
    + .068*hug.nuzzle - (patN ? .11*patSide*patLean : 0);
  tilt -= .052*pulse(W.nomWakeT,4.22,4.66,4.72,5.2);
  alienBody.rotation.z = tilt * (1 - nz) - 0.205 * nz + .038*meet.tap + .024*sleepN.twitch;   // asleep: leans over onto Barry
  { const k = booSway(W, 'N', t); alienBody.rotation.z += 0.09 * k; alien.position.y += 0.05 * Math.abs(k); }   // floaty ghost wobble
  alienBody.rotation.z -= .1*W.danceSway;   // (swaying in the lion dance)
  alienTwist.rotation.y = pickup.turn + .43*W.pourBarry;
  if (!params.has('soloalien')) alien.rotation.y = 0.3 * W.toastTurn + 0.35 * W.watching + .42*meet.offer + .24*meet.tug + .22*pair.look - .23*pair.away;
  const nomTall = 1 + 0.06 * W.nomYawn + .012*nz*Math.sin(.95*t);
  const nSquash = (1 - .07*W.nyeCrouch - .045*pulse(W.nomWakeT,4.27,4.66,4.72,5.18) - .077*meet.press - .058*meet.tap + .041*meet.rouse - .06*slumpN - .04*sipN.exhale - .045*hug.squeeze - (patN ? .08*patLean : 0) - 0.09 * Math.sin(Math.PI * W.nMug)) * (1 - 0.07 * pickup.plop);
  alienBody.scale.set(1 / Math.sqrt(nomTall * nSquash), nomTall * nSquash, 1);
  if (D.alienX === undefined) D.alienX = alien.position.x;
  alien.position.x = D.alienX + .10*nz + .062*meet.tug + .092*meet.offer;
  // his soft ears lag behind his head and wobble back: a little spring for each way they bend, pushed by how his head accelerates
  { const E = D.ears || (D.ears = { x: 0, v: 0, s: 0, sv: 0, hx: null }), dt = Math.min(W.dt || 0, 0.05);
    const hx = alien.position.x + 1.6 * Math.sin(alienBody.rotation.z), hy = alien.position.y;
    if (E.hx === null || params.has('rest')) Object.assign(E, { hx, hy, vx: 0, vy: 0, x: 0, v: 0, s: 0, sv: 0 });
    else if (dt > 0) {
      const vx = (hx - E.hx) / dt, vy = (hy - E.hy) / dt, ax = (vx - E.vx) / dt, ay = (vy - E.vy) / dt;
      Object.assign(E, { hx, hy, vx, vy });
      const w = 2 * Math.PI * 2.0, c = 2 * 0.18 * w, n = 4, h = dt / n;   // soft: about two wobbles a second, settling in about a second
      for (let i = 0; i < n; i++) {
        E.v += (-w * w * E.x - c * E.v - 4.5 * ax) * h; E.x += E.v * h;
        E.sv += (-w * w * E.s - c * E.sv + 4.5 * ay) * h; E.s += E.sv * h;
      }
      E.x = Math.max(-0.4, Math.min(0.4, E.x)); E.s = Math.max(-0.4, Math.min(0.4, E.s));
    }
    EAR.value.set(0.12 * Math.tanh(E.x / 0.12), 0.1 * Math.tanh(E.s / 0.1), 0); }   // never more than a soft flop
  if (params.has('ears')) { const [ex, es] = params.get('ears').split(',').map(Number); EAR.value.set(ex, es, 0); }   // (test stills: ?ears=sideways,splay)
  // bending down for the mug, and leaning down to pick up Greg or the pot from behind him
  alienBody.rotation.x = NOM_BEND * Math.sin(Math.PI * nomDown) + .155 * pickup.grab;
  if (fx === 'sneeze' && W.chat.line === 0) alienBody.rotation.x -= 0.14 * smooth(W.chat.lineT / W.chat.len);            // ah… ah…
  if (fx === 'sneeze' && W.chat.line === 1) alienBody.rotation.x += 0.2 * Math.exp(-W.chat.lineT * 4) - 0.14 * Math.exp(-W.chat.lineT * 12);   // ACHOO!
  alienBody.rotation.x += balance(pickup.stand,W.nomStretch) + sleepN.pitch + .10*slumpN
    - .072*sipN.swallow + .045*sipN.exhale + .105*hug.lift - (patN ? .065*patLean : 0);
  pivotAbout(alienBody, NOM_BEND_AT);
  if (!cast) alienBody.position.y -= .071*pickup.grab;   // keep his seat down during the reach
  if (cast) cast.alien.seatedTurn(pickup, alienBody, alienTwist);

  // while he's up, his arms come up a little: sitting, his paws rest on his thighs and are melted into them in the sculpt,
  // so with the legs swung down they'd fuse; held out, they're clear (test other heights with ?standarms=)
  const STAND_ARMS = params.has('standarms') ? +params.get('standarms') : 0.5;
  us = Math.max(us, .51*pickup.carry, STAND_ARMS * pickup.stand);   // arms out to pick Greg (or the pot) up, and round him to carry him
  alienArms.rotation.x = -ALIEN_ARM_LIFT * us - .064*weightN - .034*sipN.swallow;
  if (cast) {
    cast.alien.arms(alienArms.rotation.x, W.nomStretch, W.waveN ? W.waveT : Infinity,
      strum && W.jamIn > .85, D.beatN || 0, beatPhase, 1-nomDown, {adjust:weightN, hug, pickup});
    // Stuffed tail trails changes in the lift. Greg has no independent actions.
    cast.toy.sway(.24*hug.tail + .1*hug.nuzzle + .14*pickup.carry + .11*meet.offer + (patG ? .16 * Math.sin(patAge*12) * Math.exp(-patAge*2) : 0));
  } else {
    alienPoses.show(us);
    if (W.nomStretch > 0.06) {                    // arms up for a big yawn
      alienPoses.meshes.forEach(m => (m.visible = false));
      nomStretch.showExtra(Math.min(NOM_STRETCH.length - 1, Math.round(W.nomStretch * NOM_STRETCH.length - 0.5)));
    } else nomStretch.meshes.forEach(m => (m.visible = false));
    if (W.waveN > 0.06 && W.nomStretch <= 0.06) {        // waving hello
      alienPoses.meshes.forEach(m => (m.visible = false));
      nomWave.showExtra(Math.floor(W.waveT * 4) % 2);
    } else nomWave.meshes.forEach(m => (m.visible = false));
    if (W.jamIn > 0.3 && strum && W.waveN <= 0.06) {     // strumming: down on the beat, up on the off-beat
      alienPoses.meshes.forEach(m => (m.visible = false));
      nomStrum.showExtra(beatPhase < 0.5 ? 0 : 1);
    } else nomStrum.meshes.forEach(m => (m.visible = false));
  }
  alienMug.rotation.set((MUG_TILT + ALIEN_ARM_LIFT * us - (0.4 + MUG_TILT) * smooth((us - 0.6) / 0.4)), 0, 0);
  // Choose the clear side as the mug goes down and keep it there until lifted.
  if (nomDown < .5 || params.has('croc') || D.gregCup == null)
    D.gregCup = !!(W.croc || D.wantCroc || params.has('croc') || W.sleep > .02 || W.presentsT < 100);
  const mugSide = D.gregCup ? GREG_MUG_SPOT : NOM_SIDE;
  const sideAmount = D.gregCup || D.crocSide ? 1 : W.jamSet==='band' ? smooth(W.jamIn*3) : 0;
  nomFloor.position.set(...(W.act==='refill' ? REFILL_MUG_SPOT : lerp3(NOM_FLOOR,mugSide,sideAmount)));
  const nomUp = Math.max(0, alien.position.y);                    // how far he's off the floor (standing, hopping, bouncing)
  nomFloor.position.y -= nomUp / alien.scale.y;                   // and stays on the floor while he's up
  { // his soft shadow stays on the floor when he gets up or hops (it's attached to him), a little smaller and fainter the higher he is
    const up = nomUp;
    nomBlob.position.y = (0.005 - up) / alien.scale.y;
    nomBlob.scale.setScalar(1 / (1 + 1.5 * up)); nomBlob.material.opacity = 1 / (1 + 4 * up);
  }
  D.crocSide = (W.croc > 0 || D.wantCroc || D.stretchSoon || (W.jamIn > 0 && W.jamSet === 'band')) ? 1 : (nomDown < 0.5 ? 0 : (D.crocSide || 0));   // mug stays to the side until picked up
  // Keep the seat planted. The hands bring the spout over the mug
  // before tipping, then roll it upright before drawing the pot back.
  pot.visible = W.pot > 0;
  if (pot.visible) {
    const pour = Math.max(W.pourBarry,W.pourNom);
    const tip = smooth((pour-.38)/.62);
    pot.rotation.set(-alienArms.rotation.x,-1.83*smooth(W.pourNom*1.7),-.96*tip);
    pot.position.set(...UA([0,.52,.64]));
    if (pickup.held<1) {
      const away = alien.localToWorld(_s1.set(...POT_AWAY));
      pot.position.lerp(alienArms.worldToLocal(away),1-pickup.held);
      pot.position.z += .33*Math.sin(Math.PI*pickup.held);
    }
    if (pour>0) {
      const target = W.pourBarry ? bearFloor : nomFloor;
      target.getWorldPosition(_s2);
      _s2.y += W.pourBarry ? .42 : .375;
      pot.userData.tip.getWorldPosition(_s1);
      alienArms.worldToLocal(_s2); alienArms.worldToLocal(_s1);
      pot.position.addScaledVector(_s2.sub(_s1),smooth(pour/.78));
    }
  }
  alienBody.updateMatrixWorld(true);
  placeMug(alienMug, alienArms, ALIEN_MUG_HOLD, nomFloor, nomDown);

  D.nLevel = Math.min(1, Math.max(0.22, (D.nLevel ?? 1) - (us > 0.9 && W.toastRaise === 0 ? W.dt * 0.06 : 0) + (W.pourNom > 0.6 ? W.dt * 0.4 : 0)));
  alienMug.userData.setLevel(D.nLevel);
  stream.visible = false;
  if (pot.visible) {
    alienBody.updateMatrixWorld(true); bear.updateMatrixWorld(true);
    if (W.pourBarry > 0.6) pourStream(pot.userData.tip, bearMug.userData.top, t,W.pourBarry);
    if (W.pourNom > 0.6) pourStream(pot.userData.tip, alienMug.userData.top, t,W.pourNom);
  }

  // Puedco: hops in from the right, sits beside Barry, and hops away again at the end of his visit
  if (!params.has('puedco') && !params.has('pigsize')) {
    const vt = W.visitT;
    puedco.visible = vt < visitLen(); pigNotes.forEach(n => (n.visible = false));
    if (puedco.visible) {
      const inK = smooth(Math.min(1, vt / PIG_IN)), outK = smooth(Math.max(0, (vt - (visitLen() - PIG_OUT)) / PIG_OUT)), away = Math.max(1 - inK, outK);
      const moving = (vt < PIG_IN || vt > visitLen() - PIG_OUT) ? 1 : 0;
      puedco.scale.setScalar(PIG_SCALE);
      // on movie night he toddles round to sit on the floor in front, between them, where everyone can still see the TV
      const mv = smooth(W.watching), mvMove = W.watching > 0.02 && W.watching < 0.98 ? 1 : 0;
      puedco.position.set(PIG_SPOT[0] + (MOVIE_SPOT[0] - PIG_SPOT[0]) * mv + 2.2 * away, Math.abs(Math.sin(t * 7)) * 0.06 * Math.max(moving, mvMove),
                          PIG_SPOT[2] + (MOVIE_SPOT[2] - PIG_SPOT[2]) * mv);   // (little bobs as he walks)
      // up on his feet to walk in and out, and for a stretch; legs stepping in turn while he walks
      // clumsy: on the way in a foot catches, he pitches forward and wobbles, hoisting his bubble tea up high to save it, and rights himself
      const trip = D.visitStart != null || params.has('pigtrip') ? pulse(vt, 1.7, 1.95, 2.3, 2.95) : 0;
      const pigStand = Math.max(smooth01(Math.max(W.stretch, W.nomStretch) * 1.6), smooth01(Math.min(vt, visitLen() - vt) < PIG_IN + 0.6 ? 1 : 0), mvMove);
      const step = 0.45 * Math.max(moving, mvMove) * (1 - trip);   // (legs stepping in turn while he walks)
      if (cast) puedco.position.y += cast.pig.stand(pigStand, step * Math.sin(t * 7 + Math.PI) - 0.35 * trip, step * Math.sin(t * 7) + 0.2 * trip) * puedco.scale.y;
      // standing, the rig moves his body forward (so his feet stay put): his eyes, his tea-holding arms and the cup ride along
      // (they're on puedcoBody, not on the rig, and were left behind inside his head and tee while he walked)
      if (cast) { const dz = cast.pig.model.position.z;
        for (const o of [...pigEyes, ...pigHoldArms, pigTeaPivot]) { o.userData.z0 ??= o.position.z; o.position.z = o.userData.z0 + dz; } }
      else {
        puedco.position.y += pigLegs.set(pigStand);
        pigLegs.bones.forEach((b, i) => (b.rotation.x += step * Math.sin(t * 7 + i * Math.PI)));
      }
      puedcoBlob.position.y = -puedco.position.y / puedco.scale.y;   // (his shadow stays on the floor)
      puedco.rotation.set(0.05 * Math.sin(vt * 7) * moving, -0.5 + (outK > 0 ? 1.3 : -1.0) * smooth(Math.min(1, away * 3)) * moving, 0.04 * Math.sin(t * 0.9));
      // joining in: a big stretch with the others, a wave hello, cheers for a toast, bopping to the music, turning to watch
      // a film or listen to a story, and nodding off when they do
      const stretch = Math.max(W.stretch, W.nomStretch), beat = W.jamIn * Math.max(0, Math.sin(t * Math.PI * 2 * (MUSIC.bpm || 110) / 60));
      const wave = Math.max(W.waveN, W.waveB), cheer = Math.max(W.toastRaise, W.cheer, W.party > 0.5 ? 0.6 : 0);
      knitMotion.value.set(.93*stretch+.43*wave+.39*cheer+.2*W.jamIn,.84*wave+.33*beat);
      const up = Math.max(stretch * 1.7, cheer * 1.2), dance = W.jamIn * 0.35 * Math.sin(t * 5);
      // the bubble tea: held whenever his paws aren't busy, set down on the floor beside him while they are (and while he walks)
      const busy = Math.max(stretch, cheer > 0.3 ? 1 : 0, wave, W.jamIn, W.sleep);   // (he carries it when he walks)
      if (vt < 0.1) D.pigHold = 1;
      D.pigHold = Math.max(0, Math.min(1, (D.pigHold ?? 1) + (busy > 0.05 ? -1 : 1) * W.dt / 0.6));
      const hold = smooth(D.pigHold);
      const lastSip = visitLen()-58;
      if (vt < lastSip) D.pearlStart = null;
      else if (D.pearlStart == null && hold>.99 && busy<.01 && vt < visitLen()-8) D.pearlStart = vt;
      const pearlAge = params.has('pearl') ? +params.get('pearl') :
        D.pearlStart == null ? Math.min(0, vt-lastSip) : vt-D.pearlStart;
      const finish = hold>.99 ? pulse(pearlAge,0,.7,3.9,4.65) : 0;
      const pull = finish*(pulse(pearlAge,.64,.99,1.15,1.53)+pulse(pearlAge,1.61,1.98,2.11,2.44)
        +pulse(pearlAge,2.62,3.27,3.48,3.71));
      const relief = pulse(pearlAge,3.56,3.95,4.15,4.72);
      const sip = pearlAge < -3.2 && hold>.99 ? sipAt(t, PIG_SIPS) : finish;
      pigTea.userData.drink(.04+.96*smooth(-pearlAge/lastSip), pearlAge, pull);
      // held: the curled arms grip it in front of his tummy, lifting together to his snout for a sip; otherwise it sits on the
      // floor beside him (it moves between the two while his paws reach for it or put it down)
      const checkT = params.has('inspect') ? +params.get('inspect') : (vt-26)%73;
      const inspect = hold>.99 && busy<.01 && !moving && !sip && pearlAge<-5 ? pulse(checkT,0,.95,4,4.95) : 0;
      const shake = inspect*pulse(checkT,1.32,1.81,2.84,3.29)*Math.sin(checkT*17);
      const holding = hold > 0.5, lift = -0.2 * sip - 0.35 * trip - .042*pull - .12*inspect + .048*shake;   // (just enough to put the straw to his snout)
      pigHoldArms.forEach(a => { a.visible = holding; a.rotation.set(lift, .082*shake, 0); });
      pigTeaPivot.rotation.set(lift, .082*shake, 0);
      if (holding) { pigTeaPivot.add(pigTea); pigTea.position.set(...PIG_TEA_HOLD); pigTea.rotation.set(-lift, 0, -.19*pull+.12*inspect+.12*shake); }   // (kept upright)
      else { puedcoBody.add(pigTea); pigTea.position.set(...PIG_TEA_FLOOR); pigTea.position.y -= puedco.position.y / puedco.scale.y; pigTea.rotation.set(0, 0, 0); }
      pigTea.visible = true;
      const armOut = (s) => { const waving = s > 0 ? wave : 0; return up + dance * s + waving * (2.0 + 0.3 * Math.sin(t * 9)) - 0.15 * W.sleep - 0.3 * (1 - Math.min(1, up + waving)); };   // (resting arms hang a little)
      if (cast) cast.pig.arms(-0.6 * cheer, armOut(1), armOut(-1), 0.5 * wave * Math.sin(t * 9 + 1), !holding);
      else pigArms.forEach((a, i) => {
        const s = i ? 1 : -1;
        a.visible = !holding;
        a.rotation.set(-0.6 * cheer, 0, s * armOut(s));
      });
      // humming: only while he's settled with his tea (not while sipping, busy or asleep)
      const hs = lastStart(t, PIG_HUMS).since, hum = !busy && sip < 0.01 && vt > PIG_IN + 2 && hs < PIG_HUM_LEN && W.sleep < 0.1 && !W.chat
        ? smooth01(Math.min(hs / 0.5, (PIG_HUM_LEN - hs) / 0.6)) : 0;
      // (soft idle life: a gentle rock, a little head tilt now and then, and blinks)
      const tilt = 0.06 * smooth01(Math.sin(t * 0.37) * 2 - 1) * (1 - hum), rock = 0.025 * Math.sin(t * 1.3) * (1 - hum) + 0.07 * hum * Math.sin(t * 3.4);   // (swaying to his tune)
      puedcoBody.rotation.set(0.14 * trip + 0.04 * trip * Math.sin(vt * 12) + 0.1 * W.sleep - 0.12 * stretch + 0.04 * beat + 0.03 * Math.sin(t * 0.9), 0, 0.03 * Math.sin(t * 5) * W.jamIn + rock + tilt);
      puedcoBody.rotation.x += .126*inspect + .09*pull-.08*relief;
      puedcoBody.rotation.z += -.105*inspect + .085*pull*Math.sin(pearlAge*4.7);
      const bl = pull>.48 || relief>.3 ? .12 : (t % 4.3) < 0.14 || ((t + 1.1) % 11.7) < 0.12 ? 0.12 : 1;
      pigEyes.forEach(e => e.scale.set(hum > 0.5 ? 1.15 : 1, W.sleep > 0.5 ? 0.12 : hum > 0.5 ? 0.2 : bl, 1));
      puedcoBody.updateMatrixWorld(true);
      pigNotes.forEach((n, i) => {
        const age = (hs - 0.4 - i * 1.6) % 6.4; n.visible = hum > 0.05 && age > 0 && age < 2;
        if (!n.visible) return;
        puedcoBody.localToWorld(_zp.set(0.35 + 0.12 * Math.sin(age * 3 + i), 1.75 + age * 0.45, 0.2));
        n.position.copy(_zp); const sz = 0.26 * (0.85 + 0.15 * Math.sin(age * 6)); n.scale.set(sz, sz, sz);
        n.material.opacity = hum * Math.min(1, age / 0.2, (2 - age) / 0.5);
      });
      puedcoBody.position.y = 0.08 * stretch + 0.05 * beat + .067*relief;
      puedco.rotation.y += 1.1 * W.watching + 0.35 * (W.bookOut || 0) + 0.15 * W.toastTurn;   // (round to the TV, or to Barry's book)
      // patted: a happy squish and a little wiggle, eyes squeezed shut
      const pat = patP ? Math.exp(-patAge * 3) * Math.sin(Math.min(patAge, 1.6) * 14) : 0, beam = patP ? smooth01(Math.min(patAge / 0.1, (1.6 - patAge) / 0.3)) : 0;
      puedcoBody.scale.set(1 - 0.06 * pat, 1 + 0.015 * Math.sin(t * 2.1) + 0.05 * stretch + 0.08 * pat, 1 - 0.06 * pat);   // (breathing; taller in a stretch)
      puedcoBody.rotation.z += 0.08 * beam * Math.sin(patAge * 9) - .085*beam*patLean;
      if (beam > 0.5) pigEyes.forEach(e => e.scale.set(1.15, 0.2, 1));
      // (his soft ears: a bounce as he walks, a droop when he dozes, swinging to his tune, a wiggle when patted)
      if (cast) cast.pig.ears(0.12 * Math.abs(Math.sin(t * 7)) * Math.max(moving, mvMove) + 0.15 * W.sleep - 0.1 * stretch + 0.06 * Math.sin(t * 1.1),
                              .16*inspect*Math.sin(checkT*10) + 0.12 * hum * Math.sin(t * 3.4 - 0.4) + 0.15 * beam * Math.sin(patAge * 9 - 0.5) + 0.04 * Math.sin(t * 0.8));
    }
  }
  // Greg: Nom turns round, picks him up from behind and turns back hugging him (and the reverse to put him away)
  croc.visible = W.croc > 0 || params.has('greg');   // (behind Nom, out of sight, until he's turned right round)
  if (croc.visible && !params.has('greg')) {
    // Keep Greg planted in room space until the paws close. Blend into
    // the body's frame during the lift, so he follows the return turn.
    _gp.set(...CROC_FLOOR.p).applyAxisAngle(_yAxis, -pickup.turn);
    _gp.y -= alien.position.y / alien.scale.y;
    _gq.setFromEuler(_ge.set(...CROC_FLOOR.r)).premultiply(_gq2.setFromAxisAngle(_yAxis,-pickup.turn));
    alienBody.updateMatrix();
    _gp.applyMatrix4(_gm.copy(alienBody.matrix).invert());
    _gq.premultiply(_gq2.copy(alienBody.quaternion).invert());
    croc.position.set(...CROC_HUG.p);
    croc.position.y += .29*pickup.carry;
    croc.position.z += .07*pickup.carry;
    croc.position.lerp(_gp,1-pickup.held);
    croc.position.z += .43*Math.sin(Math.PI*pickup.held);
    // Nom offers Greg with both paws and keeps hold of him throughout.
    croc.position.x += .095*meet.offer;
    croc.position.z += .182*meet.offer;
    croc.position.y += .33*meet.offer;
    croc.position.y += .135*hug.lift + .045*hug.shift;
    croc.position.x += .055*hug.nuzzle - .095*hug.shift;
    croc.position.z -= .055*hug.squeeze;
    croc.position.y += 0.36 * W.scary; croc.position.z += 0.1 * W.scary;   // hiding behind Greg
    croc.quaternion.copy(_gq.slerp(_gq2.setFromEuler(_ge.set(...CROC_HUG.r)), pickup.held));
    const sq = 1 - .04*hug.squeeze;
    croc.rotateZ(.095*hug.shift + .055*hug.nuzzle);
    if (patG) croc.rotateZ(0.3 * Math.sin(patAge * 15) * Math.exp(-patAge * 2.5));   // Greg wobbles
    croc.scale.set(CROC_SCALE * sq*(1-.095*hug.squeeze), CROC_SCALE*(1+.055*hug.squeeze)/sq, CROC_SCALE);
  }

  if (cast) {
    const B = cast.bear, N = cast.alien;
    const point = (parent,x,y,z) => parent.localToWorld(new THREE.Vector3(x,y,z));
    // Follow the actual handles and covers throughout the lift.
    for (const side of [-1,1]) {
      const k = side<0 ? 'R':'L';
      if (bearDown>0 && bearDown<1) B.touch(k,point(bearMug,side*.337,0,0),pulse(bearDown,0,.31,.54,.88));
      if (nomDown>0 && nomDown<1) N.touch(k,point(alienMug,side*.26,0,0),pulse(nomDown,0,.31,.54,.88));
      if (pot.visible) N.touch(k,point(pot,side*.213,0,.037),smooth((pickup.held-.15)/.72));
      if (book.visible) B.touch(k,point(book,side*(.21+.36*W.bookOpen),-.15,.05),W.bookOut);
      if (W.jamIn>0) {
        const grip = pulse(gear,0,.32,.63,1);
        B.touch(k,point(drums?bongos:tambourine,side*.35,.07,.09),grip);
        N.touch(k,point(strum?uke:maracas[side<0?0:1],strum?side*.18:0,0,.06),grip);
      }
    }
    B.feet(0,life.shift);
    N.feet(life.toes,0);
    if (life.rub) B.touch('R',point(bearBody,-.41+.055*life.wipe,2.08+.04*life.wipe,1.03),life.rub,1.1);
    if (meet.pat) {
      const top = costume==='witch' ? 2.23 : nomSanta.visible ? 2.04 : costume==='traveller' ? 1.97 : ghost ? 2.41 : 1.86;
      B.touch('R',point(alienBody,.14,top-.16*meet.press,.35),meet.pat);
    }
    if (meet.tug) {
      B.touch('R',point(bearBody,-.745-.07*meet.pull,.895-.09*meet.pull,1.19),meet.tug);
      N.touch('L',B.paw('R').add(new THREE.Vector3(-.16,-.065,.112)),meet.tug);
    }
    if (meet.offer) {
      for (const side of [-1,1]) N.touch(side<0?'R':'L',point(croc,.39*side,-.11,.17),meet.offer);
      B.touch('R',point(croc,.73,.02,.03),meet.accept);
    }
    const cradle = Math.max(meet.nudge,support*(1-W.bookOut)*(1-W.bowl));
    if (cradle) B.touch('R',point(alienBody,.69-.12*meet.tap,1.03,.29),cradle);
  }

  // Secondary movement follows the completed pose, including contacts.
  const yawN = alien.rotation.y+alienTwist.rotation.y;
  const bLag = bearLag(t,bearBody,bear.rotation.y,bear.position.y);
  const nLag = nomLag(t,alienBody,yawN,alien.position.y);
  const bTrail = bearFabric(t,bearBody,bear.rotation.y,bear.position.y);
  const nTrail = nomFabric(t,alienBody,yawN,alien.position.y);
  bearSanta.userData.drape(bLag,0);
  nomSanta.userData.drape(nLag,meet.press);
  gregSanta.userData.drape(nLag,0);
  for (const [i,{hat,base,rotation}] of feltHats.entries()) {
    if (!hat.visible) continue;
    const lag = i ? nLag : bLag, push = i ? meet.press : 0;
    hat.position.copy(base);
    hat.position.x += .1*lag.x;
    hat.position.y -= .036*push;
    hat.rotation.x = rotation.x+.29*lag.y;
    hat.rotation.z = rotation.z+.38*lag.x+(i ? .26*pair.crooked : 0);
    hat.userData.bend(-.72*lag.x,.53*lag.y,.145*push);
  }
  if (costume==='pirate') for (const {tie,angle} of ribbons) {
    const swing = angle + (.38+angle)*nTrail.x + .24*nLag.y + .065*meet.press;
    tie.rotation.set(0,.65*nTrail.y,-swing);
    tie.position.set(-.51-.115*Math.cos(swing),1.42+.115*Math.sin(swing),.12-.07*nTrail.y);
  }
  bearScarf.userData.tail.rotation.set(-.135-.22*bTrail.y,0,.15+.94*bTrail.x);
  nomScarf.userData.tail.rotation.set(-.09-.19*nTrail.y,0,.16+.75*nTrail.x);
  if (costume==='traveller') for (const drape of longScarves) drape(bTrail);
  if (ghost) {
    bearSheet.move(t,bearBody,floatB,cast?.bear);
    nomSheet.move(t,alienBody,floatN,cast?.alien);
  }

  // clink!
  if (W.clink > 0) {
    bearMug.userData.top.getWorldPosition(_zp); const bx = _zp.x, by = _zp.y, bz = _zp.z;
    alienMug.userData.top.getWorldPosition(_zp);
    const mx = (bx + _zp.x) / 2, my = (by + _zp.y) / 2 + 0.05, mz = Math.max(bz, _zp.z) + 0.1;
    sparks.forEach((sp, i) => {
      sp.visible = true;
      const sz = (i === 0 ? 0.42 : 0.18) * smooth(W.clink * 1.5);
      sp.scale.set(sz, sz, sz);
      sp.position.set(mx + (i === 0 ? 0 : (i === 1 ? -0.28 : 0.3)), my + (i === 0 ? 0 : 0.22 + i * 0.05), mz);
      sp.material.rotation = i * 0.6 + W.clink;
      sp.material.opacity = Math.min(1, W.clink * 2);
    });
  } else sparks.forEach(sp => (sp.visible = false));

  // beaming Greg aboard: a shimmer of sparkles over Nom's tummy, and Greg fades in already in its arms
  const _hug = croc.parent.localToWorld(_zp.set(...CROC_HUG.p)).clone();
  beamSparks.forEach((sp, i) => {
    const seed = sp.userData.seed, u = (Math.sin(seed * 12.9898) * 43758.5453) % 1, v = (Math.sin(seed * 78.233) * 24634.6345) % 1;
    const fall = ((t * 0.35 + Math.abs(v)) % 1);                       // drifting down the beam, then round again
    const tw = 0.5 + 0.5 * Math.sin(seed + t * 9);                    // twinkle
    sp.visible = W.beamSpark > 0.02;
    if (!sp.visible) return;
    sp.position.set(_hug.x + 0.62 * u, _hug.y + 0.55 - 0.75 * fall, _hug.z + 0.25 + 0.05 * Math.sin(seed));
    const sz = (0.08 + 0.08 * tw) * W.beamSpark * Math.sin(Math.PI * fall);
    sp.scale.set(sz, sz, sz);
    sp.material.opacity = Math.min(1, W.beamSpark * 1.5) * (0.4 + 0.6 * tw);
    sp.material.rotation = 0.3 * Math.sin(seed + t * 2);
  });
  if (W.beamIn > 0 && W.beamIn < 1) {
    if (!croc.userData.ownMats) {       // Greg's eyes, mouth etc. share materials with Barry and Nom, so he gets his own copies to fade
      const copies = new Map();
      const own = (m) => {
        if (!copies.has(m)) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey;
                              if (c.emissive) c.userData.glow = c.emissive.clone(); copies.set(m, c); }
        return copies.get(m);
      };
      croc.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(own) : own(o.material); });
      croc.userData.ownMats = [...copies.values()];
    }
    croc.visible = true;
  }
  if (croc.userData.ownMats) {
    const fading = W.beamIn > 0 && W.beamIn < 1;
    for (const m of croc.userData.ownMats) {
      if (m.transparent !== fading) { m.transparent = fading; m.needsUpdate = true; }
      m.opacity = fading ? W.beamIn : 1;
      if (m.emissive) m.emissive.copy(m.userData.glow).lerp(_beamGlow, fading ? 0.8 * (1 - W.beamIn) : 0);   // a cool shimmer while he materialises
    }
  }

  // eyes
  const blink = blinking(t, BLINKS_N);
  const glanceAge = lastStart(t, GLANCES).since;
  const glance = (!params.has('rest') || params.has('idleLife')) && !mood && glanceAge < 1.9;
  const sipping = us > 0.5;
  const mmm = params.get('expr') === 'content' || (!mood && afterSip && sinceSip < 4.8);   // eyes stay happily closed just after a sip
  const upAndAbout = pickup.stand > 0.05 && nz < 0.5;   // eyes open while he's up on his feet (turning round for Greg)
  const happyEyes = nz < 0.5 && !upAndAbout && (meet.pat>.56 || meet.accept>.6 || sipN.content>.4 || W.jamIn > 0.5 || (nFace === 'happy' && !nomTalking) || W.waveN > 0.3 || W.pourBarry > 0.5 || (sipping && W.cheer < 0.5) || mmm || mood === 'giggle' || cuddle || W.nyeHug > 0.5 || W.nomYawn > 0.3 || W.clink > 0.2);
  const sleepyEyes = sleepN.shut || nz > 0.5 || (mood === 'sleepy' && !upAndAbout) || (blink && !happyEyes);
  const wide = 1+.12*life.wonder+.08*meet.rouse+(mood==='curious' ? .15*ease : 0);
  alienEyes.forEach(({ white, pupil, s, sleepy, happy }) => {
    white.visible = pupil.visible = !happyEyes && !sleepyEyes;
    happy.visible = happyEyes;
    sleepy.visible = sleepyEyes && !happyEyes;
    white.scale.set(EYE_R * wide, EYE_R * wide, 0.055);
    if (fx === 'search' && W.chat.line === 0) placePupil(pupil, 0.11 * Math.sin(t * 4), 0.0);   // looking all around for Greg
    else if (W.scary > 0.3) placePupil(pupil, 0.08, 0.02);                          // peeking over Greg
    else if (W.watching > 0.5) placePupil(pupil, 0.1, -0.03);                  // watching the TV
    else if (W.bookOut > 0.5) placePupil(pupil, 0.08, -0.03);                      // looking at the pictures in the book
    else if (W.pourNom > 0.3) placePupil(pupil, 0, -0.1);                      // watching its own mug fill up
    else if (together>.01) placePupil(pupil,.11*together,.072*together);
    else if (life.wonder) placePupil(pupil,-.068*life.wonder,.085*life.wonder);
    else if (pickup.glance) placePupil(pupil,-.093*pickup.glance,-.089*pickup.glance);
    else if (pair.look || pair.away) placePupil(pupil,.105*(pair.look-pair.away), .068*pair.look-.036*pair.away);
    else if (watchingMouse() && W.sleep < 0.3) lookAtMouse(white, pupil);          // following your mouse pointer
    else if (nFace === 'wonder') placePupil(pupil, -s * 0.02, 0.1);   // gazing up at the big questions
    else if (mood === 'curious') placePupil(pupil, 0, 0.05);  // looking straight up, wondering
    else if (glance) placePupil(pupil, 0.09, 0.04);
    else placePupil(pupil, -s * 0.06, 0.035);                 // a bright, slightly upward gaze
  });

  // Rest on a closed smile. The eyes lead both the glance at Barry and the
  // curious O. Use elapsed time so the expression survives skipped frames.
  let grin = 0, round = 0;
  if (nomTalking) round = smooth(.5 + .5*Math.sin(W.chat.lineT*13));
  else if (meet.press || meet.accept) grin = Math.max(meet.press,meet.accept);
  else if (life.wonder || meet.rouse) round = Math.max(life.wonder,meet.rouse);
  else if (W.jamIn > .5) grin = smooth((beat-.15)/.5);
  else if (W.scary > .3 || D.kernelCatch || nFace === 'o') round = 1;
  else if (nz < .3 && !cuddle && W.bookOut <= .5 && !W.waveN) {
    if (sipN.exhale) round = .68*sipN.exhale;
    else if (pair.away) grin = pair.away;
    else if (mood === 'curious') round = smooth(Math.min((moodT-.1)/.35, (3.6-moodT)/.45));
    else if (mood === 'giggle') grin = ease * (.83 + .17*Math.cos(12*moodT));
    else if (nFace === 'happy' || mood === 'grin') grin = 1;
    else if (glance && !afterSip && !us && !W.chat && !W.watching && !upAndAbout)
      grin = smooth(Math.min((glanceAge-.18)/.36, (1.9-glanceAge)/.48));
  }
  if (cast) {
    EAR.value.x += .083*sleepN.twitch + .16*life.flick - .115*meet.press + .092*meet.rouse;
    EAR.value.y += .24*meet.press + .065*life.flick + .08*meet.tap;
    // (mouthing his line while its bubble is up: about as long as it takes to say it)
    const talk = nomTalking ? { t: W.chat.lineT, end: Math.min(W.chat.len - 0.5, 0.3 + 0.065 * W.chat.text.length),
                                rounds: [...W.chat.text.toLowerCase()].filter(c => 'aeiou'.includes(c)).map(c => c === 'o' || c === 'u') } : null;
    cast.alien.face(EAR.value, { grin, round, sleep: nz, yawn: W.nomYawn,
      sip: smooth((drink-.3)/.5), wave: W.waveN ? W.waveT : Infinity, talk });
    mouthOpen.visible = mouthSmile.visible = mouthO.visible = false;
  } else {
    mouthO.scale.set(.045*(1+.6*W.nomYawn), .055*(1+1.3*W.nomYawn), .02);
    setMouth(W.nomYawn > .05 || round > .5 ? 'o' : grin > .5 ? 'open' : 'smile');
  }
}
// World Elephant Day: Oompha hops in for a surprise inspection (once, from 11 am or as soon as they're awake after;
// remembered for the day in buddies.inspected; test ?inspect=s, seconds into it)
const INSPECT_LEN = 46, INSPECT_KEY = 'buddies.inspected';
function inspectPose(t) {
  if (ceoOn()) return;
  const n = today(), key = n.toDateString();
  if (params.has('inspect')) { if (D.inspectAt == null) D.inspectAt = t - +params.get('inspect'); }
  else if (D.inspectAt == null && special(n) === 'elephant' && n.getHours() >= 11 && n.getHours() < 21 && D.sleep < 0.05 && !D.act && !D.visiting && !D.chat) {
    let done = false; try { done = localStorage.getItem(INSPECT_KEY) === key; } catch {}
    if (!done) { D.inspectAt = t; try { localStorage.setItem(INSPECT_KEY, key); } catch {} }
  }
  const it = D.inspectAt == null ? Infinity : t - D.inspectAt;
  D.inspecting = it <= INSPECT_LEN;
  if (it > INSPECT_LEN) { if (oompha.parent === scene && oompha.visible) { oompha.visible = false; oomphaBlob.position.y = 0.005; if (cast) { cast.oom.stand(0); for (const b of ['ShinL', 'ShinR']) cast.oom.turn(b, 0); } } return; }   // (seated again for his office)
  if (oompha.parent !== scene) { scene.add(oompha); oompha.rotation.set(0, 0, 0); }
  oompha.visible = true; oompha.scale.setScalar(0.62);
  // walks in from the right (a brisk, purposeful little stride), stops, surveys the room, turns and walks out again
  const WALK = 3, inK = Math.min(1, it / WALK), outK = Math.max(0, (it - (INSPECT_LEN - WALK)) / WALK);
  const walking = (inK < 1 || outK > 0) ? 1 : 0, gait = walking * smooth01(Math.min(it / 0.3, (INSPECT_LEN - it) / 0.3, 1));
  const stride = Math.sin(it * 7);   // (about two steps a second)
  oompha.position.set(1.4 + 1.4 * (1 - inK) + 1.6 * outK, 0.025 * gait * Math.abs(Math.sin(it * 7)), 1.35);
  const face = inK < 1 ? -1.1 * (1 - smooth01((it - (WALK - 0.6)) / 0.6)) : 0, turnAway = outK > 0 || it > INSPECT_LEN - WALK - 0.6 ? 1.1 * smooth01((it - (INSPECT_LEN - WALK - 0.6)) / 0.6) : 0;
  oompha.rotation.y = -0.35 + face + turnAway + 0.25 * Math.sin(it * 0.5) * (1 - walking) + (+params.get('oomturn') || 0);   // (test: ?oomturn=radians) (towards where he's going; a slow look round while he stands)
  oomphaBody.rotation.set(0.04 * Math.sin(t * 0.6) + 0.05 * gait, 0, 0.04 * gait * stride);
  if (cast) {   // on his feet the whole visit (he's inspecting); legs stepping in turn, arms swinging the other way
    oompha.position.y += cast.oom.stand(1, 0.4 * gait * stride, -0.4 * gait * stride) * oompha.scale.y;
    oomphaBlob.position.y = 0.005 - oompha.position.y / oompha.scale.y;   // (his soft shadow stays on the floor: lifted with him, it cut through his legs)
    cast.oom.turn('ArmL', -0.35 * gait * stride, 0, 0.25); cast.oom.turn('ArmR', 0.35 * gait * stride, 0, -0.25);
  }
  if (it > WALK + 0.6 && !D.inspectSaid) { D.inspectSaid = true; D.chat = { conv: OOMPHA_INSPECTION[Math.floor(Math.random() * OOMPHA_INSPECTION.length)], start: t }; }
  if (it > INSPECT_LEN - 9 && !D.inspectBye) { D.inspectBye = true; D.chat = { conv: OOMPHA_LEAVING[Math.floor(Math.random() * OOMPHA_LEAVING.length)], start: t }; }
}
// Thursday 10 December: the office replaces the usual scene
function ceoPose(t) {
  const on = ceoOn(); ceo.visible = on;
  if (!on) return;
  // the camera sits over the office (CEO_OFF to the left) until the review is over, then pans across to Barry and Nom
  const pan = D.ceoDoneAt != null ? smooth01((t - D.ceoDoneAt - 0.6) / CEO_PAN) : 0;
  if (pan === 0) roomAbove(0);   // (Barry's hidden wake-up stretch mustn't pull the view back)
  camera.position.x = CAM_POS.x + CEO_OFF * (1 - pan);
  if (pan >= 1) {
    D.ceoGone = true; ceo.visible = false; oompha.visible = false; camera.position.x = CAM_POS.x; bear.visible = alien.visible = true;
    if (!params.has('ceo')) try { localStorage.setItem(CEO_DONE_KEY, ceoDayKey()); } catch (e) {}
    D.chat = { conv: CEO_AFTER, start: t }; return;
  }
  if (pan > 0) bear.visible = alien.visible = true;
  else for (const o of [bear, alien, puedco, tree, tv, lamp, pumpkin, ...gifts]) o.visible = false;
  if (oompha.parent !== ceo) { ceo.add(oompha); oompha.position.set(0, 0.58, -0.2); oompha.scale.setScalar(1.12); oompha.rotation.set(0, 0, 0); }
  oompha.visible = true;
  const since = t - (D.ceoLineAt || 0), talking = D.ceoStep >= 0 && since < 1.2, cheer = D.ceoEndAt != null && t - D.ceoEndAt < 6 ? Math.sin(Math.PI * Math.min(1, (t - D.ceoEndAt) / 6)) : 0;
  oomphaBody.scale.set(1, 1 + 0.012 * Math.sin(t * 1.8), 1);                       // (breathing)
  oomphaBody.rotation.set(0.04 * Math.sin(t * 0.6) + (talking ? 0.06 * Math.sin(since * 9) * (1.2 - since) : 0), 0.08 * Math.sin(t * 0.37), 0);   // (a CEO's slow survey of the room; a firm nod on each point)
  oompha.position.y = 0.58 + 0.12 * cheer * Math.abs(Math.sin(t * 8));             // (bouncing for the verdict)
  const label = D.ceoDoneAt != null ? '' : D.ceoStep < 0 ? "I'm ready" : 'Continue ▸';
  ceoButton.visible = !!label;
  if (label) ceoLabelSprite.material.map = ceoLabel(label);
  ceoLabelSprite.position.y = 0.62 + 0.03 * Math.sin(t * 3);
  ceoButton.userData.cap.position.y = 0.32 - (D.ceoNext ? 0.03 : 0);
  // the slides, and a look round at the easel whenever a new one goes up
  drawSlide(D.ceoStep);
  const sl = slideAt(D.ceoStep);
  if (sl !== D.ceoSlide) { D.ceoSlide = sl; D.ceoSlideAt = t; }
  const look = D.ceoStep >= 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (t - (D.ceoSlideAt || 0)) / 2.2))) : 0;
  oomphaBody.rotation.y -= 0.5 * look;   // (the easel's on his right, our left)
  // arms: the near one points at the slide, the other makes his point on each line; both up for the verdict
  const point = D.ceoStep >= 0 ? smooth01(Math.min((t - (D.ceoSlideAt || 0)) / 0.5, (3.2 - (t - (D.ceoSlideAt || 0))) / 0.6)) : 0;
  const gesture = talking ? Math.sin(Math.PI * Math.min(1, since / 1.2)) * (0.6 + 0.4 * Math.sin(since * 7)) : 0;
  oomArms[0].rotation.set(-0.5 * point, 0, -(0.08 + 1.05 * point + 1.9 * cheer) - 0.05 * Math.sin(t * 1.8));
  oomArms[1].rotation.set(-0.45 * gesture, 0, 0.08 + 0.55 * gesture + 1.9 * cheer + 0.05 * Math.sin(t * 1.8));
  if (cast) {
    const [r, l] = oomArms.map(a => a.rotation);
    cast.oom.turn('ArmR', r.x, 0, r.z); cast.oom.turn('ArmL', l.x, 0, l.z);
    // his trunk: raised for the verdict, a firm flick on each point, a slow curl while he waits; ears back when he's pleased
    const flick = talking ? Math.sin(Math.PI * Math.min(1, since / 1.2)) : 0;
    cast.oom.turn('Trunk', -0.25 * cheer - 0.08 * flick + 0.03 * Math.sin(t * 0.7), 0, 0.04 * Math.sin(t * 0.5));
    cast.oom.turn('TrunkMid', -0.35 * cheer - 0.1 * flick, 0, 0.08 * Math.sin(t * 0.5 - 0.6) + 0.1 * flick * Math.sin(since * 7));
    cast.oom.turn('TrunkTip', -0.3 * cheer, 0, 0.1 * Math.sin(t * 0.5 - 1.2));
    cast.oom.ears(0.03 * Math.sin(t * 0.9) - 0.1 * cheer, 0.05 * gesture * Math.sin(since * 7));
  }
  // his face, from what he's saying (and a blink every few seconds)
  const line = D.ceoStep >= 0 ? CEO_REVIEW[D.ceoStep] : '';
  const face = /looooove|impressed|exception|exceed|lucky|kind|proud|lifted/i.test(line) ? 'happy'
    : /concerning|denied|greedy|fired|not that many|sugar|wrong/i.test(line) ? 'squint' : 'open';
  const blink = (t % 4.1) < 0.13 || ((t + 1.7) % 9.3) < 0.11;
  oomEyes.forEach(e => { e.open.visible = face === 'open'; e.open.scale.y = blink ? 0.0045 : 0.045; e.happy.visible = face === 'happy'; e.squint.visible = face === 'squint'; });
  oomQuestion.visible = /unusual|wondering/i.test(line) && since > 0.3;
  oomQuestion.position.y = 2.05 + 0.04 * Math.sin(t * 4);
}

// ---------- The Vampire Nativity, terrorising the household (festive season) ----------
// Every hour or two one of the four turns up somewhere half-hidden (popping in with a bat), lurks a while, then jumps out
// at Barry and Nom: bats burst out, Nom shrieks and shivers, Barry's jaw drops (and he was never scared). Tap or click it
// before then and it ducks away with a bat. Tests: ?vamp=mary (or joseph, angel, baby) &spot=n &scare=seconds until it jumps.
const VAMP_NAMES = { mary: 'Mary', joseph: 'Joseph', angel: 'the angel', baby: 'Baby Jesus' };
const VAMP_SPOTS = [   // [x, z, turn]: peeking out behind the tree, at Barry's feet, in front of the tree, beside Nom, right out in front
  [1.85, 0.45, -0.55], [0.2, 2.0, -0.05], [1.4, 2.1, -0.4], [-2.35, 1.0, 0.45], [-0.7, 1.8, 0.15]];
const VAMP_POP = 0.5, VAMP_AFTER = 18;   // (seconds to pop in or out; how long it stays to gloat after the scare)
const vampBats = [0, 1, 2, 3].map(() => {
  const b = new THREE.Group(); b.add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), batMat));
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(s * 0.13, 0.05); sh.lineTo(s * 0.105, -0.01); sh.lineTo(s * 0.08, 0.016); sh.lineTo(s * 0.05, -0.025); sh.lineTo(0, 0);
    const w = new THREE.Mesh(new THREE.ShapeGeometry(sh), batMat); b.add(w); b.userData[s] = w;
  }
  b.visible = false; scene.add(b); return b;
});
const vampLine = (conv, k) => ({ ...conv, lines: conv.lines.map(([w, txt, ...f]) => [w, txt.replace('%s', VAMP_NAMES[k]).replace(/(^|[.!?]\s+)([a-z])/g, (m, a, c) => a + c.toUpperCase()), ...f]) });
const vampSeason = (n) => n.getMonth() === 11 && n.getDate() <= 24;   // (1-24 Dec: they're put away on Christmas Eve night)
function vampTick(t) {
  D.vampNow = t;
  const v = D.vamp;
  if (v) {
    const scareT = t - v.scareAt, outAt = v.tapped != null ? v.tapped : v.scareAt + VAMP_AFTER;
    if (v.tapped != null && v.tapped < v.scareAt) v.scareAt = Infinity;                    // (caught before it could jump)
    if (scareT >= 0 && !v.scared) { v.scared = true; if (D.sleep > 0) { D.sleep = 0; D.napUntil = 0; lastActivityMs = performance.now(); }   // (jolted awake!)
      const c = vampLine(VAMP_SCARES[Math.floor(Math.random() * VAMP_SCARES.length)], v.k);
      D.chat = { conv: { ...c, lines: [['N', VAMP_SHRIEKS[Math.floor(Math.random() * VAMP_SHRIEKS.length)], 'wonder', 'o'], ...c.lines] }, start: t }; }
    if (v.tapped != null && !v.caughtSaid) { v.caughtSaid = true; if (!v.scared) D.chat = { conv: vampLine(VAMP_CAUGHT[Math.floor(Math.random() * VAMP_CAUGHT.length)], v.k), start: t }; }
    D.vampScare = isFinite(v.scareAt) ? smooth(Math.min(Math.max(0, scareT) / 0.15, (4.5 - scareT) / 1.2)) * (scareT >= 0 ? 1 : 0) : 0;
    if (t > outAt + VAMP_POP + 0.1) { D.vamp = null; D.vampScare = 0; D.vampDueAt = t + 60 * (15 + Math.random() * 20); }
    return;
  }
  D.vampScare = 0;
  if (params.has('vamp') && !D.vampTested) {   // (test: straight away)
    D.vampTested = true; const k = params.get('vamp') in vamps ? params.get('vamp') : 'mary';
    D.vamp = { k, spot: +(params.get('spot') || 0) % VAMP_SPOTS.length, start: t, scareAt: t + +(params.get('scare') || 6) }; return;
  }
  if (params.has('vamps') || params.has('preview') || !vampSeason(today()) || ceoOn()) return;
  if (D.vampDueAt == null) D.vampDueAt = t + 60 * (3 + Math.random() * 7);                  // (the first one turns up 3-10 min in)
  // (they'll happily sneak up on a nap and wake everyone up, but not at night: then they wait till the pair are up)
  const h = today().getHours() + today().getMinutes() / 60, night = h >= 22 || h < 6.5;
  if (t < D.vampDueAt || (night && D.sleep > 0.05) || D.act || D.chat || puedco.visible) return;
  const ks = Object.keys(vamps), k = ks[Math.floor(Math.random() * ks.length)];
  D.vamp = { k, spot: Math.floor(Math.random() * VAMP_SPOTS.length), start: t, scareAt: t + 30 + Math.random() * 90 };
}
const _vh = new THREE.Vector3();
// claws (0..1): lurking they just twitch now and then; jumping out, the mouth gapes and the claws go up and down
function vampClaws(g, t, claws) {
  const lurk = 0.5 + 0.5 * Math.sin(t * 0.9);
  for (const a of g.userData.arms || []) {
    const s = a.userData.s, bob = Math.sin(t * 13 + (s > 0 ? Math.PI : 0));
    a.rotation.set(-(0.1 * lurk + claws * (1.75 + 0.4 * bob)), 0, s * (0.05 * lurk + claws * 0.35));
  }
  for (const h of g.userData.hands || []) { const s = h.userData.s, bob = Math.sin(t * 13 + (s > 0 ? Math.PI : 0));
    h.position.set(s * 0.03 * claws, (0.1 + 0.05 * bob) * claws, 0.04 * claws); }
  g.userData.mouth?.(claws);
}
function vampPose(t) {
  if (params.has('vamps')) for (const g of Object.values(vamps)) vampClaws(g, t, params.has('claws') ? 1 : 0);
  for (const [k, g] of Object.entries(vamps)) if (!params.has('vamps')) g.visible = !!(D.vamp && D.vamp.k === k);
  vampBats.forEach(b => (b.visible = false));
  const v = D.vamp; if (!v) return;
  const g = vamps[v.k], [x, z, turn] = VAMP_SPOTS[v.spot], age = t - v.start, outAt = v.tapped != null ? v.tapped : v.scareAt + VAMP_AFTER;
  const pop = smooth(Math.min(age / VAMP_POP, (outAt + VAMP_POP - t) / VAMP_POP));
  const st = t - v.scareAt, jump = st >= 0 && st < 0.9 ? Math.sin(Math.PI * st / 0.9) : 0, glare = st >= 0 ? Math.max(0, 1 - Math.max(0, st - 3) / 2) : 0;
  g.position.set(x, 0.32 * jump, z);
  g.rotation.set(0, turn * (1 - glare) + 0.12 * Math.sin(t * 0.7) * (1 - glare), (st >= 0 ? 0.05 * Math.sin(t * 30) * glare : 0.06 * Math.sin(t * 1.3)));   // (a creepy little sway while it lurks; facing us to jump)
  g.scale.setScalar(VAMP_SCALE * Math.max(0.001, pop) * (1 + 0.25 * glare * (st < 0.5 ? st / 0.5 : 1)));
  vampClaws(g, t, st >= 0 ? smooth(Math.min(st / 0.25, 1)) * glare : 0);
  // the household's reaction: Nom jumps out of his skin, Barry jolts
  const fright = st >= 0 ? Math.max(0, Math.sin(Math.PI * Math.min(1, st / 0.9))) : 0;
  alien.position.y += 0.32 * fright; bear.position.y += 0.05 * fright;
  // bats: a puff as it pops in or out, and a burst when it jumps
  g.updateMatrixWorld(true); g.localToWorld(_vh.set(0, 0.55, 0));
  const flights = [];
  if (age < 1.6) flights.push([age, 1]);
  if (t > outAt && t - outAt < 1.6) flights.push([t - outAt, 1]);
  if (st >= 0 && st < 2.2) flights.push([st, 4]);
  for (const [ft, n] of flights) for (let i = 0; i < n; i++) {
    const b = vampBats.find(bb => !bb.visible); if (!b) break;
    const u = ft / (n > 1 ? 2.2 : 1.6), ang = -0.6 + i * 0.85 + v.spot;
    b.visible = true; b.position.set(_vh.x + Math.cos(ang) * 1.6 * u, _vh.y + 0.2 + 1.3 * u + 0.1 * Math.sin(ft * 9 + i), _vh.z + 0.4 * u);
    b.scale.setScalar(1.3 * Math.min(1, ft * 5) * (1 - 0.3 * u));
    const flap = Math.sin(t * 24 + i * 2) * 0.8; b.userData[-1].rotation.y = flap; b.userData[1].rotation.y = -flap;
  }
}

// ?solo&turn=<degrees> shows the bear on his own, turned, for checking him against the turnaround sheet
if (params.has('soloalien')) { bear.visible = false; alien.position.set(-0.45, 0, 0); alien.scale.setScalar(1.2); alien.rotation.y = THREE.MathUtils.degToRad(+params.get('turn') || 0); if (params.has('nomug')) alienMug.visible = false; }
if (params.has('greg')) { bear.visible = false; alien.visible = false; scene.add(croc); croc.position.set(-0.4, 1.0, 0.8); croc.scale.setScalar(1.75); croc.rotation.y = -0.3; }   // Greg on his own
if (params.has('solo')) { if (params.has('nomug')) bearMug.visible = false; alien.visible = false; bear.position.x = -0.45; bear.rotation.y = THREE.MathUtils.degToRad(+params.get('turn') || 0); }
const outline = STYLE === 'toon' ? new OutlineEffect(renderer, { defaultThickness: 0.0045, defaultColor: [0.16, 0.11, 0.08] }) : null;
function renderAt(t) { vampTick(t); pose(t); ceoPose(t); inspectPose(t); vampPose(t);
  if (params.has('oomstand') && cast) { bear.visible = alien.visible = false; oompha.visible = true; oompha.scale.setScalar(1.4); oompha.position.set(-0.45, 0, 0.3); oompha.rotation.y = +params.get('oomturn') || 0; oompha.position.y = cast.oom.stand(+params.get('oomstand'), +(params.get('oomstep') || 0), -(params.get('oomstep') || 0)) * oompha.scale.y; oomphaBlob.position.y = 0.005 - oompha.position.y / oompha.scale.y; }   // (test, with ?inspect=10: ?oomstand=0..1&oomturn=&oomstep=)
  (outline || renderer).render(scene, camera); }
window.renderAt = renderAt;
window.__params = params;   // (for test stills)
window.__camera = camera; window.__pose = pose; window.__D = D; window.__dbg = { bearScarf, nomScarf, scene };       // (for stepping through time in tests without drawing)

// Install all three together. Keep classic geometry for fur, diagnostics and
// a failed decode. Existing actor roots own hit testing, props and costumes.
async function installCast() {
  if (params.has('classic') || params.has('fur') || !TOON_BANDS[STYLE]) return false;
  let loaded;
  try {
    loaded = await loadCast(TOON_BANDS[STYLE], pigMaterial);
  } catch (error) {
    console.warn('Using classic buddies', error);
    return false;
  }
  for (const poses of [bearPoses, bearStretch, bearWave, bearTap, alienPoses, nomStretch, nomWave, nomStrum])
    for (const mesh of poses.meshes) mesh.removeFromParent();
  for (const part of originalGreg) part.removeFromParent();
  bearBody.add(loaded.bear.model);
  alienBody.add(loaded.alien.model);
  croc.add(loaded.toy.model);
  // Puedco: his body, sleeves and legs from the rig; eyes, tea, hold arms and hat stay
  for (const m of pigPoses.meshes) m.removeFromParent();
  for (const a of pigArms) a.children.forEach(m => (m.visible = false));
  puedcoBody.add(loaded.pig.model);
  // Oompha: body and sleeves from the rig; eyes, buttons and lapel pin stay
  oomMesh.removeFromParent();
  for (const a of oomArms) a.children.forEach(m => (m.visible = false));
  oomphaBody.add(loaded.oom.model);
  cast = loaded;
  return true;
}
window.__rigReady = installCast();
if (!params.has('preview')) window.__rigReady.then(() => {
  const start = performance.now();
  let last = 0;
  const loop = (now) => {
    requestAnimationFrame(loop);
    // 30 fps keeps it smooth and easy on the battery; 15 while they're fast asleep with nothing else moving (slow breaths, drifting z's)
    const calm = D.sleep > 0.95 && !isRainy() && !fireworks.some(f => f.visible) && !bats.some(b => b.visible);
    if (now - last < 1000 / (calm ? 15 : 30)) return;
    last = now;
    renderAt((now - start) / 1000);
  };
  requestAnimationFrame(loop);
});
