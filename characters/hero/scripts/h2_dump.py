import bpy,sys,bmesh,numpy as np
out=sys.argv[sys.argv.index('--')+1]
b=bpy.data.objects['basemesh6'];h=bpy.data.objects['hair6'];me=b.data
bm=bmesh.new();bm.from_mesh(me);bmesh.ops.triangulate(bm,faces=bm.faces);bm.verts.ensure_lookup_table()
seen={};isl=[]
for v in bm.verts:
    if v.index in seen:continue
    st=[v];seen[v.index]=len(isl);n=0
    while st:
        x=st.pop();n+=1
        for e in x.link_edges:
            y=e.other_vert(x)
            if y.index not in seen:seen[y.index]=len(isl);st.append(y)
    isl.append(n)
co=np.array([v.co[:] for v in bm.verts]);iid=np.array([seen[i] for i in range(len(co))]);isz=np.array(isl)[iid]
uvl=bm.loops.layers.uv['map1'];T=np.array([[l.vert.index for l in f.loops] for f in bm.faces]);U=np.array([[l[uvl].uv[:] for l in f.loops] for f in bm.faces]);M=np.array([f.material_index for f in bm.faces])
hb=bmesh.new();hb.from_mesh(h.data);bmesh.ops.triangulate(hb,faces=hb.faces);hl=hb.loops.layers.uv[0]
np.savez(out+'/bust.npz',v=co,T=T,U=U,M=M,isz=isz,hv=np.array([v.co[:] for v in hb.verts]),hT=np.array([[l.vert.index for l in f.loops] for f in hb.faces]),hU=np.array([[l[hl].uv[:] for l in f.loops] for f in hb.faces]))
print('saved',co.shape,T.shape)
