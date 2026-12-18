"""Exports the rigged hero for the dorm demo: one skinned mesh (rest pose, 4 bone weights a vertex) plus the idle, walk and run loops as bone matrices.
blender hero.blend --python d1_export.py -- <out folder>"""
import bpy,sys,json,numpy as np
D=sys.argv[sys.argv.index('--')+1];rig=bpy.data.objects['rig'];sc=bpy.context.scene;bones=[b.name for b in rig.data.bones];bi={n:i for i,n in enumerate(bones)}
MAT={'head':1,'hair':2,'eyes':3,'crest':4,'skin':5,'sweater':6,'collar':6,'shirt_collar':7,'placket':7,'trousers':8,'shoe':9,'sole':10,'zip':11}
REG={1:(0,0,.5,1),2:(.5,0,.25,.5),3:(.75,0,.125,.25),4:(.875,0,.125,.25)}
sc.frame_set(1)
for o in bpy.data.objects:
    if o.type=='MESH':
        for m in o.modifiers:
            if m.type=='ARMATURE':m.show_viewport=False
        if o.data.shape_keys:
            o.data.shape_keys.animation_data_clear()
            for k in o.data.shape_keys.key_blocks:k.value=0
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();Ri=np.array(rig.matrix_world.inverted());recs=[]
dt=np.dtype([('p','<f4',3),('n','i1',4),('uv','<u2',2),('b','u1',4),('w','u1',4),('m','u1',4)])
for o in bpy.data.objects:
    if o.type!='MESH' or o.name=='mouth_parts':continue
    mid=next(v for k,v in MAT.items() if o.name.startswith(k));ev=o.evaluated_get(dg);me=ev.to_mesh();me.calc_loop_triangles();me.calc_normals_split();M=Ri@np.array(ev.matrix_world)
    nv=len(me.vertices);co=np.empty(nv*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)@M[:3,:3].T+M[:3,3]
    gn=[g.name for g in o.vertex_groups];B=np.zeros((nv,4),np.uint8);W=np.zeros((nv,4))
    for v in me.vertices:
        g=sorted(((e.weight,bi[gn[e.group]]) for e in v.groups if gn[e.group] in bi),reverse=True)[:4]
        for j,(wt,b) in enumerate(g):B[v.index,j]=b;W[v.index,j]=wt
    assert (W.sum(1)>0).all(),o.name;W/=W.sum(1,keepdims=True);W8=np.round(W*255).astype(np.int32);W8[:,0]+=255-W8.sum(1)
    nl=len(me.loops);lv=np.empty(nl,np.int32);me.loops.foreach_get('vertex_index',lv);ln=np.empty(nl*3,np.float32);me.loops.foreach_get('normal',ln);ln=ln.reshape(-1,3)@np.linalg.inv(M[:3,:3])
    ln/=np.maximum(np.linalg.norm(ln,axis=1,keepdims=True),1e-9);tl=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('loops',tl);uv=np.zeros((nl,2),np.float32)
    if me.uv_layers.active:t=np.empty(nl*2,np.float32);me.uv_layers.active.data.foreach_get('uv',t);uv=t.reshape(-1,2)
    r=np.zeros(len(tl),dt);vi=lv[tl];r['p']=co[vi];r['n'][:,:3]=np.round(ln[tl]*127);U=uv[tl]
    if mid in REG:x,y,w,h=REG[mid];u=np.clip(U[:,0]-np.floor(U[:,0].min()),0,1);U=np.c_[x+u*w,y+(1-np.clip(U[:,1],0,1))*h]
    r['uv']=np.round(np.clip(U,0,1)*65535);r['b']=B[vi];r['w']=W8[vi];r['m'][:,0]=mid;recs.append(r);ev.to_mesh_clear()
r=np.concatenate(recs);uq,inv=np.unique(r.view(('V',32)).ravel(),return_inverse=True)
open(D+'/hero.bin','wb').write(uq.tobytes()+inv.ravel().astype('<u4').tobytes())
for o in bpy.data.objects:
    if o.type=='MESH':
        for m in o.modifiers:
            if m.type=='ARMATURE':m.show_viewport=True
rest=[np.array(b.matrix_local.inverted()) for b in rig.data.bones];clips={};A=[]
for nm,f0,N in (('idle',50,48),('walk',100,32),('run',140,22)):
    clips[nm]=[len(A),N]
    for f in range(f0,f0+N):
        sc.frame_set(f);A.append([(np.array(rig.pose.bones[b].matrix)@rest[i])[:3].ravel() for i,b in enumerate(bones)])
np.array(A,'<f4').tofile(D+'/hero.anim')
P=r['p'];json.dump({'verts':len(uq),'indices':len(inv),'bones':len(bones),'clips':clips,'min':P.min(0).tolist(),'max':P.max(0).tolist(),'dist':{'walk':.47/.60,'run':.86/.38}},open(D+'/hero.json','w'))
print('EXPORT verts',len(uq),'tris',len(inv)//3,'bbox',P.min(0).round(3),P.max(0).round(3),clips)
