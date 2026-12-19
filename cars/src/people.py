"""Drivers for the racing roads: the game's own artist-made people, seated at the 911's wheel, reduced to a small triangle budget.
Three steps, from the project folder that holds wt-game/ and character-work/:
  blender --background --factory-startup --disable-autoexec character-work/friends/theo/theo.blend --python wt-game/cars/src/people.py -- dump <work folder>
  python3 wt-game/cars/src/people.py pose <work folder>       poses the full meshes (hero, cast hair, women) -> <work>/<name>.npz, writes media/people.png
  blender --background --factory-startup --disable-autoexec --python wt-game/cars/src/people.py -- <work folder>    reduces them -> media/people.json + people.dat
Everyone sits in the 911's own coordinates (wheel centre -.337 .331 .817); a car with another wheel says in its json how far to move them (`seat`)."""
import sys,os,json,struct
from pathlib import Path
import numpy as np
HERE=Path(os.path.abspath(__file__)).parent;GAME=HERE.parents[1];CW=GAME.parent/'character-work';MEDIA=HERE.parent/'media'
np.seterr(all='ignore')
CREDIT='Head and hair models by Vincent Freelance (sketchfab.com/VincentFreelance), CC BY 4.0 (creativecommons.org/licenses/by/4.0), adapted.  Men in traffic: Microsoft Rocketbox and VALID avatars, MIT, adapted'
# who: hair style in cast (None = his own), colours of sweater, shirt, trousers (sRGB bytes), atlas cell of the face and hair, triangles wanted per piece
CHINO=(152,138,108)
MEN=dict(
 eli=dict(style='eli',sweater=(20,26,48),shirt=(158,180,206),trousers=CHINO,budget=dict(face=4200,hair=6800,eyes=500,skin=2000,top=3400,legs=900,shirt=500)),
 theo=dict(style='theo',sweater=(62,78,100),shirt=(196,200,206),trousers=(70,72,78),budget=dict(face=1500,hair=2000,eyes=160,skin=800,top=1300,legs=200,shirt=200,glasses=300)))
# the two plain men come from character-work/men (Rocketbox avatars): face number and outfit there, own colours; hair is part of the head
ROCKET=dict(
 man1=dict(outfit='blazer',face=5,top=(78,82,92),third=(196,198,202),bottom=(46,48,58),budget=dict(face=1900,eyes=200,skin=900,top=1300)),
 man2=dict(outfit='knit',face=2,top=(88,38,36),third=(150,150,150),bottom=(40,40,48),budget=dict(face=2600,eyes=200,skin=900,top=1200)))
# with CROWD_MEN=False the two are the hero's body and face with other hair from character-work/cast
CROWD_MEN=True
CAST=dict(
 man1=dict(style='student-a',sweater=(92,96,104),shirt=(206,208,212),trousers=(60,62,74),budget=dict(face=1300,hair=1900,eyes=90,skin=700,top=1100,legs=200,shirt=160)),
 man2=dict(style='regent-b',sweater=(104,44,40),shirt=(206,200,186),trousers=(48,46,52),budget=dict(face=1300,hair=1900,eyes=90,skin=700,top=1100,legs=200,shirt=160)))
if CROWD_MEN:CAST={}
else:ROCKET={}
WOMEN=dict(
 aria=dict(outfit='slip',face=1,hairdo='waves',top=(196,158,112),bottom=(196,158,112),metal=(214,178,108),budget=dict(face=2600,hair=5200,eyes=240,skin=2600,top=1600,metal=160)),
 woman=dict(outfit='halter',face=0,hairdo='bob',top=(58,96,104),bottom=(34,34,42),metal=(180,180,184),budget=dict(face=1300,hair=2000,eyes=90,skin=1200,top=900,metal=0)))
# atlas: hero.png as it is, with our extra pictures in its empty corner. x y w h in pixels of 2048 x 1024
CELL=dict(eli_face=(0,0,1024,1024),eli_hair=(1024,0,512,512),eli_eyes=(1536,0,256,256),crest=(1792,0,256,256),
 aria_face=(1024,512,512,384),aria_eyes=(1024,896,128,128),woman_eyes=(1152,896,128,128),
 aria_hair=(1536,256,256,256),woman_hair=(1792,256,256,256),woman_face=(1792,512,256,256),theo_face=(1536,512,256,256),theo_hair=(1280,896,128,128),theo_eyes=(1408,896,128,128),
 man1_face=(1536,768,256,256),man2_face=(1792,768,256,256))
if not CROWD_MEN:CELL.update(man1_face=(1536,768,256,192),man2_face=(1792,768,256,192),man1_hair=(1536,960,256,64),man2_hair=(1792,960,256,64))
DT=np.dtype([('p','<f4',3),('n','i1',4),('u','<u2',2),('b','u1',4),('w','u1',4),('m','u1',4)])
def load(f,n):
    raw=open(f,'rb').read();return np.frombuffer(raw,DT,n),np.frombuffer(raw,'<u4',-1,n*32).reshape(-1,3)
def skinned(v,M):
    """M: bones x 3 x 4"""
    w=v['w']/255.;w=w/w.sum(1,keepdims=True);A=np.einsum('vk,vkij->vij',w,M[v['b']]);p=v['p'].astype(float);n=v['n'][:,:3]/127.
    P=np.einsum('vij,vj->vi',A[:,:,:3],p)+A[:,:,3];N=np.einsum('vij,vj->vi',A[:,:,:3],n);return P,N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def put(out,name,P,N,U,T,col,mat):
    """a piece as a welded mesh with its own vertices"""
    u=np.unique(T);re=-np.ones(len(P),int);re[u]=np.arange(len(u));c=np.broadcast_to(np.asarray(col,float),(len(P),3))[u]
    out[name]=dict(P=P[u],N=N[u],U=U[u],T=re[T],C=c,k=mat)
def tidy(p,T):
    """Eli's hair without the loose strands that hang over his brow: cards that lie wholly on the front of the forehead and reach below the hairline"""
    _,k=np.unique(np.round(p*2e4).astype(int),axis=0,return_inverse=True);F=k.ravel()[T];g=np.arange(F.max()+1)
    while True:
        q=g.copy();m=q[F].min(1)
        for j in range(3):np.minimum.at(q,F[:,j],m)
        q=q[q]
        if (q==g).all():break
        g=q
    c=g[F[:,0]];keep=np.ones(len(T),bool)
    for u in np.unique(c):
        z=p[T[c==u]].reshape(-1,3)
        if z[:,1].max()<-.045 and z[:,2].min()<1.39 and z[:,2].max()<1.412:keep[c==u]=False
    print('strands off the brow',len(T)-keep.sum(),'triangles');return T[keep]
def men():
    # the seated pose is the one the enter-the-car scene ends on, at the scale of a man in a 911, solved again so the head clears the roof
    src=(GAME/'entercar'/'src'/'rig.py').read_text().replace('SC=1.088','SC=%g'%SCALE).replace('Path(__file__)',"Path(%r)"%str(GAME/'entercar'/'src'/'rig.py'));g={};exec(compile(src,'rig.py','exec'),g)
    k=lambda v:(lambda t:np.asarray(v,float) if np.ndim(v) else v);WC=np.array([-.337,.331,.817]);WR=.172;WU=np.array([0,.38,.925]);WA=np.array([0,.925,-.38])
    def grip(deg,s):
        a=np.radians(deg);out=np.sin(a)*np.array([1.,0,0])+np.cos(a)*WU;h=g['hold'](WC+WR*out-WA*.012,WA*.75-out*.15+np.array([0,0,.35]),-out+WA*.1,s);return lambda t,P,sh,Df,s_:h(t,P,sh,Df)
    up=-34;c=dict(hip=k(HIP),hd=k(0.),pitch=k(PITCH),roll=k(0.),bend=k(10.),side=k(0.),twist=k(0.),nod=k(NOD),tilt=k(0.),turn=k(0.),footL=k([-.430,.470,.338]),toeL=k(0.),tipL=k(up),footR=k([-.245,.485,.338]),toeR=k(4.),tipR=k(up),
     kneeL=k([.34,-.8,.8]),kneeR=k([.24,-.8,.8]),elbowL=k([.30,.35,-.9]),elbowR=k([.30,.35,-.9]),fwdL=k(12.),fwdR=k(12.),handL=grip(-74,'L'),handR=grip(74,'R'))
    P=g['solve'](c,0);print('reach missed by',P.miss);M=np.array([np.c_[P.D[i]*g['SC'],P.X[i]-P.D[i]@g['HEAD'][i]*g['SC']] for i in range(19)])
    v,I=load(GAME/'entercar'/'media'/'hero.bin',49995);m=v['m'][I[:,0],0];P_,N_=skinned(v,M);U=v['u']/65535.
    res={}
    skin=np.array([158,98,64.])
    J=json.loads((CW/'cast'/'cast-hair.json').read_text());hv,hI=load(CW/'cast'/'cast-hair.bin',J['verts'])
    for who,d in {**MEN,**CAST}.items():
        if who=='theo':res[who]=theo(d,M,v,I,m,P_,N_,g);continue
        o={};cell=lambda n:np.array([CELL[n][0]/2048,CELL[n][1]/1024,CELL[n][2]/2048,CELL[n][3]/1024]);own=who=='eli'
        f=cell(who+'_face');Uf=np.c_[f[0]+U[:,0]*2*f[2],f[1]+U[:,1]*f[3]]
        put(o,'face',P_,N_,Uf,I[m==1],(255,)*3,17);put(o,'eyes',P_,N_,U,I[m==3],(255,)*3,17);put(o,'skin',P_,N_,U*0,I[m==5],skin*(1 if who!='man2' else TAN),18)
        put(o,'top',P_,N_,U*0,I[m==6],d['sweater'],9);put(o,'shirt',P_,N_,U*0,I[m==7],d['shirt'],0);put(o,'legs',P_,N_,U*0,I[m==8],d['trousers'],0)
        if own:
            put(o,'hair',P_,N_,U,tidy(v['p'],I[m==2]),(255,)*3,17);put(o,'crest',P_,N_,U,I[m==4],(255,)*3,17);put(o,'shoes',P_,N_,U*0,I[(m==9)|(m==10)],(96,58,36),8);put(o,'zip',P_+N_*.0025,N_,U*0,I[m==11],(172,172,178),3);d['budget'].update(shoes=500,zip=48,crest=18)
        else:
            s=next(s for s in J['styles'] if s['name']==d['style']);T=hI[s['first']//3:(s['first']+s['count'])//3];a,b=s['vertFirst'],s['vertFirst']+s['vertCount'];w=hv[a:b].copy();Q,QN=skinned(w,M);x,y,cw,ch=s['cellPixels'];x,y,cw,ch=x/J['atlas']['width'],y/J['atlas']['height'],cw/J['atlas']['width'],ch/J['atlas']['height']
            q=w['u']/65535.;c_=cell(who+'_hair');put(o,'hair',Q,QN,np.c_[c_[0]+(q[:,0]-x)/cw*c_[2],c_[1]+(q[:,1]-y)/ch*c_[3]],T-a,(255,)*3,17)
        res[who]=o
    return res
def theo(d,M,v,I,m,P_,N_,g):
    """Theo Park's own head, hair and glasses (character-work/friends) on the same body; <work>/theo-raw.npz comes from the dump step"""
    Z=np.load(WORK/'theo-raw.npz');o={};U=v['u']*0/65535.;hm=np.unique(I[m==1]);hv=v[hm];shift=np.array([g['HEAD'][3][i]-Z['neck'][i] for i in range(3)])
    for n,piece,mat in(('head','face',17),('eyes','eyes',17),('hair','hair',17),('glasses','glasses',3)):
        P=Z[n+'_P']+shift;T=Z[n+'_T'];w=np.zeros(len(P),DT);w['p']=P;w['n'][:,:3]=np.round(Z[n+'_N']*127)
        if n=='head':            # the neck moves with the hero's neck: weights of the nearest vertex
            for a in range(0,len(P),500):q=((P[a:a+500,None]-hv['p'][None])**2).sum(2).argmin(1);w['b'][a:a+500]=hv['b'][q];w['w'][a:a+500]=hv['w'][q]
        else:w['b'][:,0]=4;w['w'][:,0]=255
        A,B=skinned(w,M);q=Z[n+'_U'];c=CELL.get('theo_'+piece,(0,0,1,1));put(o,piece,A,B,np.c_[(c[0]+np.clip(q[:,0],0,1)*c[2])/2048,(c[1]+(1-np.clip(q[:,1],0,1))*c[3])/1024],T,(255,)*3 if mat==17 else (52,50,54),mat)
    put(o,'skin',P_,N_,U,I[m==5],THEO,18);put(o,'top',P_,N_,U,I[m==6],d['sweater'],9);put(o,'shirt',P_,N_,U,I[m==7],d['shirt'],0);put(o,'legs',P_,N_,U,I[m==8],d['trousers'],0);return o
def women():return seated('women',WOMEN,'f')
def rocket():return seated('men',ROCKET,'m')
def seated(folder,WHO,stem):
    """the women and the crowd men share one skeleton and one way of posing"""
    os.chdir(CW/folder);[sys.modules.pop(n,None) for n in('p1_clips','rigsim','texlib')];sys.path.insert(0,str(CW/folder/'scripts'));import p1_clips as pc;sys.path.pop(0)
    J=json.loads(Path('export/%s.json'%stem).read_text());v,I=load('export/%s.bin'%stem,J['verts']);names=pc.R.names;sel=[names.index(n) for n in J['bone_names']];ix=pc.ix
    # rig -> car: half turn, WS scale, hips to WHIP
    AP=pc.AP;HT=lambda p:np.array(p)*[-1,-1,1];s=WS[stem];WHIP=SEAT[stem];pel=AP[ix('pelvis')]
    car2rig=lambda p:HT(np.asarray(p,float)-WHIP)/s+np.array([1.25,0,pel[2]])*[1,1,1]
    WC=np.array([-.337,.331,.817]);WU=np.array([0,.38,.925]);WA=np.array([0,.925,-.38]);hands={};tgt={}
    for side,sg in (('_l',-1),('_r',1)):            # her left is the car's -x
        a=np.radians(sg*62);out=np.sin(a)*np.array([1.,0,0])+np.cos(a)*WU;rim=WC+.172*out;fd=WA*.80-out*.10+np.array([0,0,.30]);pn=-out+WA*.1;fd/=np.linalg.norm(fd);pn-=fd*(pn@fd);pn/=np.linalg.norm(pn)
        wr=rim-fd*.085*s-pn*.026*s;w=car2rig(wr);hands[side]=dict(at=((w[0]-1.25)*(1 if side=='_l' else -1),w[1],w[2]),pole=(.45,.55,-.9),twist=0,bend=(0,0));tgt[side]=(HT(fd),HT(pn))
    ank=car2rig([0,.47,.335]);F=dict(ankle=(.09,ank[1],ank[2]),rot=pc.rx(32),pole=(0,-.6,1.))
    M=pc.pose(pel=(0,car2rig(WHIP)[1]-pel[1],0),hip=(-WLEAN-6,0,0),chest=(-WLEAN,0,0),head=(2,0,0),feet={'_l':F,'_r':dict(F)},hands=hands,curl=(dict(index=52,middle=56,ring=58,pinky=60,thumb=30),)*2)
    for side,sg in (('_l',1),('_r',-1)):            # turn each hand to the rim: fingers along it, palm on it
        h=ix('hand'+side);W=M[h,:3,3].copy();ap=AP[ix('middle_01'+side)]-AP[h];kn=AP[ix('pinky_01'+side)]-AP[ix('index_01'+side)];D=M[h,:3,:3]@pc.AR[h].T;f=D@pc.nrm(ap);p=D@pc.nrm(np.cross(pc.nrm(ap),pc.nrm(kn))*sg)*PALM
        fr=lambda a,b:np.stack([pc.nrm(a),pc.nrm(b-a*(a@b)/(a@a)),np.cross(pc.nrm(a),pc.nrm(b-a*(a@b)/(a@a)))],1);Q=fr(*tgt[side])@fr(f,p).T;kids=[h]
        for i in range(h+1,len(names)):
            if pc.R.par[i] in kids:kids.append(i)
        for i in kids:M[i,:3,:3]=Q@M[i,:3,:3];M[i,:3,3]=W+Q@(M[i,:3,3]-W)
    S=(M@pc.R.api)[sel][:,:3,:];P,N=skinned(v,S);P=WHIP+HT(P-np.array([1.25,0,pel[2]]))*s;N=HT(N);U=v['u']/65535.;res={}
    r=lambda a:I[a[0]//3:(a[0]+a[1])//3]
    if stem=='m':return crowd(WHO,J,v,r,P,N,U)
    for who,d in WOMEN.items():
        o={};body=r(J['outfits'][d['outfit']]);m=v['m'][body[:,0],0];sh=1-v['m'][:,1]/255.;fc=J['faces'][d['face']];H=r(fc['range']);mh=v['m'][H[:,0],0];hr=r(J['hairdos'][d['hairdo']])
        def remap(T,n):
            q=U[np.unique(T)];c=CELL[who+'_'+n];grid=dict(face=np.array([(0,0,1/3,.5),(1/3,0,1/3,.5),(2/3,0,1/3,.5),(0,.5,1/3,.5)][d['face']]),hair=np.array((1/3,.5,1/3,.5)),eyes=np.array([(4/6,.5),(5/6,.5),(4/6,.75),(5/6,.75)][d['face']]+(1/6,.25)))[n];u=(U-grid[:2])/grid[2:];return np.c_[(c[0]+np.clip(u[:,0],.002,.998)*c[2])/2048,(c[1]+np.clip(u[:,1],.002,.998)*c[3])/1024]
        W1=(255,)*3;tint=np.array(fc['skin'])*255
        put(o,'face',P,N,remap(H,'face'),H[mh==1],W1,17);put(o,'eyes',P,N,remap(H,'eyes'),H[mh==3],W1,17);put(o,'hair',P,N,remap(hr,'hair'),hr,W1,17)
        cut=lambda T:T[P[T].reshape(len(T),-1)[:,[1,4,7]].max(1)<.62]
        put(o,'skin',P,N,U*0,body[m==5],tint*np.c_[sh**.55,sh**.85,sh**.95],18);put(o,'top',P,N,U*0,body[(m==6)|(m==8)],np.where((v['m'][:,:1]==8),np.array(d['bottom']),np.array(d['top']))*(.45+.55*sh[:,None]),0)
        if d['budget']['metal'] and (m==11).any():put(o,'metal',P,N,U*0,body[m==11],d['metal'],3)
        res[who]=o
    return res
def crowd(WHO,J,v,r,P,N,U):
    from PIL import Image
    A=np.asarray(Image.open('export/m.jpg').convert('RGB'),float)/255;res={};sh=1-v['m'][:,1]/255.;tex=A[np.clip((U[:,1]*A.shape[0]).astype(int),0,A.shape[0]-1),np.clip((U[:,0]*A.shape[1]).astype(int),0,A.shape[1]-1)]
    for who,d in WHO.items():
        o={};fc=J['faces'][d['face']];H=r(fc['range']);mh=v['m'][H[:,0],0];B=r(J['outfits'][d['outfit']]);mb=v['m'][B[:,0],0];x,y=(d['face']%4)/4,(d['face']//4)/4;c=CELL[who+'_face'];V=np.c_[(c[0]+np.clip((U[:,0]-x)*4,.004,.996)*c[2])/2048,(c[1]+np.clip((U[:,1]-y)*4,.004,.996)*c[3])/1024]
        sk=np.array(fc['skin']);sk=255*sk*(sk*.35+.72);bare=(v['m'][H,3].mean(1)>127)&(mh!=3)     # where the neck fades into plain skin
        put(o,'face',P,N,V,H[(mh==1)&~bare],(255,)*3,17);put(o,'eyes',P,N,V,H[mh==3],(255,)*3,17)
        put(o,'skin',P,N,U*0,np.concatenate([H[bare],B[mb==5]]),sk*sh[:,None],18)
        f=(tex[:,:1]*2)**1.25;col=np.array(d['top'])*(1-tex[:,1:2])+np.array(d['bottom'])*tex[:,1:2];col=col*(1-tex[:,2:])+np.array(d['third'])*tex[:,2:];C=np.clip(col*np.clip(f,.45,1.25),0,255)
        put(o,'top',P,N,U*0,B[(mb==6)|(mb==8)],C,0);res[who]=o
    return res
def atlas():
    from PIL import Image
    im=np.asarray(Image.open(GAME/'game'/'media'/'hero.png').convert('RGBA')).copy();assert im.shape==(1024,2048,4)
    def lay(cell,A,bleed=True):
        x,y,w,h=CELL[cell];A=np.asarray(A,float).copy()
        a=A[...,3:]/255.;pm=Image.fromarray(np.clip(np.dstack([A[...,:3]*a,A[...,3]]),0,255).astype(np.uint8),'RGBA').resize((w,h),Image.LANCZOS);q=np.asarray(pm,float);al=q[...,3:]/255.
        rgb=np.where(al>.02,q[...,:3]/np.maximum(al,.02),(A[...,:3]*a).sum((0,1))/np.maximum(a.sum(),1));im[y:y+h,x:x+w]=np.clip(np.dstack([rgb,np.minimum(q[...,3]*1.25,255)]),0,255).astype(np.uint8)
    f=Image.open(CW/'women'/'export'/'f.png').convert('RGBA');F=np.asarray(f,float)
    for who,d in WOMEN.items():
        x,y=[(0,0),(1024,0),(2048,0),(0,1024)][d['face']];t=F[y:y+1024,x:x+1024].copy();m=np.clip(t[...,3:]/255*2-1,0,1);hc=HAIR[who];t[...,:3]=np.array([.050,.034,.026])*255*hc*(1-m)+t[...,:3]*m;t[...,3]=255;lay(who+'_face',t)
        x,y=[(2048,1024),(2560,1024),(2048,1536),(2560,1536)][d['face']];e=F[y:y+512,x:x+512].copy();e[...,3]=255;lay(who+'_eyes',e)
        t=F[1024:2048,1024:2048].copy();t[...,:3]*=hc;lay(who+'_hair',t)
    # the one strand painted on Eli's forehead goes too
    x0,y0,x1,y1=BROW;bare=np.asarray(Image.open(CW/'cast'/'hero-atlas-bare.png').convert('RGBA'),float)[y0:y1,x0:x1];yy,xx=np.mgrid[y0:y1,x0:x1];e=np.clip(np.minimum.reduce([xx-x0,x1-1-xx,yy-y0,y1-1-yy])/8.,0,1)[...,None];im[y0:y1,x0:x1]=np.round(im[y0:y1,x0:x1]*(1-e)+bare*e)
    from PIL import ImageFilter
    u0,v0,u1,v1=TEMPLE;soft=np.asarray(Image.fromarray(im[v0-60:v1+20,u0-20:u1+60]).filter(ImageFilter.GaussianBlur(16)),float)[60:60+v1-v0,20:20+u1-u0];yy,xx=np.mgrid[v0:v1,u0:u1];e=np.clip(np.minimum.reduce([xx-u0,u1-1-xx,yy-v0,v1-1-yy])/14.,0,1)[...,None];im[v0:v1,u0:u1]=np.round(im[v0:v1,u0:u1]*(1-e)+soft*e)
    F=np.asarray(Image.open(CW/'men'/'export'/'m.jpg').convert('RGB'),float)
    for who,d in ROCKET.items():
        x,y=d['face']%4*1024,d['face']//4*768;t=F[y:y+768,x:x+1024];t=t*(t/255*.35+.72);lay(who+'_face',np.dstack([t,np.full(t.shape[:2],255.)]))
    if CAST:
        b=np.asarray(Image.open(CW/'cast'/'hero-atlas-bare.png').convert('RGBA'),float)[:,:1024].copy();b[...,3]=255;lay('man1_face',b);t=b.copy();t[...,:3]*=TAN;lay('man2_face',t)
        J=json.loads((CW/'cast'/'cast-hair.json').read_text());c=np.asarray(Image.open(CW/'cast'/'cast-hair.png').convert('RGBA'),float)
        for who in CAST:
            x,y,w,h=next(s for s in J['styles'] if s['name']==CAST[who]['style'])['cellPixels'];t=c[y:y+h,x:x+w].copy();t[...,:3]*=LIFT[who];lay(who+'_hair',t)
    for n in('face','eyes','hair'):
        t=np.asarray(Image.open(CW/'friends'/'theo'/(dict(eyes='eye').get(n,n)+'.png')).convert('RGBA'),float).copy()
        if n=='hair':t[...,:3]*=1.6
        lay('theo_'+n,t)
    new=Image.fromarray(im);new.save(MEDIA/'people.png',optimize=True);old=np.asarray(Image.open(GAME/'game'/'media'/'hero.png').convert('RGBA'));used=np.ones((1024,2048),bool);used[512:,1024:]=False;used[256:,1536:]=False;used[y0:y1,x0:x1]=False;used[v0:v1,u0:u1]=False;assert (old==im)[used].all();print('atlas',os.path.getsize(MEDIA/'people.png'))
BROW=(425,140,492,268);TEMPLE=(336,166,424,260)
# pose settings
SCALE=1.03;HIP=[-.330,-.115,.400];PITCH=-11.;NOD=0.
WS=dict(f=1.0,m=.97);SEAT=dict(f=np.array([-.337,-.075,.505]),m=np.array([-.337,-.075,.465]));WLEAN=16.;PALM=-1
TAN=np.array([.66,.60,.58]);LIFT=dict(man1=1.1,man2=1.5);THEO=np.array((199.0, 158.0, 130.0));HAIR=dict(aria=np.array([.88,.82,.80]),woman=np.array([1.3,1.22,1.15]))
def reduce(work):
    import bpy
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    blob=bytearray();index=dict(credit=CREDIT,licences=(CW/'men'/'export'/'LICENSES-men.txt').read_text(),about='seated drivers for racekit, ROUTE people:true; see ../README.md',head=[-.338,-.21923,1.11644],people={})
    def slim(d,want):
        """collapse to about `want` triangles; texture seams are kept because vertices with different uv stay apart only where they must"""
        P,N,U,C,T=d['P'],d['N'],d['U'],d['C'],d['T'];key=np.round(P*20000).astype(int);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();F=inv[T];ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0]);F=F[ok];T=T[ok]
        _,q=np.unique(np.sort(F,1),axis=0,return_index=True);q=np.sort(q);F=F[q];T=T[q]
        me=bpy.data.meshes.new('m');me.from_pydata(P[first].tolist(),[],F.tolist());uv=me.uv_layers.new(name='u');vc=me.color_attributes.new(name='c',type='FLOAT_COLOR',domain='POINT')
        li=T.ravel();uv.data.foreach_set('uv',U[li].astype(np.float32).ravel());vc.data.foreach_set('color',np.c_[C[first]/255.,np.ones(len(first))].astype(np.float32).ravel())
        ob=bpy.data.objects.new('m',me);bpy.context.scene.collection.objects.link(ob);n=len(me.polygons)
        if n>want:
            m=ob.modifiers.new('d','DECIMATE');m.ratio=want/n;m.use_collapse_triangulate=True
        ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());r=ev.to_mesh();r.calc_loop_triangles();V=np.array([v.co for v in r.vertices]);L=np.array([t.loops for t in r.loop_triangles]).reshape(-1);lv=np.array([l.vertex_index for l in r.loops]);lu=np.array([x.uv for x in r.uv_layers[0].data]);cc=np.array([x.color[:3] for x in r.color_attributes[0].data])*255
        # shading normals come from the full mesh
        bv=BVHTree.FromPolygons([Vector(p) for p in P],T.tolist());VN=np.zeros_like(V)
        for i,p in enumerate(V):
            co,no,f,_=bv.find_nearest(Vector(p));t=T[f];w=1/(np.linalg.norm(P[t]-np.array(co),axis=1)+1e-5);VN[i]=(N[t]*w[:,None]).sum(0)
        VN/=np.maximum(np.linalg.norm(VN,axis=1,keepdims=True),1e-9);vi=lv[L];out=(V[vi],VN[vi],lu[L],cc[vi]);ev.to_mesh_clear();bpy.data.objects.remove(ob);return out,n,len(L)//3
    for who in [*MEN,*CAST,*ROCKET,*WOMEN]:
        f=np.load(os.path.join(work,who+'.npz'));z={};[z.setdefault(k.split('.')[0],{}).__setitem__(k.split('.')[1],f[k]) for k in f.files];bud={**MEN,**CAST,**WOMEN,**ROCKET}[who]['budget'];groups={'body':[],'head':[]};tot=0
        if who=='eli':bud.update(shoes=500,zip=48,crest=18)
        for n,d in z.items():
            (P,N,U,C),a,b=slim(d,bud[n]);tot+=b;print('  %-6s %-6s %6d -> %5d'%(who,n,a,b));g='head' if n in('face','hair','eyes') and who=='eli' else 'body';rec=np.zeros(len(P),np.dtype([('p','<i2',3),('n','i1',3),('z','u1'),('uv','<u2',2),('c','u1',4)]))
            rec['p']=np.round(P*9000);rec['n']=np.round(np.clip(N,-1,1)*126);rec['uv']=np.round(np.clip(U,0,1)*65535);rec['c'][:,:3]=np.clip(np.round(C),0,255);rec['c'][:,3]=d['k'];groups[g].append(rec)
        e={'tris':tot}
        for g,l in groups.items():
            if not l:continue
            a=np.concatenate(l);u,i=np.unique(a.view(('V',18)).ravel(),return_inverse=True);assert len(u)<65536
            if len(blob)%2:blob.append(0)
            e[g]=[len(blob),len(u),len(i)];blob+=u.tobytes()+i.ravel().astype('<u2').tobytes()
        index['people'][who]=e;print(who,tot)
    (MEDIA/'people.dat').write_bytes(bytes(blob));(MEDIA/'people.json').write_text(json.dumps(index,separators=(',',':')));print('bytes',len(blob))
def dump(work):
    import bpy
    out={};rig=next(o for o in bpy.data.objects if o.type=='ARMATURE');out['neck']=np.array(rig.matrix_world@rig.data.bones['neck'].head_local)
    for n in('head','eyes','hair','glasses'):
        ob=bpy.data.objects[n];me=ob.data;me.calc_loop_triangles();me.calc_normals_split();W=np.array(ob.matrix_world);T=np.array([t.loops for t in me.loop_triangles]);lv=np.array([l.vertex_index for l in me.loops]);co=np.array([x.co for x in me.vertices])@W[:3,:3].T+W[:3,3];no=np.array([l.normal for l in me.loops])@W[:3,:3].T
        uv=np.array([x.uv for x in me.uv_layers.active.data]) if me.uv_layers.active else np.zeros((len(lv),2));out.update({n+'_P':co[lv],n+'_N':no,n+'_U':uv,n+'_T':T})
    np.savez(os.path.join(work,'theo-raw.npz'),**out);print('dumped',{k:a.shape for k,a in out.items()},out['neck'])
if sys.argv[-2:-1]==['dump']:dump(sys.argv[-1])
elif 'bpy' in sys.modules or '--' in sys.argv:reduce(sys.argv[sys.argv.index('--')+1])
elif sys.argv[1]=='pose':
    W=WORK=Path(sys.argv[2]).resolve();W.mkdir(parents=True,exist_ok=True)
    for who,o in {**men(),**women(),**(rocket() if ROCKET else {})}.items():
        np.savez(W/(who+'.npz'),**{n+'.'+k:a for n,d in o.items() for k,a in d.items()});z=np.concatenate([d['P'] for d in o.values()]);f=o.get('hair',o['face'])['P'];print(who,'box',z.min(0).round(3),z.max(0).round(3),'hair top',f[:,2].max().round(3),'face y',o['face']['P'][:,1].min().round(3),o['face']['P'][:,1].max().round(3))
    atlas()
