import struct,json
specs={metal:2,polish:2,iron:3,gold:3,cherry:4,scarlet:4,glass:5,redlight:6,stop:6,amber:7,lamp:7,headlamp:7,leather:8,saddle:8,navy:9,ivory:9,atlas:10,male:11,female:12,sms:13,sleep:14,pad:15}
def matinfo(m):
 c=[int(255*sat((1.055*t**(1/2.4)-.055))) for t in m.diffuse_color[:3]]
 return (*c,specs.get(m,16 if m.name.startswith('VDO') else 1 if m==carbon else 0))
def matrix(m):
 return [round(a,5) for v in m.transposed()[:3] for a in v[:3]]+[round(v,5) for v in m.translation]
file=open(ROOT.parent/'media'/'3d.dat','wb')
lst=[]
obs=list(sc.objects)
for i,o in enumerate(obs):
 a={'n':o.name,'p':obs.index(o.parent) if o.parent else -1,'m':matrix(o.matrix_basis)}
 lst.append(a)
 if o.type!='MESH':continue
 d=o.data;d.calc_loop_triangles();d.calc_normals_split()
 normals=d.loops;uv=d.uv_layers.active
 for trans in [False,True]:
  vs={};ind=[]
  for tri in d.loop_triangles:
   m=d.materials[tri.material_index]
   if (m==glass)!=trans:continue
   color=matinfo(m)
   for k in tri.loops:
    l=normals[k];co=d.vertices[l.vertex_index].co
    u,v=uv.data[k].uv if uv and color[-1]>=10 else (0,0)
    q=struct.pack('<hhhbbbBHHBBBB',*(int(j*9000) for j in co),*(int(j*126) for j in l.normal),0,int(sat(u)*65535),int(sat(1-v)*65535),*color)
    ind.append(vs.setdefault(q,len(vs)))
  if not ind:continue
  assert len(vs)<65536
  a['g' if trans else 's']=[file.tell(),len(vs),len(ind)]
  file.write(b''.join(vs));file.write(struct.pack('<'+'H'*len(ind),*ind))
print('size',file.tell())
file.close()
for j in range(32,181):
 sc.frame_set(j*3+1)
 for o,a in zip(obs,lst):
  if o.animation_data:a.setdefault('k',[]).append(matrix(o.matrix_basis))
for a in lst:
 if 'k' in a and len(set(map(tuple,a['k'])))==1:a['m']=a.pop('k')[0]
json.dump(lst,open(ROOT.parent/'media'/'parts.json','w'),separators=(',',':'))
sc.frame_set(410);sc.frame_end=540
for ob in [car,bike,cell]:ob.animation_data_clear()
car.location=(-1.65,0,0);bike.location=(1,0,0);cell.location=(5.4,0,.001)
obs[73].location.x=5.4
exec(open('stage.py').read())
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT.parent/'Ridge-Gate.blend'),compress=True)
