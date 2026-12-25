"""The new cast (79 people, 99 looks; Cast/Playground/Models, self-contained .glb) made ready for the game's people engine (opening/people/crowd/crowd.js).
Everybody keeps the skeleton, the proportions, the clothes and the face of the model, and moves with the model's own clips (Idle, Walk, Jog, Speak, Seated ...).
Clips the models do not have (a door, a glass, a lean on the bar ...) are carried over from the game's old skeleton: turn of every bone taken over, lengths their own, feet and seat kept in place.
   forge(models, out, looks, old=[(json, anim)], native={game clip: model clip}, carry=[game clips])
Women and men who hold a glass get the one of the old library (old/women.glass, men.glass: glass=), in the right hand.
writes out.json, out.bin, out.anim, out.morph (mouth: open, O, EE; and the eyelids), out.webp in the format crowd.js reads. kind 4: all colour is in the picture (crowd.glsl.js, fem 4)."""
import json,struct,io,re
from pathlib import Path
import numpy as np
from PIL import Image
CX,FLOOR,SC=1.25,-.238,1.088                       # the engine's model space: x to the left hand, y backwards, z up; floor at -.238; one unit is 1.088 m times the person's own `tall`
AX=np.array([[1,0,0],[0,0,-1],[0,1,0]],float)      # glTF (y up, facing +z) to that
OLD=json.loads((Path(__file__).parent/'old/skeleton.json').read_text());OB,OP=OLD['bones'],OLD['parents'];OI={n:i for i,n in enumerate(OB)}
SIDE={'L':'l','R':'r'}
def old_bone(n):
    """which bone of the old skeleton a joint of the new one follows"""
    m=re.match(r'(.+)\.([LR])$',n);b,s=(m[1],'_'+SIDE[m[2]]) if m else (n,'')
    b={'Root':'pelvis','Hips':'pelvis','Spine':'spine_01','Chest':'spine_03','Neck':'neck_01','Clavicle':'clavicle','UpperArm':'upperarm','Forearm':'lowerarm','Hand':'hand','Index':'index_01','Middle':'middle_01',
            'Ring':'ring_01','Little':'pinky_01','Thumb':'thumb_01','Thigh':'thigh','Shin':'calf','Foot':'foot','Toe':'ball'}.get(b);return b+s if b else 'Head'
class Glb:
    TY={5126:'f4',5123:'u2',5121:'u1',5125:'u4',5120:'i1',5122:'i2'};N={'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1,'MAT4':16}
    def __init__(s,f):
        b=Path(f).read_bytes();n=struct.unpack_from('<I',b,12)[0];s.g=json.loads(b[20:20+n]);s.b=b;s.o=28+n;s.nodes=s.g['nodes'];k=s.g['skins'][0]
        s.jn=[s.nodes[j]['name'] for j in k['joints']];s.J=k['joints'];s.up={c:i for i,x in enumerate(s.nodes) for c in x.get('children',[])};at={j:i for i,j in enumerate(s.J)}
        s.par=[at.get(s.up.get(j),-1) for j in s.J];s.ib=s.acc(k['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float);s.rest=np.linalg.inv(s.ib)[:,:3,3]
        # the matrix over the skeleton (its node, if it hangs from one)
        s.over=np.eye(4);p=s.up.get(s.J[s.par.index(-1)])
        while p is not None:s.over=s.local(s.nodes[p])@s.over;p=s.up.get(p)
        s.ani={a['name']:a for a in s.g['animations']}
        if re.search(r'(^|_)Eli_',Path(f).stem):s.nowatch()
    def nowatch(s):
        """eli-look (24 Dec): Eli wears no watch. Eli_Night has one on the left wrist (the Hardware piece, and the glass and dial marks in Gloss and Base that hang from
        Forearm.L inside its box); Eli_Day and Eli_BlackTie have none, so it came and went between scenes. Those go here, for every page made from him. The tan strap
        (Base, on the forearm and the hand) stays, in his skin's colour: the arm has no skin under it (Eli_Day has the same strap, under his cuff)"""
        P=s.g['meshes'][0]['primitives'];mat=lambda p:s.g['materials'][p['material']]['name'];fl,hl=s.jn.index('Forearm.L'),s.jn.index('Hand.L');hw=[p for p in P if mat(p)=='Hardware']
        if not hw:return
        X=np.concatenate([s.acc(p['attributes']['POSITION']) for p in hw]).astype(float);lo,hi=X.min(0)-.002,X.max(0)+.002
        def own(arr,k):s.g['accessors'].append({'count':len(arr),'type':k,'_arr':arr});return len(s.g['accessors'])-1
        for p in P:
            if mat(p) not in('Gloss','Base'):continue
            X=s.acc(p['attributes']['POSITION']).astype(float);J=s.acc(p['attributes']['JOINTS_0']).astype(int);W=s.acc(p['attributes']['WEIGHTS_0']).astype(float);T=s.acc(p['indices'])[:,0].astype(int).reshape(-1,3)
            r=np.arange(len(X))
            def top(x):
                while r[x]!=x:r[x]=r[r[x]];x=r[x]
                return x
            for a,b,c in T:
                for u,v in((a,b),(b,c)):
                    u,v=top(u),top(v)
                    if u!=v:r[u]=v
            r=np.array([top(x) for x in range(len(X))]);inbox=((X>=lo)&(X<=hi)).all(1)&((W<=.01)|(J==fl)|(J==hl)).all(1)
            box=[c for c in np.unique(r) if inbox[r==c].all()];strap=np.isin(r,[c for c in box if ((J==hl)&(W>.01))[r==c].any()]);bad=np.isin(r,box)&~strap
            if strap.any() and 'COLOR_0' in p['attributes']:
                C=s.acc(p['attributes']['COLOR_0']).copy();hand=((J==hl)&(W>.5)).any(1)&~strap;q,k=np.unique(C[hand],axis=0,return_counts=True);C[strap]=q[k.argmax()]
                p['attributes']['COLOR_0']=own(C,s.g['accessors'][p['attributes']['COLOR_0']]['type'])
            if not bad.any():continue
            keep=~bad;T=T[keep[T].all(1)];new=np.cumsum(keep)-1
            for k,i in list(p['attributes'].items()):p['attributes'][k]=own(s.acc(i)[keep],s.g['accessors'][i]['type'])
            for t in p.get('targets',[]):
                for k,i in list(t.items()):t[k]=own(s.acc(i)[keep],s.g['accessors'][i]['type'])
            p['indices']=own(new[T].reshape(-1,1),'SCALAR')
        s.g['meshes'][0]['primitives']=[p for p in P if mat(p)!='Hardware']
    def acc(s,i):
        a=s.g['accessors'][i]
        if '_arr' in a:return a['_arr']
        v=s.g['bufferViews'][a['bufferView']];o=s.o+v.get('byteOffset',0)+a.get('byteOffset',0);c=s.N[a['type']];t=np.dtype(s.TY[a['componentType']]);st=v.get('byteStride',0)
        if st and st!=c*t.itemsize:q=np.stack([np.frombuffer(s.b,t,c,o+k*st) for k in range(a['count'])])
        else:q=np.frombuffer(s.b,t,a['count']*c,o).reshape(-1,c)
        return q.astype(float)/np.iinfo(t).max if a.get('normalized') else q
    @staticmethod
    def quat(q):x,y,z,w=np.moveaxis(np.asarray(q,float),-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
    def trs(s,n):return [np.array(n.get(k,d),float) for k,d in (('translation',[0,0,0]),('rotation',[0,0,0,1]),('scale',[1,1,1]))]
    def local(s,n):
        if 'matrix' in n:return np.array(n['matrix'],float).reshape(4,4).T
        t,r,c=s.trs(n);m=np.eye(4);m[:3,:3]=s.quat(r)*c;m[:3,3]=t;return m
    def skin(s,name,frames,lids=False):
        """skinning matrices (frames, joints, 3, 4) of one of the model's own clips, in its own space; frames spread over the whole clip. The lids stay open: blinking is a shape"""
        a=s.ani[name];ch={};T=0
        for c in a['channels']:
            q=a['samplers'][c['sampler']];t=s.acc(q['input'])[:,0].astype(float);T=max(T,t[-1])
            if c['target'].get('node') in s.J and c['target']['path']!='weights':ch[c['target']['node'],c['target']['path']]=(t,s.acc(q['output']).astype(float),q.get('interpolation','LINEAR'))
        ts=np.arange(frames)/frames*T;W=np.zeros((frames,len(s.J),4,4))
        order=[];
        def go(i):order.append(i);[go(k) for k,p in enumerate(s.par) if p==i]
        [go(i) for i,p in enumerate(s.par) if p<0]
        for i in order:
            n=s.J[i];t0,r0,c0=s.trs(s.nodes[n]);v={'translation':np.tile(t0,(frames,1)),'rotation':np.tile(r0,(frames,1)),'scale':np.tile(c0,(frames,1))}
            for k in v:
                if (n,k) not in ch or (not lids and s.jn[i].startswith('Lid')):continue
                t,o,ip=ch[n,k];assert ip!='CUBICSPLINE';j=np.clip(np.searchsorted(t,ts,'right')-1,0,max(len(t)-2,0))
                if len(t)==1:v[k][:]=o[0];continue
                u=np.clip((ts-t[j])/(t[j+1]-t[j]),0,1)[:,None]*(ip!='STEP');A,B=o[j],o[j+1]
                if k=='rotation':B=np.where((A*B).sum(1,keepdims=True)<0,-B,B)
                q=A*(1-u)+B*u;v[k]=q/np.linalg.norm(q,axis=1,keepdims=True) if k=='rotation' else q
            L=np.zeros((frames,4,4));L[:,:3,:3]=s.quat(v['rotation'])*v['scale'][:,None,:];L[:,:3,3]=v['translation'];L[:,3,3]=1
            W[:,i]=(W[:,s.par[i]] if s.par[i]>=0 else s.over)@L
        return (W@s.ib)[:,:,:3],T
def swing(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);d=a@b;K=np.array([[0,-c[2],c[1]],[c[2],0,-c[0]],[-c[1],c[0],0]]);return np.eye(3)+K+K@K/(1+d)
class Rig:
    """a skeleton of the new cast in the engine's space, and how its bones lie beside the old one's"""
    def __init__(s,glb,tall):
        s.n=glb.jn;s.par=glb.par;s.k=1/(SC*tall);s.p=s.space(glb.rest);s.i={n:i for i,n in enumerate(s.n)};s.map=[OI[old_bone(n)] for n in s.n];b=np.array(OLD['bind']);s.A=np.tile(np.eye(3),(len(s.n),1,1))
        # turn that lays the new rest pose of a bone along the old one: arms and legs along the bone, feet only about the upright
        for d in 'LR':
            q='_'+SIDE[d]
            for j,c,oj,oc in (('UpperArm','Forearm','upperarm','lowerarm'),('Forearm','Hand','lowerarm','hand'),('Hand','Middle','hand','middle_01'),('Thigh','Shin','thigh','calf'),('Shin','Foot','calf','foot')):
                s.A[s.i[j+'.'+d]]=swing(s.p[s.i[c+'.'+d]]-s.p[s.i[j+'.'+d]],b[OI[oc+q]]-b[OI[oj+q]])
            for f in ('Index','Middle','Ring','Little','Thumb'):s.A[s.i[f+'.'+d]]=s.A[s.i['Hand.'+d]]
            u,v=s.p[s.i['Toe.'+d]]-s.p[s.i['Foot.'+d]],b[OI['ball'+q]]-b[OI['foot'+q]];u,v=[np.array([w[0],w[1],0]) for w in (u,v)];s.A[s.i['Foot.'+d]]=s.A[s.i['Toe.'+d]]=swing(u,v)
    def space(s,v):return (np.asarray(v,float)@AX.T)*s.k+[CX,0,FLOOR]
    def native(s,M):
        """the model's own skinning matrices, taken into the engine's space"""
        R=AX@M[...,:3]@AX.T;t=(M[...,3]@AX.T)*s.k;o=np.array([CX,0,FLOOR]);return np.concatenate([R,(t+o-R@o)[...,None]],-1)
    def carry(s,W,b,hands=False,pose=False):
        """a clip of the old skeleton: W (frames, 42, 3, 4) skinning matrices, b its joints at rest. The hips stand as high as these legs are long and sit as high as the old ones did;
        the shoes stay where they were, and with hands so do the hands (a door handle, a wheel, a desk). pose: gives turns and places instead of matrices"""
        F=len(W);R=W[...,:3];P=np.einsum('fbij,bj->fbi',R,b)+W[...,3];out=np.zeros((F,len(s.n),3,4));G=np.einsum('fjab,jbc->fjac',R[:,s.map],s.A);T=np.zeros((F,len(s.n),3));I=s.i
        hip=lambda q:(q[I['Thigh.L']]+q[I['Thigh.R']])/2
        leg=np.linalg.norm(s.p[I['Thigh.L']]-s.p[I['Shin.L']])+np.linalg.norm(s.p[I['Shin.L']]-s.p[I['Foot.L']]);ol=np.linalg.norm(b[OI['thigh_l']]-b[OI['calf_l']])+np.linalg.norm(b[OI['calf_l']]-b[OI['foot_l']]);h0=(b[OI['thigh_l']]+b[OI['thigh_r']])/2
        for f in range(F):
            # hips: over a seat as high as they were, standing by the length of the legs
            H=(P[f,OI['thigh_l']]+P[f,OI['thigh_r']])/2;t=H.copy();u=np.clip((H[2]-h0[2]+.245)/.19,0,1);u=u*u*(3-2*u);t[2]=H[2]+(hip(s.p)[2]+(H[2]-h0[2])*leg/ol-H[2])*u
            T[f,I['Hips']]=t-G[f,I['Hips']]@(hip(s.p)-s.p[I['Hips']])
            for j,p in enumerate(s.par):
                if s.n[j] in ('Root','Hips'):continue
                T[f,j]=T[f,p]+G[f,p]@(s.p[j]-s.p[p])
            for d in 'LR':
                q='_'+SIDE[d];up=s.p[I['Foot.'+d]][2]-b[OI['foot'+q]][2];s.reach(G[f],T[f],'Thigh.'+d,'Shin.'+d,'Foot.'+d,P[f,OI['foot'+q]]+[0,0,up])
                if hands:s.reach(G[f],T[f],'UpperArm.'+d,'Forearm.'+d,'Hand.'+d,P[f,OI['hand'+q]])
            T[f,I['Root']]=s.p[I['Root']];G[f,I['Root']]=np.eye(3)
        if pose:return G,T
        out[...,:3]=G;out[...,3]=T-np.einsum('fjab,jb->fja',G,s.p);return out
    def reach(s,G,T,a,k,e,to):
        """two bones reach for a point; the bend stays in its plane, hand or foot keeps its turn"""
        a,k,e=[s.i[n] for n in (a,k,e)];A,K,E=T[a],T[k],T[e];l1,l2=np.linalg.norm(K-A),np.linalg.norm(E-K);d=to-A;L=np.clip(np.linalg.norm(d),abs(l1-l2)+.01,(l1+l2)*.9995);d=d/np.linalg.norm(d)
        p=K-A;p=p-d*(p@d);n=np.linalg.norm(p);p=p/n if n>1e-5 else np.array([0,-1.,0]);c=(l1*l1-l2*l2+L*L)/(2*L);K2=A+d*c+p*np.sqrt(max(0,l1*l1-c*c));E2=A+d*L;r1=swing(K-A,K2-A);r2=swing(E-K,E2-K2)
        mv=E2-E;G[a]=r1@G[a];G[k]=r2@G[k];T[k]=K2
        def sub(j):
            T[j]+=mv;[sub(q) for q,x in enumerate(s.par) if x==j]
        sub(e)
    def settle(s,A,hip):
        """a seated clip of the model's own on the game's chairs: the hips where the game's seats have them (y, z), the shoes on the floor in front as they were"""
        G=A[...,:3].copy();T=np.einsum('fjab,jb->fja',G,s.p)+A[...,3];I=s.i;d=np.array([0,*hip])-[0,*((T[:,I['Thigh.L']]+T[:,I['Thigh.R']])/2).mean(0)[1:]]
        for f in range(len(A)):
            to={q:T[f,I['Foot.'+q]]+[0,d[1],0] for q in 'LR'};T[f]+=d
            for q in 'LR':s.reach(G[f],T[f],'Thigh.'+q,'Shin.'+q,'Foot.'+q,to[q])
        T[:,I['Root']]=s.p[I['Root']];return np.concatenate([G,(T-np.einsum('fjab,jb->fja',G,s.p))[...,None]],-1)
    def body(s):
        """the joints of motion.js's 42-bone body with this person's own lengths, laid out as the old one is at rest; and what turns that body's pose into this skeleton's matrices"""
        b=np.array(OLD['bind']);q=b.copy();I=s.i;A=s.A;o=lambda n:OI[n]
        for n,g in (('Hips','pelvis'),('Spine','spine_01'),('Chest','spine_03'),('Neck','neck_01'),('Head','Head')):q[o(g)]=s.p[I[n]]
        q[o('spine_02')]=(s.p[I['Spine']]+s.p[I['Chest']])/2
        for d in 'LR':
            u='_'+SIDE[d];q[o('clavicle'+u)]=s.p[I['Clavicle.'+d]];q[o('upperarm'+u)]=s.p[I['UpperArm.'+d]]
            for j,c,oj,oc in (('UpperArm','Forearm','upperarm','lowerarm'),('Forearm','Hand','lowerarm','hand')):q[o(oc+u)]=q[o(oj+u)]+A[I[j+'.'+d]]@(s.p[I[c+'.'+d]]-s.p[I[j+'.'+d]])
            for f,g in (('Index','index'),('Middle','middle'),('Ring','ring'),('Little','pinky'),('Thumb','thumb')):
                w=q[o('hand'+u)]+A[I['Hand.'+d]]@(s.p[I[f+'.'+d]]-s.p[I['Hand.'+d]]);q[o(g+'_01'+u)]=w;q[o(g+'_02'+u)]=w+b[o(g+'_02'+u)]-b[o(g+'_01'+u)]
            q[o('thigh'+u)]=s.p[I['Thigh.'+d]]
            for j,c,oj,oc in (('Thigh','Shin','thigh','calf'),('Shin','Foot','calf','foot'),('Foot','Toe','foot','ball')):q[o(oc+u)]=q[o(oj+u)]+A[I[j+'.'+d]]@(s.p[I[c+'.'+d]]-s.p[I[j+'.'+d]])
        return q
def pivots(W):
    """where the joints of an old set of clips are at rest, found from its matrices; fingers and toes, which turn about one line only, are put where the hand and foot say"""
    b=np.array(OLD['bind']);o=b.copy()
    for i in range(1,42):
        p=OP[i];M=(W[:,i,:,:3]-W[:,p,:,:3]).reshape(-1,3);t=(W[:,p,:,3]-W[:,i,:,3]).reshape(-1);g=o[p]+b[i]-b[p]
        o[i]=g+np.linalg.lstsq(np.vstack([M,.02*np.eye(3)*len(M)**.5]),np.concatenate([t-M@g,np.zeros(3)]),rcond=None)[0] if not re.search('index|middle|ring|pinky|thumb|ball',OB[i]) else g
    o[0]=(o[OI['thigh_l']]+o[OI['thigh_r']])/2;return o
SEATED=re.compile('sit|stool|drive|desk')
srgb=lambda c:np.where(np.asarray(c)<=.0031308,np.asarray(c)*12.92,1.055*np.maximum(np.asarray(c),1e-9)**(1/2.4)-.055)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
class Atlas:
    """all pictures in one, each once; plain colours are small squares"""
    def __init__(s):s.im={};s.sw={}
    def pic(s,im,tint,cap):
        a=np.asarray(im.convert('RGB'),float)/255
        if min(tint)<.999:a=srgb(np.clip(lin(a)*np.array(tint),0,1))
        im=Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'));im.thumbnail((cap,cap),Image.LANCZOS);k=im.tobytes();s.im.setdefault((im.size,hash(k)),[im,None]);return (im.size,hash(k))
    def colour(s,c):k=tuple(np.clip(np.round(srgb(np.clip(c,0,1))*255),0,255).astype(int));s.sw.setdefault(k,None);return k
    def pack(s,pad=6):
        its=sorted(s.im.values(),key=lambda e:-e[0].size[1]);area=sum((e[0].size[0]+2*pad)*(e[0].size[1]+2*pad) for e in its)+len(s.sw)*256
        for W,H in ((1024,1024),(2048,1024),(2048,2048),(4096,2048),(4096,4096)):
            if area>W*H*.97:continue
            x=y=h=0;ok=True;pl=[]
            for e in its:
                w,g=e[0].size[0]+2*pad,e[0].size[1]+2*pad
                if x+w>W:x=0;y+=h;h=0
                if y+g>H:ok=False;break
                pl.append((e,x,y));x+=w;h=max(h,g)
            if not ok:continue
            y+=h;x=0;sq=[]
            for k in s.sw:
                if x+16>W:x=0;y+=16
                sq.append((k,x,y));x+=16
            if y+16<=H:break
        else:raise SystemExit('the pictures do not fit')
        out=np.zeros((H,W,3),'u1')
        for e,x,y in pl:
            a=np.pad(np.asarray(e[0]),((pad,pad),(pad,pad),(0,0)),'edge');out[y:y+a.shape[0],x:x+a.shape[1]]=a;e[1]=(x+pad,y+pad,*e[0].size)
        for k,x,y in sq:out[y:y+16,x:x+16]=k;s.sw[k]=((x+8)/W,(y+8)/H)
        s.size=(W,H);return Image.fromarray(out)
# a striped shirt: its back and sleeves came from a sliver of the picture, a few stripes blown up into waves. The back takes the plain half twice (no buttons, no pocket),
# with a seam down the middle, the sleeves as many stripes as go round an arm
def striped(nm,g,a,ps,uv):
    if nm!='Cloth stripe':return uv
    uv=uv.copy();J=g.acc(a['JOINTS_0']).astype(int);n=len(ps);bn=np.array(g.jn)[J[np.arange(n),g.acc(a['WEIGHTS_0']).argmax(1)]];arm=np.array([bool(re.match('Clavicle|UpperArm|Forearm|Hand',x)) for x in bn]);bk=np.isin(bn,['Hips','Spine','Chest'])&(g.acc(a['NORMAL'])[:,2]<.05)
    uv[arm,0]=.08+(uv[arm,0]-.029)/.092*.35;uv[bk,0]=np.clip(.46-1.9*np.abs(ps[bk,0]),.03,.97);uv[bk,1]=np.clip(.26+(1.44-ps[bk,1])*1.37,.2,.98);return uv
def lighter(pos,nrm,uv,grp,tri,cell,uvcell):
    """a lighter index list: vertices close together that face the same way, on the same piece of picture, become one"""
    key=np.concatenate([np.round(pos/cell[:,None]),np.round(nrm*1.2),np.floor(uv/uvcell),grp[:,None]],1).astype(np.int64);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);m=first[inv.reshape(-1)];t=m[tri];return t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])]
def look_of(who,tall,cast,face):
    # the last four are tints: 1 leaves the picture's own colours
    return {'model':None,'outfit':who,'face':face,'hairdo':who,'tall':round(tall,4),'skin':[1,1,1],'hair':[1,1,1],'sweater':[1,1,1],'trousers':[1,1,1],'shirt':[1,1,1],'shoe':[1,1,1],'metal':[.5,.5,.5],'cast':cast}
def forge(models,out,looks,old=(),native=None,carry=(),frames=30,cap=512,kind=4,seat=(.172,.322),key=None,mixed=None,glass=None,spare=None,extras=None,made=None):
    """looks: {id: model file name without .glb}. native: {game's clip: the model's clip}. carry: clips taken over from `old`, a list of (json, anim) whose first match counts. All of one kind of skeleton (men or women).
    key: the name the engine knows the set by (else the file's). mixed: {id: {body, head, hairdo (else the head's own), hair, skin, sweater, trousers, shoe (tints)}}: more people out of the parts of those above, for a crowd.
    spare: {id: (model, 'body head hair')}: models that only lend these parts to the mixed ones and are nobody here
    extras: {name: f(rig, posed) -> [pieces]}: small rigid things (a glass, a tray, a violin) in info.extras, drawn for whoever names them (crowd.js: look.extras). A piece is a dict:
      bone (name), P (n,3) the engine's space at rest, T (m,3), C (n,3) or (3,) linear colour, N (else from the triangles), gloss 0..1, part (2: shines like metal). Its colours become small squares of the picture.
      posed(clip) gives that clip of this set as it will be written, (frames, joints, 3, 4), to fit a thing to a hand.
    made: {clip: f(rig, posed) -> (matrices (frames, joints, 3, 4), seconds)}: clips made here rather than taken from a model (a wave). Without extras and made nothing changes."""
    models=Path(models);out=Path(out);at=Atlas();V=[];IX=[];off=0;info={'kind':kind,'outfits':{},'faces':[],'hairdos':{},'looks':{},'lods':{},'glass':[0,0]};rig=None;todo=[];seen={}
    base=None
    spare=spare or {};wants={k:v[1].split() for k,v in spare.items()}
    for who,name in {**looks,**{k:v[0] for k,v in spare.items()}}.items():
        g=Glb(models/(name+'.glb'));P=g.g['meshes'][0]['primitives'];pos=[g.acc(p['attributes']['POSITION']) for p in P];top=max(p[:,1].max() for p in pos);head=g.rest[g.jn.index('Head')][1]
        # `tall`: how this person stands beside the old hero, whose head joint is as high as Eli's is here
        tall=float(head/HEAD_AT);r=Rig(g,tall)
        if rig is None:rig,first=r,g
        else:assert r.n==rig.n,(name,'another skeleton');assert np.abs(r.p-rig.p).max()<.012,(name,'other proportions',np.abs(r.p-rig.p).max())
        if name in seen:info['looks'][who]={**info['looks'][seen[name]]};continue
        seen[name]=who;lid=[g.jn.index('Lid.R'),g.jn.index('Lid.L')];sk,_=g.skin('Idle',120,lids=True);move=np.zeros((2,3))
        for q,j in enumerate(lid):
            hd=g.jn.index('Head');rel=np.linalg.inv(np.concatenate([sk[:,hd],np.tile([[[0,0,0,1]]],(120,1,1))],1))@np.concatenate([sk[:,j],np.tile([[[0,0,0,1]]],(120,1,1))],1);w=np.einsum('fab,b->fa',rel,[*g.rest[j],1])[:,:3]-g.rest[j];move[q]=w[np.linalg.norm(w,axis=1).argmax()]
        bald=not any('Hair' in x['name'] or x['name'].startswith('Espresso') for x in (g.g['materials'][p['material']] for p in P))
        parts={'body':[],'head':[],'hair':[]};hd={g.jn.index(n) for n in g.jn if re.match('Head|Jaw|Lid|Brow|Forelock|Pony|Visor',n)}
        for p,ps in zip(P,pos):
            a=p['attributes'];m=g.g['materials'][p['material']];pb=m['pbrMetallicRoughness'];f=np.array(pb.get('baseColorFactor',[1,1,1,1])[:3],float);n=len(ps);uv=g.acc(a['TEXCOORD_0']).astype(float);col=g.acc(a['COLOR_0'])[:,:3].astype(float) if 'COLOR_0' in a else None;dark=np.zeros(n)
            W=g.acc(a['WEIGHTS_0']).astype(float);J=g.acc(a['JOINTS_0']).astype(int);W=W/W.sum(1,keepdims=True);tr=g.acc(p['indices'])[:,0].astype(int).reshape(-1,3);nm=m['name']
            hw=np.where(np.isin(J,list(hd)),W,0).sum(1);hair='Hair' in nm or nm.startswith('Espresso') ;where='hair' if hair else 'head' if hw.mean()>.6 else 'body'
            if who in wants and where not in wants[who]:continue
            if nm.startswith('Portrait') and bald:                 # the portrait is thrown on the head from the front, brows and all: the back of a bald head takes the plain skin at the top of the picture
                b=(g.acc(a['NORMAL'])[:,2]<-.1)&(ps[:,2]<np.median(ps[:,2]));uv[b,1]=.02+.06*uv[b,1]
            uv=striped(nm,g,a,ps,uv)
            if 'baseColorTexture' in pb:
                im=Image.open(io.BytesIO(g.b[g.o+(v:=g.g['bufferViews'][g.g['images'][g.g['textures'][pb['baseColorTexture']['index']]['source']]['bufferView']]).get('byteOffset',0):][:v['byteLength']]));face=m['name'].startswith('Portrait');src=('pic',at.pic(im,f,cap if face or max(im.size)<=cap else cap))
                if col is not None:dark=1-np.clip(col@[.3,.5,.2],0,1)
            elif col is not None:q=np.round(srgb(np.clip(col*f,0,1))*31)/31;src=('cols',[at.colour(lin(c)) for c in q])
            else:src=('cols',[at.colour(f)]*n)
            mo=np.stack([g.acc(t['POSITION']).astype(float) if 'POSITION' in t else np.zeros((n,3)) for t in p.get('targets',[{},{},{}])]);bl=np.einsum('vk,vkc->vc',np.where(J==lid[0],W,0)+0,np.tile(move[0],(n,4,1)))+np.einsum('vk,vkc->vc',np.where(J==lid[1],W,0)+0,np.tile(move[1],(n,4,1)))
            rough=pb.get('roughnessFactor',1);metal=pb.get('metallicFactor',0);foot=np.where(np.isin(J,[g.jn.index(x) for x in ('Foot.L','Foot.R','Toe.L','Toe.R')]),W,0).sum(1)
            mat=np.full(n,5 if re.match('skin|Portrait|mouth|shade',nm) else 3 if nm.startswith('Trouser') else 1 if re.match('Cloth|Knit|Linen',nm) else 4);mat[(foot>.6)&(mat!=5)]=9
            if (mat==4).all() and nm.startswith('Tint') and n>150 and np.where(np.isin(J,[g.jn.index(x) for x in ('Hips','Thigh.L','Thigh.R','Shin.L','Shin.R')]),W,0).sum(1).mean()>.8:mat[:]=3   # a skirt takes the tint of trousers
            parts[where].append(dict(pos=r.space(ps),nrm=g.acc(a['NORMAL'])@AX.T,uv=uv,src=src,W=W,J=J,tri=tr,mo=np.concatenate([mo,bl[None]])@AX.T*r.k,dark=dark,gloss=np.clip(1-rough,0,1),part=1 if hair else 2 if metal>.3 else 0,mat=mat))
        todo.append((who,parts));info['looks'][who]=look_of(who,tall,name,len(info['faces']))
        info['faces'].append({'range':None,'skin':[.6,.4,.3],'name':who})
    def posed(c):
        """a clip of this set as it is written below"""
        if c in (native or {}):
            nc=native[c];T=max(first.acc(q['input']).max() for q in first.ani[nc]['samplers']);M,_=first.skin(nc,max(8,int(round(T*frames))));M=rig.native(M);return rig.settle(M,seat) if nc=='Seated' and seat else M
        for js,an in old:
            I=json.loads(Path(js).read_text())
            if c in I['clips']:W=np.fromfile(an,'<f4').reshape(-1,I['bones'],3,4)[:,:42].astype(float);a,k=I['clips'][c];return rig.carry(W[a:a+k],pivots(W),bool(SEATED.search(c)))
        raise KeyError(c)
    held=[]
    for name,f in (extras or {}).items():
        ps=[]
        for d in f(rig,posed):
            P=np.asarray(d['P'],float);T=np.asarray(d['T'],int).reshape(-1,3);C=np.broadcast_to(np.asarray(d['C'],float),P.shape);N=d.get('N')
            if N is None:
                N=np.zeros_like(P);fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
                for k in range(3):np.add.at(N,T[:,k],fn)
            q=np.round(srgb(np.clip(C,0,1))*31)/31;ps.append(dict(d,P=P,T=T,N=np.asarray(N,float),cols=[at.colour(lin(c)) for c in q]))
        held.append((name,ps))
    pic=at.pack();MO=[];end=0
    for q,(who,parts) in enumerate(todo):
        for where in ('body','head','hair'):
            fulls=[];st=off
            for d in parts[where]:
                n=len(d['pos'])
                if d['src'][0]=='pic':x,y,w,h=at.im[d['src'][1]][1];uv=(np.clip(d['uv'],0,1)*[w-1,h-1]+[x+.5,y+.5])/at.size
                else:uv=np.array([at.sw[k] for k in d['src'][1]])
                v=np.zeros(n,np.dtype([('p','<f4',3),('n','i1',4),('uv','<u2',2),('j','u1',4),('w','u1',4),('m','u1',4)]));v['p']=d['pos'];nn=d['nrm']/np.maximum(np.linalg.norm(d['nrm'],axis=1,keepdims=True),1e-9);v['n'][:,:3]=np.round(nn*127);v['uv']=np.round(np.clip(uv,0,1)*65535)
                wt=np.floor(d['W']*255+.5).astype(int);wt[np.arange(n),wt.argmax(1)]+=255-wt.sum(1);v['w']=wt;v['j']=np.where(wt>0,d['J'],0);v['m'][:,0]=d['mat'];v['m'][:,1]=np.round(d['dark']*255);v['m'][:,2]=round(float(d['gloss'])*255);v['m'][:,3]=d['part']
                V.append(v);MO.append(d['mo']);fulls.append((d['pos'],nn,uv,np.full(n,len(fulls)),d['tri']+off-st,n));off+=n
            rng=[end,0]
            if fulls:
                P0,N0,U0,G0=[np.concatenate([f[k] for f in fulls]) for k in range(4)];T0=np.concatenate([f[4] for f in fulls]);lv=[T0]
                for c in ((.011,.02) if where=='head' else (.016,.032)):lv.append(lighter(P0,N0,U0,G0,T0,np.full(len(P0),c),(40 if where=='hair' else 28)/max(at.size)))
                rs=[]
                for t in lv:
                    if rs and t.size>.8*rs[-1][1]:rs.append(rs[-1]);continue                      # hardly lighter: the same one again
                    IX.append((t+st).astype('<u4').reshape(-1));rs.append([end,t.size]);end+=t.size
                rng=rs[0];info['lods'][str(rng[0])]=rs
            if not rng[1] and where!='hair':continue
            if where=='body':info['outfits'][who]=rng
            elif where=='head':info['faces'][q]['range']=rng
            elif rng[1]:info['hairdos'][who]=rng
            else:info['looks'][who]['hairdo']=None
    src=[]
    for js,an in old:
        I=json.loads(Path(js).read_text());W=np.fromfile(an,'<f4').reshape(-1,I['bones'],3,4)[:,:42].astype(float);src.append((I,W,pivots(W)))
    if glass:                          # the glass sits in the new hand as it sat in the old one
        G=Path(glass).read_bytes();n,m=np.frombuffer(G,'<u4',2);v=np.frombuffer(G,V[0].dtype,n,8).copy();h=rig.i['Hand.R'];A=rig.A[h];v['p']=(v['p']-src[0][2][OI['hand_r']])@A+rig.p[h]
        v['n'][:,:3]=np.round(v['n'][:,:3].astype(float)@A);v['j']=h;v['w']=[255,0,0,0];V.append(v);MO.append(np.zeros((4,n,3)));IX.append((np.frombuffer(G,'<u4',m,8+int(n)*32)+off).astype('<u4'));info['glass']=[end,int(m)];info['lods'][str(end)]=[[end,int(m)]]*3;off+=int(n);end+=int(m)
    if held:info['extras']={}
    for name,ps in held:                   # the things in hands: each piece wholly on its bone, its colours from the squares
        st=end
        for d in ps:
            n=len(d['P']);v=np.zeros(n,V[0].dtype);v['p']=d['P'];nn=d['N']/np.maximum(np.linalg.norm(d['N'],axis=1,keepdims=True),1e-9);v['n'][:,:3]=np.round(nn*127);v['uv']=np.round(np.clip(np.array([at.sw[k] for k in d['cols']]),0,1)*65535)
            v['j'][:,0]=rig.i[d['bone']];v['w'][:,0]=255;v['m'][:,0]=d.get('mat',4);v['m'][:,2]=round(float(d.get('gloss',.3))*255);v['m'][:,3]=d.get('part',0)
            V.append(v);MO.append(np.zeros((4,n,3)));IX.append((d['T'].reshape(-1)+off).astype('<u4'));off+=n;end+=d['T'].size
        info['extras'][name]=[st,end-st];info['lods'][str(st)]=[[st,end-st]]*3
    V=np.concatenate(V);IX=np.concatenate(IX);MO=np.concatenate(MO,1);info.update(verts=len(V),indices=len(IX),totalIndices=len(IX),bones=len(rig.n),bone_names=rig.n,parents=rig.par,bind=rig.p.round(4).tolist())
    lo=np.nonzero(np.abs(MO).max((0,2))>1e-6)[0];a0,a1=int(lo[0]),int(lo[-1])+1;sc=[max(float(np.abs(m).max()),1e-6) for m in MO];q=np.zeros((a1-a0,4,4),'i1')
    for k in range(4):q[:,k,:3]=np.round(MO[k,a0:a1]/sc[k]*127)
    info['morph']={'at':a0,'n':a1-a0,'keys':['open','O','EE','blink'],'scale':[round(x,6) for x in sc]}
    # ---- the clips: the models' own first, then those carried over
    clips={};dur={};AN=[];f0=0
    def put(n,M,d):
        nonlocal f0
        clips[n]=[f0,len(M)];dur[n]=round(float(d),4);AN.append(M.astype('<f4'));f0+=len(M)
    for n,c in (native or {}).items():
        T=max(first.acc(q['input']).max() for q in first.ani[c]['samplers']);k=max(8,int(round(T*frames)));M,_=first.skin(c,k);M=rig.native(M);put(n,rig.settle(M,seat) if c=='Seated' and seat else M,T)
    for n in carry:
        I,W,b=next(x for x in src if n in x[0]['clips']);a,k=I['clips'][n];put(n,rig.carry(W[a:a+k],b,bool(SEATED.search(n))),I['dur'][n])
    for n,f in (made or {}).items():M,d=f(rig,posed);put(n,np.asarray(M,float),d)
    once=[n for n in clips if n in ONCE];info['clips']=clips;info['dur']=dur
    if once:info['once']=once                 # played once and held at the end (people/npcstep.js, systems/moves13.js)
    info['dist']={n:round(stride(rig,AN,clips,n),3) for n in ('walk','run') if n in clips}
    b=V['p'];info['min']=[float(x) for x in b.min(0)];info['max']=[float(x) for x in b.max(0)]
    key=key or out.name;L=info['looks']
    for who,m in (mixed or {}).items():
        b,h=L[m['body']],L[m['head']];L[who]={**look_of(who,m.get('tall',h['tall']),None,h['face']),'outfit':b['outfit'],'hairdo':L[m.get('hairdo',m['head'])]['hairdo'],**{k:m[k] for k in ('hair','skin','sweater','trousers','shoe') if k in m}}
    for k in spare:del L[k]
    for l in info['looks'].values():l['model']=key
    if 'Pony.01' in rig.i:info['tail']={'bones':[rig.i['Pony.0%d'%k] for k in (1,2,3)],'at':[*[rig.p[rig.i['Pony.0%d'%k]].round(4).tolist() for k in (1,2,3)],(rig.p[rig.i['Pony.03']]*2-rig.p[rig.i['Pony.02']]).round(4).tolist()]}
    out.parent.mkdir(parents=True,exist_ok=True);w=lambda e,d:Path(str(out)+e).write_bytes(d)
    w('.bin',V.tobytes()+IX.tobytes());w('.anim',np.concatenate(AN).tobytes());w('.morph',q.tobytes());w('.json',json.dumps(info,separators=(',',':')).encode());pic.save(str(out)+'.webp',quality=90,method=6)
    print('%s: %d looks, %d vertices, %d frames, picture %s'%(out.name,len(looks),len(V),f0,pic.size),{e:Path(str(out)+e).stat().st_size//1024 for e in ('.bin','.anim','.morph','.webp')});return rig
def stride(rig,AN,clips,n):
    """how far one cycle carries: the speed of the shoe that is on the ground, times the cycle"""
    A=np.concatenate(AN)[clips[n][0]:][:clips[n][1]];F=len(A);d=0;c=0
    ps=[np.einsum('fab,b->fa',A[:,rig.i['Toe.'+s],:,:3],rig.p[rig.i['Toe.'+s]])+A[:,rig.i['Toe.'+s],:,3] for s in 'LR']
    v=[]
    for f in range(F):
        z=[p[f,2] for p in ps];k=int(np.argmin(z));v.append(ps[k][(f+1)%F,1]-ps[k][f,1])
    v=np.array(v);v=v[v>np.median(v)*.3];return float(np.median(v)*F)
ONCE={'jab','cross','hook','kick','block','hit','jump','sitdown','standup','checktime','fall','getup','hithead','hitgut','shove','pickup','reach','kneel','kneelup'}
HEAD_AT=1.65/1.016       # Eli's head joint is 1.65 m up; he stands 1.016 beside the old hero
