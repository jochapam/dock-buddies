import bpy as b
from mathutils import Vector
from pathlib import Path
base=Path(__file__).resolve().parent
b.ops.wm.open_mainfile(filepath=str(base/'Cast-smooth.blend'))
b.ops.object.select_all(action='DESELECT')
for name in ('Barry','Nom'):
 rig=b.data.objects[name];big=name=='Barry'
 ratio=.76
 b.context.view_layer.objects.active=rig
 rig.select_set(True)
 b.ops.object.mode_set(mode='EDIT')
 bones=rig.data.edit_bones
 for s,side in [(-1,'.R'),(1,'.L')]:
  end=Vector((s*.56,-1.08,.99) if big else (s*.33,-.43,.46))
  for key in ['Arm','Forearm','Paw']:
   bone=bones[key+side]
   h,t=bone.head.copy(),bone.tail.copy()
   bone.head=end+(h-end)*ratio
   bone.tail=end+(t-end)*ratio
  bones['Shoulder'+side].tail=bones['Arm'+side].head
 b.ops.object.mode_set(mode='OBJECT')
 for obj in rig.children:
  if ' Arm.' not in obj.name:continue
  keys=obj.data.shape_keys.key_blocks
  v=keys[0].data
  assert len(v)==842,len(v)
  end=Vector(((1 if '.L' in obj.name else -1)*.56,-1.08,.99) if big else ((1 if '.L' in obj.name else -1)*.33,-.43,.46))
  for r in range(35):
   center=sum((v[i].co for i in range(1+24*r,25+24*r)),Vector())/24
   anchor=max(5,min(29,r))
   basepoint=sum((obj.data.vertices[i].co for i in range(1+24*anchor,25+24*anchor)),Vector())/24
   for i in range(0 if r==0 else 1+24*r,842 if r==34 else 25+24*r):
    for key in keys:
     p=key.data[i].co
     p+=(end-basepoint)*(1-ratio)+(p-basepoint)*(.095 if r<24 else .07)
  obj.data.update()
 # Correct the sitting silhouette in bind space as the thigh turns 90 degrees.
 from math import atan2,cos,sin
 for obj in rig.children:
  part=obj.name.split(' ')[1].split('.')[0]
  if part not in ('Leg','Foot','Body','Pad'):continue
  if not obj.data.shape_keys:obj.shape_key_add(name='Basis')
  key=obj.shape_key_add(name='Standing',from_mix=False)
  h,pivot,lift=(.4,.1764,.54) if big else (.29,.0828,.31)
  s=-1 if '.R' in obj.name else 1
  if part=='Body':
   # Distribute the lower rings across the entire underside for standing.
   width,depth,top,drop=(1.25,.984,.70,.22) if big else (.7,.35,.49,.13)
   radii=sorted(set(round(((p.co.x/width)**2+(p.co.y/depth)**2)**.5,4) for p in key.data if p.co.z<.28*top))
   def smooth(t):
    t=min(1,max(0,t))
    return t*t*(3-2*t)
   def bottom(X,Z,base):
    a,w,d=(.48,.36,.415) if big else (.277,.201,.225)
    q=((abs(abs(X)-a)/w)**3+abs((Z-.14*d)/d)**3)**(1/3)
    # The sole and the belly are now one surface, including the inner arch.
    return base*smooth((q-.72)/.74)
  for v in key.data:
   x,ny,y=v.co;z=-ny
   if part=='Body':
    if y>=top:continue
    r=((x/width)**2+(z/depth)**2)**.5
    theta=atan2(r,1-y/top)
    if y<.28*top:
     theta=radii.index(round(r,4))/len(radii)*.935
    ratio=sin(theta)/r if r else 1
    X,Z=x*ratio,z*ratio
    Y=bottom(X,Z,lift+top-(top+drop)*cos(theta))
    v.co=(X,-Z,Y-lift)
    continue
   if part=='Leg':
    cx,cy,cz,rx,ry,rz=(.55,.37,.61,.373,.35,.54) if big else (.32,.26,.24,.25,.23,.33)
    # Bury the wide upper end in the body and taper gently into the ankle.
    u=(z-cz)/rz
    a,bz,c,w,d=(.48,.04,.49,.145,.14) if big else (.277,.03,.296,.085,.08)
    xx=s*a+(x-s*cx)/rx*w*(1-.16*u)
    zz=bz+(y-cy)/ry*d
    yy=c-(c-.10)*u-lift
   else:
    cx,cy,cz,rx,ry,rz=(.58,.32,.98,.38,.33,.26) if big else (.35,.215,.46,.27,.22,.17)
    # Retract the seated toe and pad meshes inside the continuous silhouette.
    a,bz,c,w,d=(.48,.059,.185,.18,.195) if big else (.277,.03,.109,.105,.115)
    u=max(-1,min(1,(cz-z)/rz))
    up=max(0,u)
    height=max(0,c*(1+1.84*u+.86*up**2))
    # Compensate for the shrinking rings of the original spherical paw.
    side=(1+u*u+u**4+u**6)**.5
    xx=s*a+(x-s*cx)/rx*w*side*(1+.48*up**2)
    zz=bz*(1-up)+(y-cy)/ry*d*(1+u*u+u**4)**.5*(1-.12*up)
    yy=height-lift
   v.co=(xx,-(pivot+h-yy),h+zz-pivot)
 rig.select_set(False)
# Guest toes are part of the same continuous surface as the outfit.
for name in ['Puedco','Oompha']:
 obj=next(o for o in b.data.objects[name].children if 'detail0' in o.name)
 if not obj.data.shape_keys:obj.shape_key_add(name='Basis')
 key=obj.shape_key_add(name='Standing',from_mix=False)
 for v in key.data:
  x,ny,y=v.co;z=-ny
  if y>.42 or z<.27:continue
  w=min(1,(z-.27)/.205)*min(1,(.42-y)/.115)*min(1,abs(x)/.13)
  w=w*w*(3-2*w)
  v.co.y+=max(0,z-.525)*w
  v.co.z+=w*(.034+.22*(y-.15))
b.context.scene.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=str(base/'Teddy.blend'),compress=True)
"""Isolate each rig so Blender cannot mix actions with matching bone names."""
import bpy as b
from pathlib import Path
base=Path(__file__).resolve().parent
for name in ['Barry','Nom','Puedco','Oompha']:
    b.ops.wm.open_mainfile(filepath=str(base/'Teddy.blend'))
    rig=b.data.objects[name]
    keep=set(b.data.collections[name].objects)
    for obj in list(b.data.objects):
        if obj not in keep:b.data.objects.remove(obj,do_unlink=True)
    rig.location=(0,0,0)
    active=set()
    for obj in keep:
        owner=obj if obj==rig else obj.data.shape_keys
        if owner and owner.animation_data and owner.animation_data.action:
            active.add(owner.animation_data.action)
    for a in list(b.data.actions):
        if a not in active:b.data.actions.remove(a)
    b.context.scene.frame_set(1)
    b.context.view_layer.objects.active=rig
    b.ops.export_scene.gltf(filepath=str(base/(name+'.glb')),export_animation_mode='ACTIVE_ACTIONS',export_morph_normal=True,export_yup=True)
