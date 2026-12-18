"""Outfit v2 for the hero, built against the portrait: open quarter-zip with a V front, standing collar, shirt collar and plackets,
zip tape and pull, lion crest from the portrait, straight-leg chinos, loafers.  Garments hang off the body instead of hugging it."""
import bpy,bmesh,sys,math,numpy as np
from mathutils import Vector
D=sys.argv[sys.argv.index('--')+1];d=np.load(D+'/hero.npz');V=d['V'].astype(float);T=d['T'];CX=1.25
tb=d['body']&~d['head'];Tb=T[tb];ids=np.unique(Tb)
def cls(P):
    dx=np.abs(P[:,0]-CX);z=P[:,2];arm=(z<.96)&(dx>.19+(.96-z)*.6);s=(dx-.19)*.555+(1.17-z)*.832;return dx,z,arm,s
dxv,zv,armv,sv=cls(V);sd=np.sign(V[:,0]-CX);inb=np.zeros(len(V),bool);inb[ids]=True
sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
# ---- sweater shape: boxy body, straight sleeves
W=V.copy();k=inb&~armv&(zv>.55)&(zv<1.04);RX,RY=.158,.120
q=np.sqrt(((W[k,0]-CX)/RX)**2+(W[k,1]/RY)**2);f=1+sm(1.04,.93,zv[k])*np.maximum(1/np.maximum(q,1e-6)-1,0);W[k,0]=CX+(W[k,0]-CX)*f;W[k,1]*=f
AX={}
for s_ in (-1,1):
    k=inb&armv&(sd==s_)&(sv<.56);P=V[k];c0=P.mean(0);a=np.linalg.svd(P-c0,full_matrices=False)[2][0];a=a if a[2]<0 else -a
    t=(P-c0)@a;tw=np.median(t[(sv[k]>.52)&(sv[k]<.55)]);rad=(P-c0)-np.outer(t,a);r=np.linalg.norm(rad,axis=1)
    Rm=.050-.012*sm(tw-.05,tw,t);W[k]=P+rad*(np.maximum(Rm/np.maximum(r,1e-6),1)-1)[:,None];e1=np.cross(a,[0,1,0]);e1/=np.linalg.norm(e1);AX[s_]=(c0,a,tw,e1,np.cross(a,e1))
# ---- trouser shape: straight leg
L=V.copy()
for s_ in (-1,1):
    k=inb&~armv&(sd==s_)&(zv>-.15)&(zv<.5);px=np.polyfit(zv[k],V[k,0],1);py=np.polyfit(zv[k],V[k,1],1)
    k=inb&~armv&(sd==s_)&(zv>-.23)&(zv<.56);xc=np.polyval(px,zv[k]);yc=np.polyval(py,zv[k]);rx_=V[k,0]-xc;ry_=V[k,1]-yc;r=np.hypot(rx_,ry_)
    Rm=np.interp(zv[k],[-.2,.1,.5],[.053,.061,.084]);f=1+sm(.56,.46,zv[k])*np.maximum(Rm/np.maximum(r,1e-6)-1,0);L[k,0]=xc+rx_*f;L[k,1]=yc+ry_*f
    L[k,0]=CX+s_*np.maximum(s_*(L[k,0]-CX),.006)
for o in [o for o in bpy.data.objects if o.name=='torso']:bpy.data.objects.remove(o)
def mk(name,v,F):
    F=np.asarray(F);used=np.unique(F);re=-np.ones(len(v),int);re[used]=np.arange(len(used));me=bpy.data.meshes.new(name);me.from_pydata([tuple(p) for p in np.asarray(v)[used]],[],[tuple(int(re[i]) for i in t) for t in F]);me.update()
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
def mat(o,col,rough=.8,spec=.1,rib=False,metal=0,img=None,alpha=False):
    m=bpy.data.materials.new(o.name);m.use_nodes=True;nt=m.node_tree;bs=nt.nodes['Principled BSDF'];bs.inputs['Base Color'].default_value=tuple(col)+(1,);bs.inputs['Roughness'].default_value=rough;bs.inputs['Specular'].default_value=spec;bs.inputs['Metallic'].default_value=metal
    if img:
        tx=nt.nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(D+'/'+img);nt.links.new(tx.outputs[0],bs.inputs['Base Color'])
        if alpha:nt.links.new(tx.outputs[1],bs.inputs['Alpha']);m.blend_method='CLIP';m.alpha_threshold=.4;m.shadow_method='NONE'
    if rib:
        at=nt.nodes.new('ShaderNodeAttribute');at.attribute_name='rib';si=nt.nodes.new('ShaderNodeMath');si.operation='SINE';nt.links.new(at.outputs['Fac'],si.inputs[0])
        mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;mr.inputs[2].default_value=1;mr.inputs[3].default_value=.55;mr.inputs[4].default_value=1.25;nt.links.new(si.outputs[0],mr.inputs[0])
        mx=nt.nodes.new('ShaderNodeVectorMath');mx.operation='SCALE';mx.inputs[0].default_value=tuple(col);nt.links.new(mr.outputs[0],mx.inputs['Scale']);nt.links.new(mx.outputs[0],bs.inputs['Base Color'])
        bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.6;bp.inputs['Distance'].default_value=.002;nt.links.new(si.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],bs.inputs['Normal'])
    o.data.materials.append(m)
def cut(bm,co,no,cond=None,clear=True):
    fs=[f for f in bm.faces if cond is None or all(cond(v.co) for v in f.verts)];g=set(fs)
    for f in fs:g.update(f.edges);g.update(f.verts)
    bmesh.ops.bisect_plane(bm,geom=list(g),dist=1e-6,plane_co=co,plane_no=no,clear_outer=clear)
def mods(o,it,off,th):
    m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=it;m=o.modifiers.new('d','DISPLACE');m.direction='NORMAL';m.strength=off;m.mid_level=0;m=o.modifiers.new('t','SOLIDIFY');m.thickness=th;m.offset=-1
c=V[Tb].mean(1);dx,z,arm,s=cls(c)
# skin that shows: hands, neck and the chest inside the V
skin=mk('skin',V,Tb[(arm&(s>.50))|(~arm&(z>1.0)&(dx<.14))]);smooth(skin);mat(skin,(1,1,1),rough=.7,spec=.15,img='skin.png')
# sweater
PZ,VT,VW=1.065,1.2,.052;vn=Vector((.135,0,-.052)).normalized()
sw=mk('sweater',W,Tb[~(arm&(s>.58))&~(~arm&(z<.58))]);bm=bmesh.new();bm.from_mesh(sw.data)
cut(bm,(0,0,.632),(0,0,-1))
for s_ in (-1,1):
    c0,a,tw,e1,e2=AX[s_];cut(bm,tuple(c0+a*tw),tuple(a),cond=lambda p,s_=s_:s_*(p.x-CX)>.3)
    cut(bm,(CX,0,PZ),(s_*vn.x,0,vn.z),cond=lambda p:p.y<.02 and p.z>1.0 and abs(p.x-CX)<.13,clear=False)
inV=lambda p:p.y<.012 and p.z>PZ and abs(p.x-CX)<VW*(p.z-PZ)/(VT-PZ)
bmesh.ops.delete(bm,geom=[f for f in bm.faces if inV(f.calc_center_median())],context='FACES');bm.to_mesh(sw.data);bm.free();smooth(sw)
P=np.array([v.co[:] for v in sw.data.vertices]);dxp,zp,armp,sp=cls(P);rib=np.arctan2(P[:,0]-CX,-P[:,1])*150
for s_ in (-1,1):
    c0,a,tw,e1,e2=AX[s_];k=armp&(np.sign(P[:,0]-CX)==s_);r_=P[k]-c0;rib[k]=np.arctan2(r_@e1,r_@e2)*44
sw.data.attributes.new('rib','FLOAT','POINT').data.foreach_set('value',rib.astype(np.float32))
NAVY=(.008,.011,.028);mods(sw,5,.012,.005);mat(sw,NAVY,rough=.92,rib=True)
# trousers
tr=mk('trousers',L,Tb[~arm&(z>-.22)&(z<.78)]);bm=bmesh.new();bm.from_mesh(tr.data);cut(bm,(0,0,-.178),(0,0,-1));cut(bm,(0,0,.74),(0,0,1));bm.to_mesh(tr.data);bm.free();smooth(tr);mods(tr,4,.006,.004);mat(tr,(.50,.40,.26),rough=.88)
# loafers
def loft(name,secs,col,**kw):
    n=len(secs[0]);vs=[p for sec in secs for p in sec];fs=[]
    for i in range(len(secs)-1):
        for j in range(n):a_=i*n+j;b_=i*n+(j+1)%n;fs.append((a_,b_,b_+n,a_+n))
    fs.append(tuple(range(n))[::-1]);fs.append(tuple(range((len(secs)-1)*n,len(secs)*n)))
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(p) for p in vs],[],fs);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);smooth(o);m=o.modifiers.new('sub','SUBSURF');m.levels=2;m.render_levels=2;mat(o,col,**kw);return o
zf=V[ids,2].min()
for s_ in (-1,1):
    k=inb&~armv&(sd==s_)&(zv<-.17);P2=V[k][:,:2];c2=P2.mean(0);a2=np.linalg.svd(P2-c2,full_matrices=False)[2][0];a2=a2 if a2[1]<0 else -a2;n2=np.array([-a2[1],a2[0]]);t=(P2-c2)@a2;u=(P2-c2)@n2
    t0,t1=t.min()-.006,t.max()+.008;wd=(u.max()-u.min())/2+.001;uc=(u.max()+u.min())/2
    wp=[.55,.8,.92,.97,1,1,.98,.93,.82,.62,.34];hp=[.054,.064,.068,.066,.059,.050,.043,.039,.035,.030,.019]
    for nm,z0,hs,ws,col,kw in (('shoe',zf+.012,1,1,(.10,.045,.02),dict(rough=.3,spec=.5)),('sole',zf,None,1.05,(.02,.015,.012),dict(rough=.7))):
        secs=[]
        for i in range(11):
            tt=t0+(t1-t0)*i/10;sec=[]
            for j in range(12):
                an=2*math.pi*j/12;cu=math.cos(an);su=math.sin(an);xx=wd*wp[i]*ws*math.copysign(abs(cu)**.7,cu);h=hp[i] if hs else .014;zz=z0+h*(.5+.5*math.copysign(abs(su)**.6,su))
                p2=c2+a2*tt+n2*(uc+xx);sec.append((p2[0],p2[1],zz))
            secs.append(sec)
        loft('%s%d'%(nm,s_),secs,col,**kw)
# collars
def ring(name,rx,ry,cy,z0,zb,zfr,gap,flare,col,thick,N=0,n=44,**kw):
    vs=[];fs=[];rb=[];g=math.radians(gap)
    for i in range(n+1):
        th=g+(2*math.pi-2*g)*i/n;f=.5-.5*math.cos(th);zt=zfr+(zb-zfr)*f
        for zz,sc in ((z0,1.2),((z0*2+zt)/3,1.07),((z0+zt*2)/3,1.01),(zt,1.0+flare)):vs.append((CX+rx*sc*math.sin(th),cy-ry*sc*math.cos(th),zz));rb.append((th-math.pi)*N)
        if i:
            b=4*i
            for q_ in range(3):fs.append((b-4+q_,b+q_,b+q_+1,b-3+q_))
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);smooth(o)
    me.attributes.new('rib','FLOAT','POINT').data.foreach_set('value',np.array(rb,np.float32));m=o.modifiers.new('t','SOLIDIFY');m.thickness=thick;m.offset=0;mat(o,col,rib=bool(N),**kw);return o
SHIRT=(.30,.37,.55)
ring('collar',.069,.066,.012,1.165,1.258,1.222,42,.05,NAVY,.006,N=120,rough=.92)
ring('shirt_collar',.063,.060,.012,1.175,1.263,1.229,34,.02,SHIRT,.003,rough=.8)
# things laid on surfaces
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
def patch(name,on,rows,col,lift,uv=False,**kw):
    ev=on.evaluated_get(dg);vs=[];fs=[];nc=len(rows[0]);last=-.1
    for r in rows:
        for x,zz in r:
            ok,loc,nrm,idx=ev.ray_cast(Vector((x,-1,zz)),Vector((0,1,0)))
            if ok and loc.y<.03:last=loc.y
            vs.append((x,last-lift,zz))
    for i in range(len(rows)-1):
        for j in range(nc-1):a_=i*nc+j;fs.append((a_,a_+1,a_+nc+1,a_+nc))
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);smooth(o)
    if uv:
        l=me.uv_layers.new(name='UVMap');xs=[v[0] for v in vs];zs_=[v[2] for v in vs]
        for lp in me.loops:v=vs[lp.vertex_index];l.data[lp.index].uv=((v[0]-min(xs))/(max(xs)-min(xs)),(v[2]-min(zs_))/(max(zs_)-min(zs_)))
    mat(o,col,**kw);return o
edge=lambda zz:VW*(zz-PZ)/(VT-PZ)
zs=np.linspace(PZ-.012,VT+.02,14)
for s_ in (-1,1):
    patch('placket%d'%s_,skin,[[(CX+s_*(max(edge(zz),0)+w),zz) for w in np.linspace(-.03,.012,5)] for zz in zs],SHIRT,.005,rough=.8)
    patch('zip%d'%s_,sw,[[(CX+s_*(max(edge(zz),0)+w),zz) for w in (.0015,.008)] for zz in np.linspace(PZ,VT,12)],(.42,.36,.22),.002,rough=.35,metal=1)
patch('zip_pull',sw,[[(CX-.005,zz),(CX+.005,zz)] for zz in (PZ-.03,PZ-.015,PZ+.002)],(.5,.45,.3),.004,rough=.3,metal=1)
patch('crest',sw,[[(CX+.095+a_,1.052+b_) for a_ in np.linspace(-.016,.016,4)] for b_ in np.linspace(-.019,.019,4)],(1,1,1),.0025,uv=True,img='crest.png',alpha=True,rough=.6)
sc=bpy.context.scene;cam=bpy.data.objects['cam'];sun=bpy.data.objects['sun']
def shot(nm,az,C,scale,rx_,ry_):
    cam.data.ortho_scale=scale;sc.render.resolution_x=rx_;sc.render.resolution_y=ry_;A=math.radians(az);p=C+Vector((math.sin(A),-math.cos(A),0))*4;cam.location=p;cam.rotation_euler=(C-p).to_track_quat('-Z','Y').to_euler();l=Vector((math.sin(A-.6),-math.cos(A-.6),.55));sun.rotation_euler=(-l).to_track_quat('-Z','Y').to_euler();sc.render.filepath='%s/o-%s.png'%(D,nm);bpy.ops.render.render(write_still=True)
for nm,az in (('f',0),('q',40),('s',90),('b',180)):shot(nm,az,Vector((CX,0,.6)),1.95,700,1000)
shot('uf',0,Vector((CX,0,1.2)),.72,900,900);shot('uq',35,Vector((CX,0,1.2)),.72,900,900);shot('cf',0,Vector((CX,0,1.15)),.36,900,900)
bpy.ops.wm.save_as_mainfile(filepath=D+'/hero-outfit.blend')
