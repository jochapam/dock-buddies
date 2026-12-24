"""Rebuild Nom's crown and both ears as one closed skinned surface."""
import bpy as b, bmesh, math
from mathutils import Vector
from pathlib import Path
from math import pi, sin, cos
base=Path(__file__).resolve().parent
b.ops.wm.open_mainfile(filepath=str(base/'Teddy.blend'))
rig=b.data.objects['Nom']
body=b.data.objects['Nom Body']
for side in ['.L','.R']:
 b.data.objects.remove(b.data.objects['Nom Ear'+side],do_unlink=True)
for key in ('Ear','EarMid','EarTip'):
 for side in ['.L','.R']: body.vertex_groups.new(name=key+side)
bm=bmesh.new()
bm.from_mesh(body.data)
deform=bm.verts.layers.deform.active
color=bm.verts.layers.float_color['Tint']
keys=list(bm.verts.layers.shape.values())
rim=[v for v in bm.verts if abs(v.co.z-1.292)<.0001]
assert len(rim)==96,len(rim)
pink=tuple(rim[0][color])
bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>1.2921],context='VERTS')
def ease(x):
 x=min(1,max(0,x))
 return x*x*(3-2*x)
def add(p,side=None):
 v=bm.verts.new(p)
 for k in keys:v[k]=p
 v[color]=pink
 y=p.z
 if not side:weights={'Head':1}
 else:
  # Hold the saddle between the ears still. Give the tip its own follow-through.
  f=ease((y-1.54)/.26)
  m=ease((y-1.74)/.28)
  t=ease((y-2.02)/.23)
  weights={'Head':1-f,'Ear'+side:f-m,'EarMid'+side:m-t,'EarTip'+side:t}
 for k,w in weights.items():
  if w>0:v[deform][body.vertex_groups[k].index]=w
 return v
bridge=[add(Vector((0,.275*cos(pi*j/24),1.292+.274*sin(pi*j/24)))) for j in range(1,24)]
def join(a,c):
 for i in range(len(a)):
  bm.faces.new([a[i-1],a[i],c[i],c[i-1]] if len(c)>1 else [a[i-1],a[i],c[0]])
for s,side in [(1,'.L'),(-1,'.R')]:
 outer=sorted([v for v in rim if s*v.co.x>-.0001],key=lambda v:v.co.y)
 assert len(outer)==49
 start=outer+bridge
 prev=start
 def circle(i,y,r=1):
  a=pi*(i-24)/36
  return Vector((s*(.329+.078*(y-1.32)+.22*r*cos(a)),.066+.154*r*sin(a),y))
 for j in range(1,17):
  row=[];u=j/16
  for i,v in enumerate(start):
   p=v.co;q=circle(i,1.80)
   if i<=48:
    d=Vector((-.22*p.x,-.22*p.y,.15))
   else:
    a=(i-48)*pi/24
    d=Vector((s*.13*sin(a),-.22*p.y,.15*cos(a)**2))
   c=p+d
   end=q-Vector((s*.023,0,.19))
   pt=(1-u)**3*p+3*u*(1-u)**2*c+3*u*u*(1-u)*end+u**3*q
   row.append(add(pt,side))
  join(prev,row);prev=row
 for j in range(1,12):
  row=[add(circle(i,1.8+.473*j/11),side) for i in range(72)]
  join(prev,row);prev=row
 for j in range(1,13):
  a=pi*j/24
  row=[add(circle(i,2.273+.219*sin(a),cos(a)),side) for i in range(72 if j<12 else 1)]
  join(prev,row);prev=row
# Fit the crown to the original rounded head. The two ears start slightly
# behind the forehead. A smooth union maintains a continuous tangent.
def surface(p):
 x,y,z=p
 head=math.sqrt(x*x+4*y*y+(z-.879)**2)-.687
 h=max(1.624,z)
 ear=math.sqrt((abs(x)-.329-.078*(h-1.32))**2+((y-.066)/.7)**2+(z-h)**2)-.22
 radius=.215
 return min(head,ear)-max(0,radius-abs(head-ear))**2/(4*radius)
region=[v for v in bm.verts if 1.2921<v.co.z<1.8]
axes=[Vector((.0002,0,0)),Vector((0,.0002,0)),Vector((0,0,.0002))]
for step in range(22):
 bmesh.ops.smooth_vert(bm,verts=region,factor=.48,use_axis_x=True,use_axis_y=True,use_axis_z=True)
 for v in region:
  p=v.co.copy()
  grad=Vector([(surface(p+d)-surface(p-d))/.0004 for d in axes])
  # Keep the rim and upper ear rings fixed.
  weight=ease((p.z-1.292)/.062)*ease((1.8-p.z)/.08)
  v.co=p-grad*(weight*surface(p)/max(.15,grad.length_squared))
for v in region:
 for key in keys:v[key]=v.co
# Mirror the marked cheek contour. These lateral offsets, spaced .05
# apart from height .80, fill the old notch without displacing the face.
offsets=[0,.002,.007,.013,.018,.022,.025,.032,.040,.051,.061,
         .063,.042,.017,-.004,-.014,-.020,-.022,-.022,-.022,-.022]
def offset(z):
 t=max(0,min(len(offsets)-1.001,(z-.80)*20))
 i=int(t);u=t-i
 a,b0,c,d=[offsets[min(len(offsets)-1,max(0,i+k))] for k in (-1,0,1,2)]
 return b0+.5*u*(c-a+u*(2*a-5*b0+4*c-d+u*(3*(b0-c)+d-a)))
for v in bm.verts:
 x,y,z=v.co
 if z<=.80:continue
 side=1 if x>0 else -1
 shaft=ease((z-1.42)/.31)
 cheek=offset(z)*ease((abs(x)-.295)/.23)
 # Narrow each ear about its centreline, with its tip at the original height.
 centre=.329+.078*(z-1.32)
 dx=side*((1-shaft)*cheek-.10*shaft*(abs(x)-centre))
 shift=Vector((dx,-.10*shaft*(y-.066),0))
 v.co+=shift
 for key in keys:v[key]+=shift
assert all(e.is_manifold for e in bm.edges)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
for f in bm.faces:f.smooth=True
bm.to_mesh(body.data);bm.free()
body.data.update()
# Give the mouth and both teeth matching keys so no tooth floats
# in front of a closing mouth. Coordinates here are in Blender space.
for i in (4,5,6):
 obj=b.data.objects['Nom mouth'+str(i)]
 for label in ('Yawn','Sleep smile','Hello E','Hello O','Sip','Curious'):
  key=obj.shape_key_add(name=label,from_mix=False)
  for v in key.data:
   x,ny,z=v.co
   if i!=4:
    if label=='Hello E':
     v.co=(x,ny,.925+(z-.915)*.82)
    else:
     v.co=(x*.72,ny+.066,.914+(z-.915)*.38)
    continue
   u=x/.131
   if label=='Hello E':
    v.co=(1.04*x,ny,.854+1.18*(z-.866)+.011*u*u)
   elif label in ('Hello O','Sip','Curious'):
    t=(z-.866)/.087
    width,height,front=(.064,.068,.361) if label=='Hello O' else (.046,.033,.372)
    if label=='Curious':width,height,front=.045,.055,.361
    v.co=(width*u*(1-.33*max(0,t)**2),-front+(ny+.359)*.58,.869+height*(t-.35*u*u))
   elif label=='Yawn':
    # Reshape the broad upper corners into a round, open O.
    t=(z-.866)/.087
    v.co=(.077*u*(1-.38*max(0,t)**2),-.357+(ny+.359)*.68,.854+.113*t-.042*u*u)
   else:
    v.co=(.091*u,-.357+(ny+.359)*.44+.003*u*u,.853+.037*u*u+.152*(z-.866))
# Original curious expression: wide eyes, pupils raised by .05.
for i in range(4):
 obj=b.data.objects['Nom eye'+str(i)]
 key=obj.shape_key_add(name='Curious',from_mix=False)
 for v in key.data:
  if i%2:
   v.co.z+=.05
   v.co.y+=.008
  else:v.co.z=1.10+1.15*(v.co.z-1.10)
# Track the curve of the eye whites when glancing to the side.
for i in (1,3):
 obj=b.data.objects['Nom eye'+str(i)]
 for direction,label in ((1,'Look right'),(-1,'Look left')):
  key=obj.shape_key_add(name=label,from_mix=False)
  for v in key.data:
   x,ny,z=v.co
   dx=.055*direction
   v.co=(x+dx,ny+dx*(.31 if i==3 else -.31)-.004,z+.012)
b.context.scene.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=str(base/'Nom-ears.blend'),compress=True)
name='Nom'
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
b.ops.export_scene.gltf(filepath=str(base/('NomSoft.glb')),export_animation_mode='ACTIVE_ACTIONS',export_morph_normal=True,export_yup=True)
