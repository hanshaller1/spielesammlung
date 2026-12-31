import bpy as b, math, sys, os, random
from math import sin,cos,pi,radians as rad
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=6
s.cycles.use_denoising=False
s.cycles.max_bounces=4
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='Khronos PBR Neutral'
s.world=b.data.worlds.new("Sky")
s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.85,.89,1,1)
s.world.node_tree.nodes.get('Background').inputs[1].default_value=.85
b.ops.object.camera_add()
cam=s.camera=b.context.object
cam.data.type='ORTHO'
def camera(z,ang,span):
 cam.data.ortho_scale=span
 cam.location=(0,-12*cos(rad(ang)),z+12*sin(rad(ang)))
 cam.rotation_euler=(rad(90-ang),0,0)
def light(p,w,col,size):
 b.ops.object.light_add(type='AREA',location=p)
 o=b.context.object
 o.data.energy=w
 o.data.color=col
 o.data.shape='DISK'
 o.data.size=size
 o.rotation_euler=(Vector((0,0,.4))-o.location).to_track_quat('-Z','Y').to_euler()
light((-3,-4,6),520,(1,.91,.80),4)
light((1,3,4),720,(1,.88,.62),3)
light((4,-2,2),160,(.67,.85,1),3)
mats={}
def mat(c):
 if c in mats:return mats[c]
 m=mats[c]=b.data.materials.new(c)
 m.use_nodes=True
 sh=m.node_tree.nodes['Principled BSDF']
 sh.inputs['Base Color'].default_value=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
 sh.inputs['Roughness'].default_value=.21 if c==eye else .51
 sh.inputs['Specular IOR Level'].default_value=.24
 if c=='ffffff':
  sh.inputs['Emission Color'].default_value=(1,1,1,1)
  sh.inputs['Emission Strength'].default_value=1
 return m
eye='2c1822';white='ffefd9';pink='ff7884';yellow='ffbd10';orange='ff6617';red='eb3040';green='62b928'
parent=None
def obj(c,p,a,r,box=False):
 if box:b.ops.mesh.primitive_cube_add(size=2)
 else:b.ops.mesh.primitive_uv_sphere_add(segments=36,ring_count=24)
 o=b.context.object
 o.scale=a if type(a)==tuple else (a,a,a)
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if box:
  m=o.modifiers.new('round','BEVEL');m.width=box;m.segments=5
  n=o.modifiers.new('normals','WEIGHTED_NORMAL')
 else:
  for f in o.data.polygons:f.use_smooth=True
 o.parent=parent
 o.location=p
 o.rotation_euler=tuple(rad(t) for t in r)
 o.data.materials.append(mat(c))
 return o
def ball(c,x,y,z,a,r=(0,0,0)): return obj(c,(x,y,z),a,r)
def box(c,x,y,z,a,d,r=(0,0,0)):return obj(c,(x,y,z),a,r,d)
def group(p=(0,0,0),r=(0,0,0)):
 global parent
 b.ops.object.empty_add()
 g=b.context.object;g.parent=parent;g.location=p;g.rotation_euler=tuple(rad(t) for t in r)
 parent=g
 return g
def end():
 global parent
 parent=parent.parent
def flower(x,y,z,a,c='fff7e2',tilt=0):
 group((x,y,z),(tilt,0,0))
 for i in range(5):
  k=2*pi*i/5
  ball(c,a*.54*cos(k),a*.54*sin(k),0,(.52*a,.37*a,.24*a),(0,0,i*72))
 ball('ffab13',0,0,.12*a,.38*a)
 end()
def bunny(yaw=0,hat=0,cover=False):
 group(r=(0,0,yaw))
 ball(white,0,.23,.22,.13)
 ball(white,0,0,.29,(.28,.24,.3))
 for i in [-1,1]:
  ball(white,i*.154,-.118,.096,(.13,.185,.092),(0,0,14*i))
  ball(white,i*.246,-.115,.32,(.092,.1,.152),(24 if not cover else 54,16*i,0))
 ball('029d93',-.25,.18,.325,(.097,.05,.22),(40,-43,0))
 ball('00ad9c',0,0,.46,(.318,.27,.11))
 ball('00bea2',-.16,-.237,.425,.078)
 group((0,0,.78),(-12 if cover else -26, -6 if cover else 0,0))
 for i in [-1,1]:
  group((i*.191,.018,.39),(0,15*i if i>0 else -22,0))
  ball(white,0,0,.1,(.13,.115,.347))
  ball('ff7a91',0,-.045,.109,(.087,.085,.276))
  end()
 ball(white,0,0,0,(.45,.38,.398))
 for i in [-1,1]:
  ball(white,i*.16,-.107,-.077,(.302,.277,.247))
  ball('fe8b87',i*.282,-.365,-.095,(.076,.022,.044),(-12,0,24*i))
  ball(eye,i*.18,-.366,.001,(.055,.035,.071),(-4,0,i*14))
  ball('ffffff',i*.18-.014,-.397,.03,.017)
  ball(eye,i*.033,-.373,-.113,(.043,.014,.011),(0,-23*i,0))
 ball('a33637',0,-.387,-.07,(.037,.023,.025))
 if hat==1:flower(-.236,-.219,.307,.163,'ff405a',57)
 if hat==2:
  ball('2f9ef1',0,-.042,.333,(.341,.32,.178))
  ball('1764c1',.054,-.269,.276,(.349,.218,.048))
  ball('ffab16',0,-.055,.508,.056)
 if hat==3:
  box('ffac05',0,-.1,.38,(.22,.16,.062),.033)
  for i in [-1,0,1]:
   ball('fec111',i*.163,-.193,.46,(.057,.07,.155-abs(i)*.047),(0,i*14,0))
   ball('ffe131',i*.189,-.193,.615-abs(i)*.047,.048)
  ball(red,0,-.253,.42,(.055,.024,.065))
 end();end()
def chick(yaw=0,cover=False):
 group((0,0,.32),(-9 if cover else -23,0,yaw))
 ball(yellow,0,0,0,(.318,.284,.304))
 for i in [-1,1]:
  ball(orange,i*.105,-.066,-.257,(.095,.125,.043))
  ball('ffac00',i*.31,0,-.06,(.075,.114,.137),(14,-i*29,0))
  ball(eye,i*.123,-.257,.025,(.035,.022,.049),(0,0,i*20))
  ball('ffffff',i*.123-.007,-.277,.044,.011)
  ball('ff783a',i*.193,-.222,-.039,(.048,.013,.031),(0,0,i*34))
  ball(yellow,i*.035,.015,.29,(.039,.044,.102),(15,34*i,0))
 ball('fc6400',0,-.286,-.024,(.076,.076,.044))
 end()
def nest():
 ball('994526',0,0,.119,(.41,.4,.136))
 ball('fed384',0,0,.155,(.37,.35,.08))
 for i in range(25):
  a=i*2*pi/25
  ball(['d48034','f5a340','c16421'][i%3],.37*cos(a),.37*sin(a),.17+sin(a*10)*.02,(.083,.18,.095),(0,0,i*360/25+21))
 box('904422',.21,.24,.41,(.027,.027,.41),.018)
 ball('ffb322',.21,.24,.84,.05)
 box(red,.354,.24,.693,(.165,.024,.108),.019)
 for i in [-1,1]:ball('fff4cd',.36+i*.027,.21,.691,(.031,.016,.06),(0,i*36,0))
 for j in [0,1]:
  a=1 if j else -1
  ball('50c739',a*.322,-.272,.124,(.161,.074,.058),(0,-28*a,0))
 flower(-.31,-.293,.209,.118,'fff6dd',39)
def stone(k):
 box(['748399','ac797b','7395b2'][k],0,0,.242,(.415,.397,.291),.185,(0,0,-9))
 box(['9aa3b0','db9a80','99b4cf'][k],.242,-.26,.105,(.201,.181,.155),.094,(0,0,15))
 ball(['7bbb24','ff7c89','e7fcff'][k],-.06,.04,.5,(.364,.347,.103))
 for i in [-1,1]:
  ball(['479827','e7496a','5cd5b7'][k],-.113+i*.069,.013,.641,(.065,.044,.129),(0,48*i,0))
def tile(k):
 grass=['83cd36','91d53b','ffa960','ffba70','87dfef','a3ebfa'][k]
 box(['b26737','ad533b','5b91ca'][k//2],0,0,-.312,(.498,.498,.3),.084)
 box(['549c26','e27743','569cd9'][k//2],0,0,-.136,(.5,.5,.1),.065)
 box(grass,0,0,-.081,(.497,.497,.081),.065)
 for x,y,z in [(-.212,-.49,-.323),(.16,-.49,-.399),(.245,-.49,-.352)]:
  ball(['d98e4c','de8464','86b4de'][k//2],x,y,z,(.047,.026,.046))
def tree(k):
 box('a2592d',0,0,.41,(.111,.108,.41),.07)
 for i in range(3):
  ball([['56af22','76cf2a','90d42e'],['fa6788','ff86a6','ff9aa1'],['199c8c','26c5b5','e4ffff']][k][i],(i-1)*.059,0,.845+i*.29,(.619-i*.092,.611-i*.085,.455))
 for i in range(4):ball(['f53935','fff4ee','f53642'][k],.4*cos(i*2),-.436,.85+i*.144,.088)
def pad():
 ball('157b61',0,0,.045,(.437,.431,.071))
 ball('2ecf83',0,0,.081,(.402,.402,.067))
 flower(-.07,0,.169,.275,'ff467c',0)
def render(name,size,z=0,ang=52,span=1.8):
 camera(z,ang,span)
 s.render.resolution_x=s.render.resolution_y=size;s.render.resolution_percentage=100
 s.cycles.samples=20 if size>=400 else 12
 s.render.filepath=os.path.abspath('public/hops-und-pieps/'+name+'.png')
 if not os.path.exists(s.render.filepath):b.ops.render.render(write_still=True)
 for o in list(s.objects):
  if o.type in ['EMPTY','MESH']: b.data.objects.remove(o,do_unlink=True)
 mats.clear();b.ops.outliner.orphans_purge(do_recursive=True)
if __name__=='__main__':
 bunny(18,0,True);render('hero',720,.775,10,1.8)
 chick(-21,True);render('buddy',400,.36,9,.9)
 bunny();render('bun0',320,.77,43,1.72)
 chick();render('peep',224,.28,47,1.01)
 nest();render('nest',224,.19,52,1.45)
 for k in range(6):tile(k);render('t'+str(k),216,-.3,52,1.35)
 for k in range(3):
  stone(k);render('rock'+str(k),224,.24,52,1.29)
  tree(k);render('tree'+str(k),280,.825,20,2.4)
 pad();render('pad',200,.08,52,1.15)
 for i in [1,2,3]:
  bunny(0,i);render('bun'+str(i),320,.77,43,1.72)
  bunny(18,i,True);render('hero'+str(i),600,.775,10,1.8)
 random.seed(1324)
 def turf(c,z,r,d):
  b.ops.mesh.primitive_cylinder_add(vertices=96, radius=r,depth=d, location=(0,0,z))
  o=b.context.object;o.data.materials.append(mat(c))
  m=o.modifiers.new('round','BEVEL');m.width=d*.46;m.segments=8
  o.modifiers.new('normals','WEIGHTED_NORMAL')
 turf('bd6432',-.911,2.77,1.32)
 turf('8e4027',-1.42,2.32,.89)
 turf('56ae23',-.427,3.015,.598)
 turf('84d12e',-.232,3.084,.51)
 for i in range(32):
  a=i*2*pi/32
  ball(['63be29','64bf2b','4ba427'][i%3],2.804*cos(a),2.804*sin(a),-.395,(.271,.248,random.uniform(.26,.64)))
  if i%2==0:ball('d78743',2.716*cos(a),2.716*sin(a),-1.05,(.13,.136,.105))
 for j in range(34):
  a=(j+random.random()*.6)*pi*2/34;d=random.uniform(2.17,2.826);x=d*cos(a);y=d*sin(a)
  if j%3 or y>0:
   for i in [-1,1]:
    ball(['329e31','66bf10'][i==1],x+i*.084,y,.112,(.103,.059,random.uniform(.161,.314)),(10,38*i,j%3*12))
  if j%3!=2:flower(x,y-.05,.214,random.uniform(.125,.232),['fffbe8','ff4467','ffab0c'][j%3],33)
 for x,y,z in [(-2.41,.2,1.12),(2.52,.62,.94),(-1.81,1.24,1.29),(2.09,1.79,1.1)]:
  for i in [0,1,2]:ball(['309836','62c318','7ace1c'][i],x+.061*i,y,.32*z+i*z*.353,(.59-i*.066,.5,.5*z))
 for x,y,h in [(2.528,-.99,.53),(-2.1,-1.092,.47),(-2.44,-.796,.332)]:
  ball(white,x,y,h*.41,(h*.308,h*.3,h*.61))
  ball(red,x,y,h,(h*.64,h*.64,h*.55))
  for i in [-1,1]:ball(white,x+i*.24*h,y-.53*h,h*1.188,h*.119)
 render('isle',920,-.46,17,6.65)
