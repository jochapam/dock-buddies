import * as T from 'three';

// A single continuous panel from the scallops to the ear peaks. The last
// control point closes the crown. Each row is [height, width, depth].
const bear = [
  [.07,1.47,1.34],[.27,1.44,1.33],[.55,1.41,1.25],[.84,1.36,1.08],
  [1.12,1.31,.99],[1.43,1.24,.99],[1.69,1.16,.96],[2.05,1.065,.878],
  [2.35,1.01,.746],[2.54,1.005,.619],[2.68,.924,.465],
  [2.78,.702,.31],[2.83,.38,.183],[2.85,0,0]
];
const nom = [
  [.04,.84,.77],[.19,.82,.754],[.36,.793,.692],[.56,.765,.52],
  [.79,.727,.47],[1.03,.688,.44],[1.29,.643,.395],[1.52,.613,.333],
  [1.84,.625,.30],[2.15,.637,.292],[2.34,.631,.278],[2.46,.568,.226],
  [2.52,.432,.165],[2.55,.218,.095],[2.56,0,0]
];

export function bedsheet(big, gradientMap) {
  const scale = big ? 1 : .56, columns = 112, rows = 72;
  const path = new T.CatmullRomCurve3((big ? bear : nom).map(v => new T.Vector3(...v)));
  const pos = [], uv = [], color = [], index = [];
  for (let i=0; i<=rows; i++) {
    const {x:y,y:rx,z:rz} = path.getPoint(i/rows);
    const low = 1-T.MathUtils.smoothstep(y/scale,0,1.85);
    for (let j=0; j<=columns; j++) {
      const a = j/columns * Math.PI*2;
      const fold = Math.cos(9*a+.4) + .3*Math.sin(15*a);
      const radius = 1+.047*low*fold;
      const x = rx*Math.sin(a)*radius;
      let z = rz*Math.cos(a)*radius;
      // Drape over the toes, leaving space for the mugs between the arms.
      if (z>0) {
        const foot = Math.exp(-(((Math.abs(x)/scale-.62)/.35)**2));
        z += scale*Math.cos(a)*(.52*foot-.08 - (big ? 0 : .39*Math.exp(-((x/.245)**2))))*(1-T.MathUtils.smoothstep(y/scale,.48,1.1));
      }
      const ear = big ? .155*Math.exp(-(((Math.abs(x)-.71)/.21)**2))
                      : -.29*Math.exp(-((x/.245)**2));
      const crown = T.MathUtils.smoothstep(y,big?2.34:1.91,big?2.75:2.45);
      const hem = .060*scale*low*low*(1-Math.cos(a*9+.4));
      pos.push(x,y+ear*crown+hem,z);
      uv.push(j/columns,low);
      const shade = .89 + low*(.18*fold-.10) - .08*Math.abs(Math.sin(a));
      color.push(.89*shade,.94*shade,shade);
      const k = i*(columns+1)+j;
      if (i<rows && j<columns) index.push(k,k+1,k+columns+2,k,k+columns+2,k+columns+1);
    }
  }
  const geo = new T.BufferGeometry();
  for (const [key,data,size] of [['position',pos,3],['uv',uv,2],['color',color,3]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
  geo.setIndex(index); geo.computeVertexNormals();
  const material = new T.MeshToonMaterial({color:0xd5dbea, gradientMap, vertexColors:true, side:T.DoubleSide});
  const cloth = new T.Vector4(), hole = big ? new T.Vector3(2.07,.64,.45) : new T.Vector3(1.04,.555,.344);
  material.onBeforeCompile = shader => {
    shader.uniforms.cloth = {value:cloth};
    shader.uniforms.hole = {value:hole};
    shader.vertexShader = 'uniform vec4 cloth; varying vec3 panel;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      panel = position;
      float a = uv.x * 6.2831853;
      float trail = uv.y * uv.y;
      transformed.x += cloth.y * trail;
      transformed.z += cloth.z * trail;
      transformed.y += trail * cloth.w * (.5 + .5*sin(5.*a + cloth.x));
      transformed.xz *= 1. + .013*trail*sin(3.*a - cloth.x*.7);
    `);
    shader.fragmentShader = 'uniform vec3 hole; varying vec3 panel;\n'+shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      if (panel.z > 0.) {
        vec2 p = vec2(panel.x, panel.y-hole.x) / hole.yz;
        float d = length(p);
        if (d < 1.) discard;
        float hem = 1.-smoothstep(1.052,1.07,d);
        float stitch = smoothstep(.1,.6,cos(atan(p.y,p.x)*46.));
        diffuseColor.rgb *= mix(vec3(1.), vec3(.62,.67,.8)+.18*stitch,hem);
      }
    `);
  };
  const mesh = new T.Mesh(geo,material);
  mesh.name = big ? 'Barry_sheet' : 'Nom_sheet';
  // A damped follower gives the corners delayed motion without lagging the face.
  let roll=0, pitch=0, last=null;
  function move(t, root, float) {
    const dt = last === null ? 1 : t-last;
    const step = dt < 0 || dt > .3 ? 1 : 1-Math.exp(-dt*6);
    last=t;
    roll += (root.rotation.z-roll)*step;
    pitch += (root.rotation.x-pitch)*step;
    cloth.set(3.6*t+(big?0:1.5), scale*(roll-root.rotation.z)*1.4,
      scale*(root.rotation.x-pitch)*.83, scale*(.045+.13*float));
  }
  return {mesh,move};
}
