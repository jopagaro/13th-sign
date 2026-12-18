# Blender look development stage. Added after the game mesh export.
makecol('10 • Preview stage')
def gallery(name,file,bright):
 m=bpy.data.materials.new(name);m.use_nodes=True
 g=Nodes(m.node_tree)
 pic=bpy.data.images.load(str(ROOT.parent/'media'/file),check_existing=True)
 g.end(g.emit(g.n('TexImage',image=pic).outputs[0],bright))
 return m
def plate(name,w,h,u,v,c=O):
 m=gallery('Academy | '+name,'academy.jpg',.81)
 panel(c,u*w,v*h,m)
 return done(name)
plate('Old Hall',81,31,-X,Z,V((-7,-26,9)))
plate('East Hall',59,20,Y,Z,V((30,0,6.2)))
plate('West Hall',66,22,-Y,Z,V((-31,0,6.5)))
floorMat=bpy.data.materials.new('Wet asphalt');floorMat.use_nodes=True
g=Nodes(floorMat.node_tree)
w=g.n('NewGeometry').outputs['Position']
pav=g.n('TexImage',image=bpy.data.images.load(str(ROOT.parent/'media'/'road.jpg'),check_existing=True)).outputs[0]
sh=g.mul(pav,(.113,.145,.225))
def pool(x,y,sx,sy):
 k=g.vec('MULTIPLY',g.vec('SUBTRACT',w,(x,y,0)),(1/sx,1/sy,0))
 return g.math('POWER',2.71828,g.scale(g.vec('DOT_PRODUCT',k,k),-1.))
for x in [-9,-3,1.94,5.31,11.4]:
 sh=g.add(sh,g.mix((0,0,0),g.mul(pav,(.64,.31,.113)),pool(x,-12,.94,14)))
sh=g.add(sh,g.mix((0,0,0),g.mul(pav,(.73,.77,1.01)),pool(1,3.61,1.07,2.27)))
sh=g.add(sh,g.mix((0,0,0),g.mul(pav,(.73,.071,.03)),pool(-1.65,-2.42,1.34,2.07)))
for x,y,L,W in [(-1.65,0,2.39,1.04),(1,0,1.19,.31)]:
 sh=g.mix(sh,(.001,.001,.005),g.math('MINIMUM',.94,g.scale(pool(x,y,W,L),1.81)))
g.end(g.emit(sh))
panel(V((0,-4,-.014)),X*88,Y*80,floorMat,12,12)
done('Wet asphalt')
cell.location=(21,0,.001);obs[73].location.x=21
device=camera('02   •   The message',(20.69,-.46,2.51),(21,0,.168),32)
driverCam=camera('03   •   Behind the wheel',(-1.438,.395,1.098),(-2.011,-.214,1.076),33)
veraCam=camera('04   •   Vera',(.11,.787,1.443),(1.005,.055,1.396),43)
frontCam=camera('01   •   The Academy',(2.64,7.27,1.014),(-.69,.48,1.211),42)
sc.name='THE 13TH SIGN   |   Casting stage'
for when,cam in [(1,frontCam),(123,device),(216,driverCam),(284,frontCam),(392,veraCam),(423,driverCam),(444,veraCam),(470,frontCam)]:
 marker=sc.timeline_markers.new(cam.name,frame=when);marker.camera=cam
sc.frame_set(378);sc.camera=frontCam;sc.render.resolution_y=900;sc.render.resolution_x=1600
sc.cycles.use_light_tree=False
for m in bpy.data.materials:
 if hasattr(m.cycles,'emission_sampling'):m.cycles.emission_sampling='NONE'
for s in bpy.data.screens:
 for a in s.areas:
  if a.type=='VIEW_3D':
   a.spaces.active.region_3d.view_perspective='CAMERA'
   a.spaces.active.overlay.show_overlays=False
   a.spaces.active.shading.color_type='TEXTURE'
sc.render.use_persistent_data=False
sc.cycles.samples=16
