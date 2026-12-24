import {bubbleTea} from './boba.js';
import * as T from 'three';
const tau=2*Math.PI;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const gate=(x,a,b,c,d)=>ease((x-a)/(b-a))*ease((d-x)/(d-c));
const wave=x=>Math.sin(tau*x);
export const lengths={'Idle':12,'Stand up':7,'Pick up Greg':10.5,'Bubble tea':6,'Coffee break':6.4,'Hello':4.6,'Dozing off':8,'Stretch':3.2,'Plush sway':4.8};
function mug(big){
 const g=new T.Group(), r=big?.28:.202,h=big?.465:.37;
 const ceramic=new T.MeshStandardMaterial({color:big?0xfff2d8:0xf5faf7,roughness:.32,side:T.DoubleSide});
 const add=(geo,mat,y=0)=>{const m=new T.Mesh(geo,mat);m.position.y=y;g.add(m);return m};
 const profile=[[0,-.5],[.76,-.5],[.9,-.47],[.96,-.39],[1,.46],[.98,.5],[.89,.5],[.87,.46],[.82,-.35],[0,-.35]];
 add(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x*r,h*y)),56),ceramic);
 const handle=add(new T.TorusGeometry(r*.5,r*.107,12,36),ceramic);
 handle.position.x=r*.94;handle.rotation.y=-.4;
 const coffee=add(new T.CircleGeometry(r*.88,48),new T.MeshStandardMaterial({color:0x62341e,side:T.DoubleSide}),h*.36);
 coffee.rotation.x=-Math.PI/2;
 const wisps=[];
 for(let i=0;i<2;i++){
  const path=new T.CatmullRomCurve3(Array.from({length:10},(_,j)=>new T.Vector3(.08*r*wave(j/10+i*.5),j*r*.135,0)));
  wisps.push(add(new T.TubeGeometry(path,20,r*.022,6),new T.MeshBasicMaterial({transparent:true,color:0xffffff,depthWrite:false})))
 }
 return {g,steam(t,lift){
  wisps.forEach((m,i)=>{const u=(t/1.6+i*.5)%1;m.position.set((i-.5)*r*.58+r*.08*wave(u),h*.35+u*r*.58,0);m.material.opacity=.65*Math.sin(Math.PI*u)*(1-lift)})
 }};
}
export function performer(name,model,skeleton,mixer,stretch){
 const big=name==='Barry',nom=name==='Nom',main=big||nom;
 const guest=name==='Puedco'||name==='Oompha';
 const index=['Barry','Nom','Puedco','Oompha','mary','joseph','angel','baby'].indexOf(name);
 model.updateMatrixWorld(true);
 const joints={},morphs=[];
 for(const b of skeleton.bones){
  const parent=b.parent.getWorldQuaternion(new T.Quaternion());
  joints[b.name]={b,parent,inverse:parent.clone().invert(),position:b.position.clone(),rest:b.quaternion.clone(),scale:b.scale.clone()}
 }
 model.traverse(m=>{if(m.morphTargetDictionary)morphs.push(m)});
 // The sleeve and paw share a mesh. Follow its curved centreline rather
 // than height, so the sleeve stays anchored while the hand sweeps.
 const pig=name==='Puedco';
 const sleeve=guest?model.getObjectByName(name+(pig?'_arm2':'_arm1')):null;
 let original,waving;
 if(sleeve){
  original=sleeve.geometry;
  waving=original.clone();
  const {position,skinWeight,skinIndex}=waving.attributes;
  const base=pig?new T.Vector3(.4,.84,.02):new T.Vector3(-.36,.76,.02);
  const axis=(pig?new T.Vector3(.16,-.11,.13):new T.Vector3(-.11,-.2,.18)).normalize();
  const ids=['Arm','Forearm','Paw'].map(n=>skeleton.bones.indexOf(joints[n+(pig?'L':'R')].b));
  for(let i=0;i<position.count;i++){
   const u=new T.Vector3().fromBufferAttribute(position,i).sub(base).dot(axis);
   const fore=ease((u-.035)/.115),paw=ease((u-(pig?.146:.17))/.105);
   skinIndex.setXYZW(i,...ids,0);
   skinWeight.setXYZW(i,1-fore,fore-paw,paw,0);
  }
 }
 // Sample the morphing sole in thigh space to keep it on the floor.
 const footMesh=main?model.getObjectByName(name+'_FootL'):null;
 function support(angle,factor){
  const g=footMesh.geometry,p=g.attributes.position,d=g.morphAttributes.position[0];
  const h=big?.4:.29,z=big?.1764:.0828;
  let low=0;
  const c=Math.cos(angle),sn=Math.sin(angle);
  for(let i=0;i<p.count;i++){
   low=Math.min(low,h+c*(p.getY(i)+factor*d.getY(i)-h)-sn*(p.getZ(i)+factor*d.getZ(i)-z));
  }
  return -low-(big?.01:.005)*(1-factor)
 }
 // Bind the underside of each guest's foot to that foot, away from the belly seam.
 const sole=[];
 if(guest){
  const mesh=model.getObjectByName(name+'_detail0');
  const delta=mesh.geometry.morphAttributes.position[mesh.morphTargetDictionary.Standing];
  const {position:p,skinWeight:w,skinIndex:idx}=mesh.geometry.attributes;
  const id=k=>skeleton.bones.indexOf(joints[k].b);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   if(y>.43)continue;
   const side=x<0?'R':'L', foot=ease((z-.21)/.14);
   const leg=ease((.43-y)/.185)*ease((z+.045)/.395)*ease((Math.abs(x)-.015)/.185);
   if(x>0&&y<.27&&z>.08)sole.push([y,z,leg,delta.getY(i),delta.getZ(i)]);
   idx.setXYZW(i,id('Hips'),id('Thigh'+side),id('Foot'+side),0);
   w.setXYZW(i,1-leg,leg*(1-foot),leg*foot,0);
  }
 }
 function guestSupport(angle,stand){
  const c=Math.cos(angle),sn=Math.sin(angle);
  let low=0;
  for(const [y,z,w,dy,dz] of sole){
   const h=y+stand*dy;
   low=Math.min(low,h+w*((.22-h)*(1-c)-(z+stand*dz-.0756)*sn));
  }
  return -low-(pig?0:.025)*(1-stand)
 }
 const tea=name==="Puedco"?bubbleTea(model):null;
 const cup=main?mug(big):null;
 if(cup)model.add(cup.g);
 function turn(key,x=0,y=0,z=0){
  const j=joints[key];if(!j)return;
  const q=new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'ZYX'));
  j.b.quaternion.copy(j.inverse).multiply(q).multiply(j.parent).multiply(j.rest)
 }
 function shape(label,v){
  for(const m of morphs){
   const i=m.morphTargetDictionary[label];
   if(i!==undefined)m.morphTargetInfluences[i]=v
  }
 }
 function ears(t,bend,sway){
  for(const [s,k] of [[1,'L'],[-1,'R']]){
   turn('Ear'+k,bend*.53,0,sway*.48-s*bend*.25);
   turn('EarMid'+k,bend*.62,0,sway*.5+s*bend*.26);
   turn('EarTip'+k,bend*.43,0,sway*.65+.035*wave(t+s*.18));
  }
 }
 return (motion,t,camera)=>{
  model.position.y=0;model.position.z=0;
  if(sleeve)sleeve.geometry=motion==="Hello"?waving:original;
  tea?.show(motion==="Bubble tea");
  if(cup)cup.g.visible=motion==='Coffee break';
  // Re-evaluate the authored clip before procedural posing, including after scrubbing.
  if(stretch?.isRunning() && motion==='Stretch'){mixer.setTime(t);return}
  if(stretch?.isRunning())stretch.stop();
  for(const j of Object.values(joints)){
   j.b.position.copy(j.position);j.b.quaternion.copy(j.rest);j.b.scale.copy(j.scale)
  }
  for(const m of morphs)m.morphTargetInfluences.fill(0);
  if(motion==='Stretch'){stretch.play();mixer.setTime(t);return}
  const a=t/lengths[motion],phase=tau*a;
  if(name==='Greg'){
   const sway=d=>Math.sin(phase-d)*Math.sin(phase/2)**2;
   turn('Root',0,.23*sway(0),.075*sway(1));
   turn('Spine',0,.07*sway(.3),.055*sway(.55));
   turn('Head',0,.09*sway(.5),-.105*sway(.8));
   turn('Tail',0,.16*sway(.6),.12*sway(.7));
   turn('Curl',0,.13*sway(1.15),.18*sway(1.25));
   turn('Tip',0,.09*sway(1.65),.15*sway(1.75));return
  }
  const breath=wave(2*a+index*.14);
  joints.Spine.b.scale.y*=1+.016*breath;
  if(motion==='Idle'){
   // Eyes lead the head, the ear tips settle last. Barry glances back.
   // Match the app's 3.6 second curious expression and .4 second fades.
   const wonder=nom?gate(t,1.74,2.14,4.94,5.34):0;
   const glance=gate(t,1.59,1.77,1.96,2.33)-.68*gate(t,8.23,8.46,9.14,9.52);
   const look=nom?gate(t,1.78,2.31,4.63,5.38)-.56*gate(t,8.38,8.97,9.24,9.94)
                 :-gate(t,2.42,3.16,4.12,5.19);
   const blink=nom?Math.max(gate(t,1.39,1.47,1.54,1.64),gate(t,5.46,5.56,5.69,5.81),gate(t,9.68,9.77,9.82,9.93))
                  :Math.max(gate(t,2.04,2.16,2.25,2.38),gate(t,7.26,7.39,7.49,7.61));
   const inhale=nom?wave(3*a):breath;
   joints.Spine.b.scale.y=joints.Spine.scale.y*(1+.021*inhale);
   turn('Spine',-.016*inhale,0,-.025*look);
   turn('Head',-.045*look+.014*inhale-.055*wonder,.18*look,-.077*look-.063*wonder);
   for(const k of ['L','R'])turn('Arm'+k,.025*inhale);
   shape('Blink',blink);
   if(nom){
    shape('Look right',Math.max(0,glance)*(1-blink));
    shape('Look left',Math.max(0,-glance)*(1-blink));
    shape('Curious',wonder);
    shape('Sleep smile',gate(t,4.94,5.34,6.08,6.59));
    ears(3*a,.032*inhale,.047*look);
    const flick=d=>gate(t,6.51+d,6.67+d,6.71+d,6.98+d)-.31*gate(t,6.98+d,7.12+d,7.14+d,7.43+d);
    turn('EarMidL',.023*inhale,.025*look,-.135*flick(0)+.028*look);
    turn('EarTipL',.029*inhale,0,-.2*flick(.09)+.031*look);
   }
   return
  }
  if(motion==='Pick up Greg'&&!nom){
   const watch=gate(t,.18,1.4,8.67,10.37);
   turn('Head',watch*(.26-.113*gate(t,2.5,4,6,7.4)),-.5*watch,.07*watch);
   shape('Blink',gate(t,3.4,3.55,3.63,3.8));return
  }
  if(motion==='Stand up'||motion==='Pick up Greg'){
   const pickup=motion==='Pick up Greg';
   const u=pickup?t:t-.26*(index%2);
   const stand=pickup?gate(u,2.6,4.04,6.03,7.51):gate(u,.69,2.13,4.32,5.83);
   const brace=pickup?gate(u,2.24,2.7,2.89,3.8)+gate(u,6.09,6.94,7.31,7.9)
     :gate(u,.07,.67,1,2.05)+gate(u,4.35,5.07,5.65,6.32);
   const bounce=pickup?gate(u,3.77,4.05,4.16,4.58):gate(u,1.89,2.16,2.24,2.69);
   const reach=pickup?gate(u,.18,1.47,1.67,2.74)+gate(u,7.48,8.47,8.68,9.94):0;
   const carry=pickup?gate(u,1.62,2.74,7.4,8.53):0;
   const hug=pickup?gate(u,4.24,4.92,5.58,6.16):0;
   const look=pickup?gate(u,0,.76,2.06,3.28)+gate(u,7,7.9,9.04,10.25):0;
   const sit=pickup?gate(u,7.35,7.57,7.67,8.03):gate(u,5.61,5.88,6.02,6.49);
   const lean=.28*brace+.49*reach-.085*bounce+.048*sit;
   turn('Spine',lean);
   turn('Chest',.08*brace+.08*reach+.052*hug);
   turn('Head',-.18*brace+.13*look-.16*reach+.15*hug+.05*bounce,.09*stand*wave(a),-.085*hug);
   shape('Belly compression',.42*brace+.26*reach+.38*sit);
   shape('Blink',Math.max(hug,gate(stand,.1,.26,.32,.5),.95*sit));
   ears(a*2,.24*brace-.19*bounce+.11*reach+.16*sit,.08*stand*wave(a));
   turn('Trunk',-.23*brace+.14*bounce);
   shape('Standing',stand);
   const angle=Math.PI/2*stand;
   for(const [s,k] of [[-1,'R'],[1,'L']]){
    turn('Thigh'+k,angle);
    if(!pickup)turn('Arm'+k,-.45*brace+.21*stand,s*(main?.55:.12)*stand,s*(.29*stand+.26*brace));
    else turn('Arm'+k,-.16*reach-.48*carry-.27*hug-.33*brace);
   }
   // As the paws turn down, transfer weight from the seat onto the soles.
   const travel=big?.875:nom?.391:.36;
   model.position.y=main?support(angle,stand):guestSupport(angle,stand);
   if(main){
    // Transfer contact from the rotating seated pads to the continuous sole.
    const blend=ease((stand-.16)/.56);
    const floor=stand*(big?.54:.31);
    const rise=(model.position.y-floor)*blend;
    const tuck=Math.sin(Math.PI*stand)**2;
    model.position.y-=rise;
    for(const side of ['L','R']){
     const thigh=joints['Thigh'+side];
     const offset=new T.Vector3(0,rise,-(big?.28:.14)*tuck);
     thigh.b.position.add(offset.applyQuaternion(thigh.inverse));
    }
   }
   model.position.z=travel*(1-Math.cos(angle));
   if(pickup){
    // Solve both pads against the toy, relative to the same coordinates
    // used by the standing pose. The toy stays put during the approach.
    const grasp=gate(u,.35,1.47,8.68,9.91);
    const contact=gate(u,1.62,2.72,7.48,8.52);
    const y=.15+(.31+.072*hug)*contact+model.position.y;
    const z=.765+(-.198-.026*hug+.12*brace)*contact+model.position.z;
    for(const [s,k] of [[-1,'R'],[1,'L']]){
     const paw=joints['Paw'+k],arm=joints['Arm'+k].b;
     const point=new T.Vector3(s*.33,.46,.43).sub(new T.Vector3(s*.3984,.4828,.3768));
     point.applyQuaternion(paw.parent.clone().multiply(paw.rest).invert());
     const actual=paw.b.localToWorld(point);
     const target=new T.Vector3(model.position.x+s*(.316-.054*hug),y-.007,z+.061*contact-.035);
     const offset=target.sub(actual).multiplyScalar(grasp).applyQuaternion(arm.parent.getWorldQuaternion(new T.Quaternion()).normalize().invert());
     arm.position.add(offset);
    }
    return {x:model.position.x+.05,y,z,tilt:.085*contact-.18*hug};
   }
   return
  }
  if(motion==='Bubble tea'){
   if(!pig){
    const glance=gate(t,.26,1.3,3.8,5.1);
    turn('Head',.12*glance,-.34*glance,.07*glance);
    turn('Trunk',-.07*glance,0,-.095*glance);
    shape('Blink',gate(t,3.44,3.6,3.7,3.84));
    return
   }
   const lift=gate(t,.55,1.91,3.62,4.86);
   const tip=gate(t,1.11,2,3.6,4.34);
   const pull=gate(t,2.04,2.31,2.46,2.75)+.75*gate(t,2.78,3.08,3.21,3.53);
   const settle=gate(t,4.21,4.84,4.9,5.42);
   turn('Head',.105*tip+.026*pull-.063*settle,0,.05*settle);
   turn('Spine',.024*tip-.017*settle);
   shape('Blink',Math.max(gate(t,1.86,2.2,3.42,3.79),gate(t,4.52,4.7,4.76,4.94)));
   ears(2*a,.09*pull-.14*settle,.04*wave(2*a));
   tea.pose(lift,pull,t);return
  }
  if(motion==='Coffee break'){
   const u=(t-(nom?1.16:.32))/(big?1:.85);
   const lift=gate(u,.35,1.64,2.92,4.36),tip=gate(u,1.42,2.03,2.61,3.12);
   const sip=gate(u,2,2.22,2.32,2.53),lean=gate(u,.04,.95,3.06,4.22);
   const settle=gate(u,4,4.39,4.49,5.03);
   const rot=(big?.79:.94)*lift+.019*sip-.033*settle;
   turn('Spine',.045*lean-.055*tip-.012*breath);
   turn('Head',.095*lean-.15*tip+.035*sip,-.065*settle);
   for(const k of ['L','R'])turn('Arm'+k,-rot);
   shape('Blink',gate(u,1.45,1.79,3.04,3.53));shape('Grip',lift*.35);
   if(nom){
    const purse=gate(u,.23,.86,3.03,3.44);
    shape('Sip',purse*(1-.28*sip));
    shape('Sleep smile',.28*sip+gate(u,3.03,3.44,4.26,4.83));
   }
   ears(a*2,.11*lean-.17*tip,.06*wave(2*a));
   // The centre of the mug follows the same arc as both hands in chest space.
   const chest=joints.Chest.b;
   const matrix=chest.getWorldQuaternion(new T.Quaternion()).multiply(joints.Chest.rest.clone().invert()).multiply(joints.Chest.inverse);
   const pivot=new T.Vector3(0,big?1.3472:.7488,big?.3428:.1412);
   const v=new T.Vector3(0,big?-.3072:-.3088,big?.8972:.4388).applyAxisAngle(new T.Vector3(1,0,0),-rot);
   const pos=pivot.add(v).sub(new T.Vector3(0,(big?1.46:.84)*.60,0)).applyQuaternion(matrix).add(chest.getWorldPosition(new T.Vector3()));
   cup.g.position.copy(model.worldToLocal(pos));
   cup.g.quaternion.copy(matrix).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.12-.56*tip-.055*sip));
   if(nom){
    // Match the near edge of the rim to the mouth and carry the paws
    // along by the same distance through the sip.
    const contact=gate(u,1.08,1.61,2.93,3.48);
    const lip=joints.Head.b.localToWorld(new T.Vector3(0,.869-.93*.84,.371));
    const rim=cup.g.localToWorld(new T.Vector3(0,.185,-.19));
    const shift=lip.sub(rim).multiplyScalar(contact);
    for(const k of ['L','R']){
     const arm=joints['Arm'+k].b;
     arm.position.add(shift.clone().applyQuaternion(arm.parent.getWorldQuaternion(new T.Quaternion()).normalize().invert()));
    }
    cup.g.position.add(model.worldToLocal(shift.add(model.getWorldPosition(new T.Vector3()))));
   }
   cup.steam(t,lift);return
  }
  if(motion==='Hello'){
   const u=(t-.13*(index%4))/(nom?.88:1),s=index%2?-1:1,k=s>0?'L':'R';
   if(nom){
    // One greeting, with a short closure between the two vowels.
    shape('Hello E',gate(u,.63,.88,1.02,1.23));
    shape('Hello O',gate(u,1.23,1.48,1.77,2.13));
    shape('Sleep smile',gate(u,.22,.46,.52,.79)*(1-ease((u-.63)/.25))
      +gate(u,1.02,1.23,1.23,1.48)+gate(u,1.77,2.13,2.37,2.72));
   }
   const lift=gate(u,.27,1.15,2.91,3.86),lead=gate(u,0,.7,2.99,4.02);
   const sway=wave((u-1.07)*(nom?1.76:1.34))*gate(u,.85,1.22,2.66,3.1);
   const lag=wave((u-1.17)*(nom?1.76:1.34))*gate(u,.9,1.28,2.73,3.2);
   turn('Spine',-.055*lift,0,-s*.065*lead);
   if(main||guest){
    const focus=camera?.position||new T.Vector3(0,1.7,12);
    const dx=focus.x-model.position.x,dy=focus.y-(big?2.13:nom?1.1:1.4);
    const depth=Math.max(4,focus.z);
    const yaw=T.MathUtils.clamp(Math.atan2(dx,depth),-.35,.35);
    const pitch=T.MathUtils.clamp(-Math.atan2(dy,depth),-.18,.18);
    turn('Head',.055*lift+pitch,yaw,s*(.09*lead+.01*sway));
   }else turn('Head',-.06*lift,s*.14*lead,s*(.19*lead+.022*sway));
   turn('Shoulder'+k,0,0,s*.09*lift);
   if(main||guest){
    // Lift once. Align the entire elbow-to-pad vector, then hinge only
    // the forearm in the frontal plane. Paw stays at its bind transform.
    const arm=joints['Arm'+k],fore=joints['Forearm'+k];
    const aim=(joint,from,to)=>{
     const parent=joint.b.parent.getWorldQuaternion(new T.Quaternion()).normalize();
     const current=from.normalize().applyQuaternion(parent.clone().multiply(joint.inverse));
     const align=new T.Quaternion().setFromUnitVectors(current,to.normalize());
     align.normalize();
     joint.b.quaternion.premultiply(parent.clone().invert().multiply(align).multiply(parent));
    };
    const origin=big?[.96,1.46,.11]:nom?[.5,.84,.05]:pig?[.4,.84,.02]:[.36,.76,.02];
    const elbow=big?[.95,1.1,.66]:nom?[.50,.57,.27]:pig?[.49,.77,.1]:[.43,.64,.12];
    const pad=big?[.56,.99,1.08]:nom?[.33,.46,.43]:pig?[.56,.73,.15]:[.47,.56,.20];
    const vector=(p,q)=>new T.Vector3(s*(q[0]-p[0]),q[1]-p[1],q[2]-p[2]);
    aim(arm,vector(origin,elbow),new T.Vector3(s*.79,guest?.49:.24,guest?.28:.53));
    aim(fore,vector(elbow,pad),new T.Vector3(s*.19,1,.20));
    // Solve the raised pose first so interpolation never chases a moving axis.
    arm.b.quaternion.slerp(arm.rest,1-lift);
    fore.b.quaternion.slerp(fore.rest,1-lift);
    if(guest){
     const outward=new T.Vector3(s*.085,.076,.025).multiplyScalar(lift);
     fore.b.position.add(outward.applyQuaternion(arm.b.getWorldQuaternion(new T.Quaternion()).normalize().invert()));
    }
    const beat=(u-1.12)*(nom?1.43:pig?1.32:1.18);
    const swing=wave(beat)*gate(u,1.12,1.41,2.63,2.91);
    const parent=fore.b.parent.getWorldQuaternion(new T.Quaternion()).normalize();
    const hinge=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),s*swing*(guest?.66:.46));
    fore.b.quaternion.premultiply(parent.clone().invert().multiply(hinge).multiply(parent));
    turn('Trunk',-.32*lift,0,.12*sway);turn('TrunkMid',-.38*lift,0,.28*lag);
   }else{
    turn('Arm'+k,-.61*lift,0,s*(1.69*lift+.25*sway));
    turn('Forearm'+k,-.35*lift,0,s*(.38*lift+.3*lag));
   }
   ears(2*a,-.09*lift,.084*lag);
   shape('Blink',main||guest?gate(u,.33,.43,.47,.58):gate(u,.92,1.09,1.43,1.69));return
  }
  const u=(t-.15*(index%4));
  const sleepy=gate(u,.42,2.39,5.74,6.98);
  const dip=gate(u,1.3,1.91,1.99,2.39)+.72*gate(u,2.67,3.3,3.5,4.3);
  const wake=gate(u,6.35,6.93,7,7.42);
  const lean=(index%2?1:-1);
  const yawn=nom?gate(u,.66,1.39,1.68,2.4):0;
  if(nom){
   // Crossfade directly into the closed smile as his chin drops.
   shape('Yawn',yawn);
   shape('Sleep smile',gate(u,1.68,2.4,6.5,7.18));
  }
  turn('Spine',.15*sleepy-.035*wake+.012*breath,0,.068*lean*sleepy);
  turn('Chest',.09*sleepy+.022*breath);
  turn('Head',.18*sleepy+.15*dip-.11*wake-.145*yawn,.09*sleepy,.16*lean*sleepy);
  for(const k of ['L','R'])turn('Arm'+k,.08*sleepy);
  ears(2*a,.24*sleepy+.085*dip-.14*wake,.07*lean*sleepy);
  turn('Trunk',.18*sleepy);turn('TrunkTip',-.16*sleepy);
  shape('Belly compression',.46*sleepy);
  const closing=nom?gate(u,.55,1.03,6.25,6.68)
    :Math.max(gate(u,.43,.72,.89,1.19),gate(u,1.24,1.94,6.25,6.76));
  shape('Blink',Math.max(closing,gate(u,6.82,6.98,7.08,7.29)));
 }
}
