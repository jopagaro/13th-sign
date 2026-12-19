"""The guests of the Beaumont evening.  python3 people.py  ->  ../media/{m,e,f}.{json,bin,anim} + m.jpg e.webp f.webp

m  the men: the crowd's artist-made suit body (Microsoft Rocketbox, MIT) turned into a dinner jacket (satin lapels, stripe, pleated shirt, studs, bow tie)
e  Eli: his approved head and hair on the same dinner jacket
f  the women: the crowd's women (head, body, hair: Vincent Freelance, CC-BY) in floor-length gowns made from the crowd's dresses
New clips come from clips.py. Reads local character sources; nothing here is needed to play or rebuild the page."""
import sys,json,numpy as np
from pathlib import Path
from PIL import Image
import clips as C
from packlib import *
OUT=Path(__file__).resolve().parents[1]/'media';CX=1.25;pi=np.pi
def sm(a,b,x):t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
def verts(n):return np.zeros(n,DT)
def setn(V,N):V['n'][:,:3]=np.round(N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)*127)
def normals(P,T):
    N=np.zeros_like(P);f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3):np.add.at(N,T[:,k],f)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def dense(V,nb=42):W=np.zeros((len(V),nb));np.add.at(W,(np.repeat(np.arange(len(V)),4),V['b'].ravel()),V['w'].ravel()/255.);return W
def setw(V,W):
    i=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,i,1);w=w/w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1);V['b']=i;V['w']=q
def setm(V,mat,shade=1.,gloss=.1,part=0.):
    n=len(V);b=lambda x:np.round(np.clip(np.broadcast_to(x,n),0,1)*255)
    V['m'][:,0]=mat;V['m'][:,1]=b(1-np.asarray(shade,float));V['m'][:,2]=b(gloss);V['m'][:,3]=b(part)
def raster(X,Y,val,W,H,depth=None):
    """paints triangles with interpolated values; X,Y (n,3) pixels, val (n,3,k); with depth (n,3) the smallest wins"""
    img=np.full((H,W,val.shape[2]),np.nan);D=np.full((H,W),np.inf)
    for t in range(len(X)):
        x,y=X[t],Y[t];a,b,c,d=int(max(0,x.min()-1)),int(min(W-1,x.max()+1)),int(max(0,y.min()-1)),int(min(H-1,y.max()+1))
        if b<a or d<c:continue
        den=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if abs(den)<1e-9:continue
        xx,yy=np.meshgrid(np.arange(a,b+1)+.5,np.arange(c,d+1)+.5);l1=((xx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(yy-y[0]))/den;l2=((x[1]-x[0])*(yy-y[0])-(xx-x[0])*(y[1]-y[0]))/den;l0=1-l1-l2;ok=(l0>-.02)&(l1>-.02)&(l2>-.02)
        if depth is not None:z=l0*depth[t,0]+l1*depth[t,1]+l2*depth[t,2];ok&=z<D[c:d+1,a:b+1];D[c:d+1,a:b+1][ok]=z[ok]
        v=l0[...,None]*val[t,0]+l1[...,None]*val[t,1]+l2[...,None]*val[t,2];img[c:d+1,a:b+1][ok]=v[ok]
    return img
def blur(a,r):
    n=int(3*r+1);k=np.exp(-.5*(np.arange(-n,n+1)/r)**2);k/=k.sum()
    for x in (0,1):a=np.apply_along_axis(lambda v:np.convolve(np.pad(v,n,'edge'),k,'valid'),x,a)
    return a
def grid_tris(n,m,closed=False):
    T=[]
    for i in range(n-1):
        for j in range(m if closed else m-1):a=i*m+j;b=i*m+(j+1)%m;T+=[[a,b,a+m],[b,b+m,a+m]]
    return np.array(T)
# ================= the dinner jacket =================
CWID,CHEI=1632,1536                                                          # its texture cell
def dinner_jacket():
    """vertices (uv inside the cell, 0..1), triangles, and the cell picture (red = folds, green = satin, blue = shirt white / stripe)"""
    m=Pack(CW/'men/export/m');T=m.tris(m.info['outfits']['suit']);V=m.V;tie=(V['m'][T[:,0],0]==6)&(V['m'][T[:,0],3]>127);Ttie=T[tie];T=T[~tie]
    u,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);V=V[u].copy();P=V['p'].astype(float);U=V['u']/65535.;sk=(V['m'][:,0]==5)&(V['m'][:,3]>127)
    U=np.c_[(U[:,0]*4096-2448)/816,(U[:,1]*3072-2304)/768];U[sk]=[.002,.002]
    src=Image.open(CW/'men/export/m.jpg').convert('RGB').crop((2448,2304,3264,3072)).resize((CWID,CHEI),Image.LANCZOS);A=np.asarray(src).astype(float)/255
    t6=T[V['m'][T[:,0],0]==6];t8=T[V['m'][T[:,0],0]==8];X=lambda t:(U[t][:,:,0]*CWID,U[t][:,:,1]*CHEI)
    q=raster(*X(t6),np.c_[P,V['n'][:,:3]/127.][t6],CWID,CHEI);has=~np.isnan(q[...,0]);q=np.where(np.isnan(q),9.,q);dx=np.abs(q[...,0]-CX);z=q[...,2];fr=has&(q[...,4]<.35)&(q[...,1]<.03)
    # satin facings: between the shirt and the outer edge of the real lapel (measured on the front view), and the collar behind
    edge=np.interp(z,[.932,.940,.986,1.025,1.057,1.093,1.125,1.150,1.175,1.205],[0,.012,.043,.078,.096,.115,.111,.098,.085,.072]);shirt=A[...,2]>.5
    lap=fr&(dx<edge)&(z>.925)&(z<1.21)&~shirt;back=has&(z>1.172)&(dx<.085)&~shirt&(q[...,1]>.02);satin=lap|back;A[...,0][satin]=.5+.35*(A[...,0][satin]-.5)
    btn=fr&(dx<.030)&(z<.905)&(z>.60);A[...,0][btn]=.5+.25*(A[...,0][btn]-.5);b1=fr&(np.hypot(q[...,0]-CX+.004,z-.905)<.0085);A[...,0][b1]=.56;satin|=b1      # one covered button in place of three
    near=blur(satin*1.,5);rim=has&(near>.04)&(near<.96)&~shirt&(A[...,2]<.5);A[...,0][rim]=np.clip(A[...,0][rim],.40,.535)                       # no bright line along the lapel
    A[...,1]=np.where(has,satin*1.,A[...,1])
    px_=q[...,0]-CX-.098;pk=fr&(np.abs(px_)<.023)&(z>1.004+.12*px_)&(z<1.013+.12*px_);A[...,2][pk]=1;A[...,1][pk]=0;A[...,0][pk]=.52   # white pocket square
    # the satin stripe down the outside of each leg
    s=raster(*X(t8),P[t8],CWID,CHEI);hs=~np.isnan(s[...,0]);s=np.where(np.isnan(s),9.,s);hip=np.interp(s[...,2],[-.2,0,.2,.45,.61],[.1075,.104,.101,.085,.06]);st=hs&(np.abs(s[...,0]-CX)>hip+.030)&(np.abs(s[...,1]-np.interp(s[...,2],[-.2,.2,.6],[.052,.030,.035]))<.0085);A[...,2]=np.where(hs,st*1.,A[...,2])
    g6=V['m'][:,0]==6;V['m'][g6,2]=26
    # ---- shirt front: the necktie leaves a hole, filled by a pleated front that lies on what is left of the shirt
    c=U[t6].mean(1);W_,H_=240,320;x0,x1,z0,z1=CX-.075,CX+.075,.915,1.175;px=lambda p:((p[...,0]-x0)/(x1-x0)*W_,(z1-p[...,2])/(z1-z0)*H_)
    isS=A[np.clip((c[:,1]*CHEI).astype(int),0,CHEI-1),np.clip((c[:,0]*CWID).astype(int),0,CWID-1),2]>.5;pt=P[t6[isS]];pt=pt[pt[:,:,1].max(1)<0];Dp=raster(*px(pt),pt[:,:,1:2],W_,H_,pt[:,:,1])[...,0]
    tp=m.V['p'][Ttie].astype(float);Dt=raster(*px(tp),tp[:,:,1:2],W_,H_,tp[:,:,1])[...,0]+.010;Dp=np.where(np.isnan(Dp),Dt,np.where(np.isnan(Dt),Dp,np.minimum(Dp,Dt+.004)))
    ok=~np.isnan(Dp);a=ok*1.;b=np.where(ok,Dp,0);bl=lambda g:g+np.roll(g,1,0)+np.roll(g,-1,0)+np.roll(g,1,1)+np.roll(g,-1,1)
    while a.min()<=0:A1,B1=bl(a),bl(b);n_=(a<=0)&(A1>0);b=np.where(n_,B1/np.maximum(A1,1e-9),b);a=np.where(n_,1.,a)
    Dp=blur(b,9);n,mm=27,19;G=np.zeros((n,mm,3));at=lambda x,zv:Dp[min(H_-1,max(0,int((z1-zv)/(z1-z0)*H_))),min(W_-1,max(0,int((x-x0)/(x1-x0)*W_)))]
    for i,zv in enumerate(np.linspace(1.150,.925,n)):
        hw=np.interp(zv,[.925,.95,1.0,1.06,1.10,1.168],[.010,.020,.034,.047,.052,.050])
        for j in range(mm):x=CX+hw*(2*j/(mm-1)-1);G[i,j]=[x,at(x,zv)-.0012,zv]
    F=verts(n*mm);gp=G.reshape(-1,3);F['p']=gp;Tf=grid_tris(n,mm);N=normals(gp,Tf)
    if N[:,1].mean()>0:Tf=Tf[:,[0,2,1]];N=-N
    setn(F,N);d=((gp[:,None]-P[None])**2).sum(2);WP=dense(V);near=np.argsort(d,1)[:,:6];w=1/(np.take_along_axis(d,near,1)+1e-5);w/=w.sum(1,keepdims=True);setw(F,np.einsum('ij,ijk->ik',w,WP[near]))
    g_=has|hs;G_=A.copy()                                                                                 # carry each piece of cloth a little past its edge, so that no pale line shows along the seams from far away
    for _ in range(9):
        h=np.zeros(g_.shape);c_=np.zeros(G_.shape)
        for ax,d in ((0,1),(0,-1),(1,1),(1,-1)):k=np.roll(g_,d,ax);h+=k;c_+=np.roll(G_,d,ax)*k[...,None]
        n_=~g_&(h>0);G_[n_]=c_[n_]/h[n_][:,None];g_=g_|n_
    A[~(has|hs)]=G_[~(has|hs)]
    free=~(has|hs);fw,fh=130,190;I=np.pad(np.cumsum(np.cumsum(~free,0),1),((1,0),(1,0)));S=I[fh+12:,fw+12:]-I[:-fh-12,fw+12:]-I[fh+12:,:-fw-12]+I[:-fh-12,:-fw-12];ys,xs=np.where(S==0);assert len(ys),'no free corner in the cell';k=np.argmax(ys+xs);fy0,fx0=ys[k]+6,xs[k]+6
    uu,vv=np.meshgrid((np.arange(fw)+.5)/fw,(np.arange(fh)+.5)/fh);ple=np.abs(uu-.5);r=.5+.085*np.sign(np.sin(ple*2*pi*11))*(ple>.07)*(ple<.46)-.10*(np.abs(ple-.065)<.010);g3=np.ones((fh,fw))
    for sv in (.36,.56,.76):k=np.hypot((uu-.5)*fw,(vv-sv)*fh)<3.6;g3[k]=0;r[k]=.6
    A[fy0-4:fy0+fh+4,fx0-4:fx0+fw+4]=[.5,0,1];A[fy0:fy0+fh,fx0:fx0+fw]=np.stack([r,0*r,g3],-1);j_,i_=np.meshgrid(np.arange(mm)/(mm-1),np.arange(n)/(n-1));F['u']=np.round(np.c_[(fx0+3+j_.ravel()*(fw-6))/CWID,(fy0+3+i_.ravel()*(fh-6))/CHEI]*65535);setm(F,6,1.,.05)
    # ---- bow tie: two folded wings and a knot, on the collar
    yc=at(CX,1.146)-.004;B=[];TB=[];off=0
    for s in (1,-1):
        na,nb=11,9;g=np.zeros((na,nb,3))
        for i in range(na):
            t=i/(na-1);hh=np.interp(t,[0,.12,.55,.92,1],[.0075,.010,.0215,.0235,.0225])*(1-.10*np.sin(t*pi));th=.0085*np.sin(pi*min(1,.15+t*.95))+.0016
            for j in range(nb):a=j/(nb-1)*2-1;fold=.0030*np.cos(a*pi*1.5)*(1-t)**1.2;g[i,j]=[CX+s*(.004+.054*t+.004*(1-a*a)*(t>.95)),yc-th*max(0,1-abs(a)**2.2)**.6-fold+.016*t*t,1.146+a*hh+.0015*t*s]
        gg=g.reshape(-1,3);tt=grid_tris(na,nb);B.append(gg);TB.append(tt+off);off+=len(gg);bk=gg.copy();bk[:,1]=2*(yc+.016*((np.abs(gg[:,0]-CX)-.004)/.054)**2)-gg[:,1]+.001;B.append(bk);TB.append(tt[:,[0,2,1]]+off);off+=len(gg)
    ph=np.linspace(0,2*pi,12,endpoint=False);B.append(np.array([[CX+.0085*np.cos(a)*(1-.15*abs(h)),yc-.0035-.0105*np.sin(a),1.146+h*.0105] for h in (-1,-.5,0,.5,1) for a in ph]));TB.append(grid_tris(5,12,True)+off)
    gp=np.concatenate(B);Tb=np.concatenate(TB);Bw=verts(len(gp));Bw['p']=gp;N=normals(gp,Tb);flip=((gp-np.array([CX,yc+.02,1.146]))*N).sum(1)<0;N[flip]*=-1;setn(Bw,N);i=int(np.argmin(((P-[CX,yc+.01,1.15])**2).sum(1)));setw(Bw,np.repeat(WP[i:i+1],len(gp),0));setm(Bw,6,1.,.42,1.)
    V['u']=np.round(np.clip(U,0,1)*65535);return np.concatenate([V,F,Bw]),np.concatenate([T,Tf+len(V),Tb+len(V)+len(F)]),A
def cell_image(A):return Image.fromarray((np.clip(A,0,1)*255).round().astype(np.uint8))
def place(V,x,y,w,h,AW,AH):V=V.copy();u=V['u']/65535.;V['u']=np.round(np.c_[(x+u[:,0]*w)/AW,(y+u[:,1]*h)/AH]*65535);return V
# ================= things in their hands =================
def rot_to(d,up=(0,0,1)):x=C.nrm(d);z=np.array(up,float);z=C.nrm(z-x*(z@x));return np.stack([x,np.cross(z,x),z],1)      # columns: along d, across, face normal near up
def loft(secs):return np.concatenate(secs),grid_tris(len(secs),len(secs[0]),True)
BT=np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[1,5,7],[1,7,3],[0,2,6],[0,6,4]])
def box(x0,x1,y,z0,z1,ty=1.):return np.array([[x,s*y*(1 if x==x0 else ty),z] for x in (x0,x1) for s in (-1,1) for z in (z0,z1)]),BT
def fiddle(L):
    """violin family, body length L, usual proportions; x from the bottom along the neck, z = front"""
    t=np.linspace(0,1,41);hw=np.interp(t,[0,.015,.05,.12,.22,.32,.39,.43,.50,.57,.62,.66,.74,.84,.92,.97,.992,1],[.02,.09,.19,.265,.290,.262,.232,.195,.160,.172,.200,.206,.232,.236,.205,.135,.07,.015])*L;ph=np.linspace(0,2*pi,20,endpoint=False);c,s=np.cos(ph),np.sin(ph)
    body=loft([np.c_[np.full(20,a*L),np.sign(c)*np.abs(c)**.55*h,np.sign(s)*np.abs(s)**.38*L*.052*(1+.35*np.sin(pi*a)*(np.abs(c)<.6))] for a,h in zip(t,hw)]);sc=[]
    for i,a in enumerate(np.linspace(0,3.4*pi,26)):r=L*.045*(1-.75*i/25);o=np.array([L*1.62+r*np.cos(a)*.9,0,-L*.02-r*np.sin(a)]);k=np.array([np.cos(a),0,-np.sin(a)])*L*.012;sc.append(np.array([o+[0,-L*.032,0],o+[0,L*.032,0],o+k+[0,L*.032,0],o+k-[0,L*.032,0]]))
    P=[(body,0),(box(L*.99,L*1.50,L*.034,-L*.015,L*.052,.75),0),(box(L*.62,L*1.50,L*.036,L*.066,L*.084,.68),1),(box(L*.03,L*.30,L*.05,L*.070,L*.082,1.5),1),(box(L*.352,L*.362,L*.062,L*.05,L*.135),2),(box(L*1.48,L*1.62,L*.026,-L*.05,L*.045,.7),0),(loft(sc),0)]
    for q in (-1.5,-.5,.5,1.5):a=np.array([[L*.30,q*L*.012,L*.086],[L*.357,q*L*.018,L*.142],[L*1.48,q*L*.011,L*.092]]);w=L*.0022;P.append(((np.concatenate([a-[0,w,0],a+[0,w,0]]),np.array([[0,3,1],[3,4,1],[1,4,2],[4,5,2]])),3))
    for q in (-1,1):x=np.linspace(0,1,12);o=np.c_[L*(.27+.20*x),q*(L*.085+L*.018*np.sin((x-.5)*2.2*pi)),np.full(12,L*.0715)];w=L*.0075;P.append(((np.concatenate([o-[0,w,0],o+[0,w,0]]),np.array([k for i in range(11) for k in ([i,i+12,i+1],[i+12,i+13,i+1])])),1))
    return P
def bowstick(L):
    ph=np.linspace(0,2*pi,6,endpoint=False);S=[np.c_[np.full(6,a*L),.0042*(1-.35*a)*np.cos(ph),.0042*(1-.35*a)*np.sin(ph)+.018-.011*np.sin(pi*a)+.006*(a>.97)] for a in np.linspace(0,1,14)]
    return [(loft(S),0),((np.array([[L*.07,-.004,0],[L*.07,.004,0],[L*.985,-.004,0],[L*.985,.004,0]]),np.array([[0,1,2],[1,3,2]])),3),(box(L*.03,L*.09,.006,0,.018),1)]
PARTS={0:14,1:15,2:16,3:17}                                                # material ids: varnish, ebony, maple, strings and bow hair; 18 silver, 19 crystal, 20 champagne
def put(out,E,clip,bone,M,O,pieces):
    """pieces in their own frame, placed at O with axes M in frame 0 of the clip, then bound to the bone"""
    for (v,t),k in pieces:
        w=v@M.T+O;p,R=E.bind(w,clip,bone);V=verts(len(p));V['p']=p;setn(V,normals(w,t)@R.T);W=np.zeros((len(p),42));W[:,E.BN.index(bone)]=1;setw(V,W);setm(V,PARTS.get(k,k),1.,.5);out.add(V,t)
def lathe(pr,n=20,c=(0,0)):ph=np.linspace(0,2*pi,n,endpoint=False);return loft([np.c_[c[0]+r*np.cos(ph),c[1]+r*np.sin(ph),np.full(n,z)] for r,z in pr])
def tray_pieces():
    P=[(lathe([(0,0),(.150,0),(.168,.006),(.172,.012),(.166,.010),(.148,.005),(0,.005)],28),18)]
    for i in range(7):
        a=i/6*2*pi;r=.105 if i<6 else 0;c=(r*np.cos(a),r*np.sin(a));P.append((lathe([(0,.006),(.026,.006),(.025,.008),(.004,.013),(.0028,.02),(.0028,.065),(.008,.075),(.0165,.095),(.0215,.125),(.0205,.165),(.0185,.178)],12,c),19));P.append((lathe([(0,.078),(.0145,.093),(.0192,.122),(.0192,.150),(0,.150)],10,c),20))
    return P
# ================= the gowns =================
def cut(V,T,f):
    """keeps f>0, cutting the triangles that cross"""
    ins=f[T]>0;c=ins.sum(1);new=[];cache={};n0=len(V);W=dense(V)
    def k(a,b):
        key=(min(a,b),max(a,b))
        if key not in cache:
            t=f[a]/(f[a]-f[b]);v=V[a:a+1].copy();v['p']=V['p'][a]+(V['p'][b]-V['p'][a])*t;setn(v,(V['n'][a,:3]*(1-t)+V['n'][b,:3]*t)[None]);setw(v,(W[a]*(1-t)+W[b]*t)[None]);v['m'][0,1:3]=np.round(V['m'][a,1:3]*(1-t)+V['m'][b,1:3]*t);cache[key]=n0+len(new);new.append(v)
        return cache[key]
    ex=[]
    for t,q in zip(T[(c>0)&(c<3)],ins[(c>0)&(c<3)]):
        one=q.sum()==1;i=int(np.where(q if one else ~q)[0][0]);a,b,d=t[i],t[(i+1)%3],t[(i+2)%3];p,r=k(a,b),k(a,d);ex+=[[a,p,r]] if one else [[p,b,d],[p,d,r]]
    return (np.concatenate([V]+new) if new else V),(np.concatenate([T[c==3],np.array(ex)]) if ex else T[c==3])
def ring_radius(P,T,zc,c,n=96):
    q=P[T];q=q[(q[:,:,2].min(1)<zc)&(q[:,:,2].max(1)>zc)];S=[]
    for t in q:
        e=[t[a]+(zc-t[a,2])/(t[b,2]-t[a,2])*(t[b]-t[a]) for a,b in ((0,1),(1,2),(2,0)) if (t[a,2]-zc)*(t[b,2]-zc)<0]
        if len(e)==2:S+=[e[0]+(e[1]-e[0])*s for s in (0,.5,1)]
    S=np.array(S)[:,:2]-c;a=np.arctan2(S[:,1],S[:,0]);r=np.hypot(*S.T);th=np.arange(n)/n*2*pi-pi;R=np.zeros(n)
    for i,t in enumerate(th):d=np.abs((a-t+pi)%(2*pi)-pi);R[i]=r[d<.06].max() if (d<.06).any() else r[np.argmin(d)]
    for _ in range(2):R=(np.roll(R,1)+2*R+np.roll(R,-1))/4
    return th,R
B42=None
def gown(out,f,src,zc=.630,hem=(.23,.23),power=1.5,folds=(.010,.030),ks=(9,14,21),train=0.,gloss=.30,seed=3,mat=6,gloves=False,wide=.17):
    T=f.tris(f.info['outfits'][src]);u,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);V=f.V[u].copy();P=V['p'].astype(float);mt=V['m'][T[:,0],0]
    dress=np.isin(mt,(6,8));Vt,Tt=cut(V,T[dress],P[:,2]-zc);out.add(Vt,Tt)                                          # the bodice as it was
    low=(P[T][:,:,2].max(1)<.52)&(P[T][:,:,2].min(1)>-.105);body=T[(mt==5)&~low]                                     # legs inside the skirt are not needed
    if gloves:
        arm=lambda t:np.abs(P[t][:,:,0]-CX).min(1)>.268;V,body=V,body;a_=np.abs(P[:,0]-CX)-.262;V,bb=cut(V,body,a_);g=bb;a2=np.abs(V['p'][:,0].astype(float)-CX)-.2625;V,body=cut(V,body,-a2);Vg=V.copy();Vg['p']+=V['n'][:,:3]/127.*.0016;setm(Vg,8,1-V['m'][:,1]/255.*.6,.34);out.add(Vg,g)
    out.add(V,body);out.add(V,T[(mt==9)|(mt==11)])
    c=np.array([CX,.045]);th,R0=ring_radius(P,T[dress],zc,c);n=len(th);zb=-.226;nr=30;ph=np.random.default_rng(seed).uniform(0,2*pi,(len(ks),2));G=np.zeros((nr,n,3));SH=np.ones((nr,n));ct,st=np.cos(th),np.sin(th)
    for i in range(nr):
        t=(i/(nr-1))**.92;z=zc+.012+(zb-zc-.012)*t if i else zc+.002;s=t**power;bk=np.clip(st,0,1);ell=1/np.sqrt((ct/hem[0])**2+(st/(hem[1]+train*bk**2))**2);r_=R0*(1+.02*np.sin(min(t*6,pi)))*(1-s)+ell*s
        leg=1/np.sqrt((ct/np.interp(z,[-.23,.05,.22,.40,.64],[.165,.150,.150,.162,.155]))**2+(st/np.interp(z,[-.23,-.1,.05,.35,.64],[.175,.130,.105,.115,.120]))**2);k=min(1,t*4);r_=np.maximum(r_,leg*k+r_*(1-k));fo=np.zeros(n)
        for q,(a,b) in zip(ks,ph):w=np.cos(q*th+a+.5*np.sin(round(2.1*1)*th*0+2.1*t+b));fo+=np.sign(w)*np.abs(w)**.8
        fo/=len(ks)*.75;amp=folds[0]*sm(0,.35,t)+folds[1]*t**1.4;r2=r_+amp*fo;SH[i]=1-.50*sm(-.1,.8,t)*np.clip(-fo,0,1)*min(1,amp/.012)-.10*t;G[i]=np.c_[c[0]+r2*ct,c[1]+r2*st,np.full(n,z)]
    G[1:-1]=.25*G[:-2]+.5*G[1:-1]+.25*G[2:];p=G.reshape(-1,3);Ts=grid_tris(nr,n,True);N=normals(p,Ts)
    if ((p[:,:2]-c)*N[:,:2]).sum(1).mean()<0:Ts=Ts[:,[0,2,1]];N=-N
    S=verts(len(p));S['p']=p;ut=np.unique(Tt);near=np.argmin(((p[:n*6,None,:]-Vt['p'][ut][None])**2).sum(2),1);row=np.repeat(np.arange(6),n);k=sm(5.5,0,row)[:,None];N[:n*6]=N[:n*6]*(1-k)+Vt['n'][ut][near][:,:3]/127.*k;setn(S,N)
    ix=B42.index;W=np.zeros((len(p),42));z=p[:,2];L=sm(-wide,wide,p[:,0]-CX);pel=sm(.40,.645,z);ca=.94*sm(.30,.10,z)
    L2=sm(-.42,.42,p[:,0]-CX)
    for sd,wl,w2 in (('_l',L,L2),('_r',1-L,1-L2)):W[:,ix('thigh'+sd)]+=(1-pel)*(1-ca)*wl;W[:,ix('calf'+sd)]+=(1-pel)*ca*w2
    W[:,ix('pelvis')]+=pel;W[:n*6]=W[:n*6]*(1-k)+dense(Vt[ut])[near]*k;setw(S,W);setm(S,mat,SH.ravel()*(1-.12*sm(.3,-.2,z)),gloss);m0=Vt['m'][ut][near]
    for q in (1,2):S['m'][:n*6,q]=np.round(S['m'][:n*6,q]*(1-k[:,0])+m0[:,q]*k[:,0])
    out.add(S,Ts)
# ================= build =================
def held(O,E,sets):
    H={}
    if 'tray' in sets:w=E.world['tray'][0];i=E.names.index;pal=(w[i('middle_01_r')][:3,3]+w[i('hand_r')][:3,3])/2;H['tray']=O.range(lambda:put(O,E,'tray','hand_r',np.eye(3),pal+np.array([0,-.01,.024]),tray_pieces()))
    ch,vd,br,bd=E.violin;H['violin']=O.range(lambda:(put(O,E,'violin','spine_03',rot_to(vd,(.25,.1,1)),ch-vd*.02,fiddle(.325)),put(O,E,'violin','hand_r',rot_to(-bd),br+bd*.16+np.array([0,0,.004]),bowstick(.66))))
    if 'cello' in sets:cb,cd,hd=E.cello;H['cello']=O.range(lambda:(put(O,E,'cello','pelvis',rot_to(cd,(0,-1,.2)),cb-cd*.30,fiddle(.62)),put(O,E,'cello','hand_r',rot_to(-hd,(0,-1,0)),cb+hd*.17+np.array([0,-.052,0]),bowstick(.60))))
    return H
def main():
    global B42
    EM=C.evening('men');EF=C.evening('women');B42=EM.BN;J,TJ,cell=dinner_jacket();OUT.mkdir(exist_ok=True)
    def clipset(P,E,names):
        g=lambda n:(E.out[n] if n in E.out else (P.clip(n),P.info['dur'][n],P.info['dist'].get(n)));return {n:g(n)[0] for n in names},{n:g(n)[1] for n in names},{n:g(n)[2] for n in names if g(n)[2]}
    # ---- men
    m=Pack(CW/'men/export/m');A0=Image.open(CW/'men/export/m.jpg').convert('RGB');A=Image.new('RGB',(4096,3840),(128,0,0));A.paste(A0.crop((0,0,4096,2304)),(0,0));A.paste(cell_image(cell),(0,2304));O=Out()
    mv=m.V.copy();mv['u'][:,1]=np.round(mv['u'][:,1]*(3072/3840));ot=O.range(lambda:O.add(place(J,0,2304,CWID,CHEI,4096,3840),TJ));one=O.ni
    faces=[dict(f,range=O.range(lambda:O.add(mv,m.tris(f['range'])))) for f in m.info['faces']];gl=O.range(lambda:O.add(mv,m.tris(m.info['glass'])));H=held(O,EM,('tray','cello'));blk=[.016,.016,.019]
    L=lambda f,**k:dict(dict(model='m',outfit='tux',face=f,sweater=blk,trousers=[.030,.030,.036],shirt=[.70,.69,.66],skin=[1,1,1],hair=[1,1,1],shoe=[.016,.015,.015],metal=[.012,.012,.014],tall=1.),**k)
    looks={'guest%d'%i:L(i,tall=t) for i,t in enumerate((1.,.985,1.035,1.02,1.01,1.,.99,1.,1.03,1.,.985)[:len(faces)])};looks['midnight']=L(4,sweater=[.012,.016,.040],trousers=[.012,.013,.022],tall=1.02);looks['waiter']=L(1,sweater=[.62,.60,.55],trousers=[.60,.58,.53],tall=.99);looks['doorman']=L(8,tall=1.045)
    O.write(OUT/'m',dict(kind=2,indices=one,bones=42,outfits={'tux':ot},faces=faces,hairdos={},glass=gl,held=H,looks=looks,bone_names=B42),*clipset(m,EM,('idle','stand','talk','glass','sit','sitx','sittalk','sitglass','walk','walkf','run','slow','tray','traywalk','violin','cello')));A.save(OUT/'m.jpg',quality=86);(OUT/'LICENSES-men.txt').write_text((CW/'men/export/LICENSES-men.txt').read_text())
    # ---- Eli
    e=Pack(CW/'eli2/export/e');EA=Image.open(CW/'eli2/export/e.webp').convert('RGBA');N=Image.new('RGBA',(4096,2048),(128,0,0,255));N.paste(EA.crop((2048,0,4096,2048)),(2048,0));N.paste(cell_image(cell).convert('RGBA'),(0,0));O=Out();mo=e.info['morph'];mb=np.fromfile(CW/'eli2/export/e.morph',np.uint8);mb=mb.reshape(mo['n'],-1)
    tf=e.tris(e.info['faces'][0]['range']);tf=tf[~((e.V['m'][tf[:,0],0]==5)&(e.V['p'][tf][:,:,2].max(1)<1.128))];u=np.unique(tf);MM=np.zeros((len(e.V),mb.shape[1]),np.uint8);MM[mo['at']:mo['at']+mo['n']]=mb
    TE=TJ[J['m'][TJ[:,0],0]!=5];TE=np.concatenate([TE,TJ[(J['m'][TJ[:,0],0]==5)&(J['m'][TJ[:,0],3]<128)]]);ot=O.range(lambda:O.add(place(J,0,0,CWID,CHEI,4096,2048),TE));at=O.nv;fr=O.range(lambda:O.add(e.V,tf));n=O.nv-at;(OUT/'e.morph').write_bytes(MM[u].tobytes());hr=O.range(lambda:O.add(e.V,e.tris(e.info['hairdos']['eli'])));H=held(O,EM,());G=O.range(lambda:O.add(mv,m.tris(m.info['glass'])))
    K=clipset(m,EM,('idle','stand','talk','glass','walk','walkf','run','slow','sit'))
    for k in ('idle','stand','talk','walk','walkf','run','sit'):
        if k in e.info['clips']:
            K[0][k]=e.clip(k);K[1][k]=e.info['dur'][k]
            if k in e.info['dist']:K[2][k]=e.info['dist'][k]
    O.write(OUT/'e',dict(kind=3,indices=O.ni,bones=42,outfits={'eli':ot},faces=[dict(range=fr,skin=e.info['faces'][0]['skin'],name='Eli')],hairdos={'eli':hr},glass=G,looks={'eli':L(0,model='e',hairdo='eli',outfit='eli',tall=1.016)},morph=dict(mo,at=at,n=n),bone_names=B42),*K);N.save(OUT/'e.webp',quality=88,method=6,exact=True)
    # ---- women
    f=Pack(ROOT/'altair/media/f');O=Out();o={};add=lambda nm,src,**k:o.__setitem__(nm,O.range(lambda:gown(O,f,src,**k)))
    add('column','lbd',hem=(.200,.195),power=1.2,folds=(.003,.010),gloss=.20);one=O.ni
    add('bias','slip',hem=(.300,.300),power=2.2,folds=(.006,.030),train=.10,gloss=.42,seed=5);add('halter','backless',hem=(.270,.275),power=1.9,folds=(.005,.024),train=.12,gloss=.36,seed=8)
    add('ball','cami',zc=.800,hem=(.470,.460),power=.85,folds=(.012,.040),ks=(8,13,19),gloss=.33,seed=11,mat=8,wide=.26);add('gloved','slip',hem=(.260,.260),power=1.9,folds=(.005,.024),gloss=.36,seed=13,gloves=True)
    faces=[dict(q,range=O.range(lambda:O.add(f.V,f.tris(q['range'])))) for q in f.info['faces']];hd={k:O.range(lambda:O.add(f.V,f.tris(v))) for k,v in f.info['hairdos'].items()};gl=O.range(lambda:O.add(f.V,f.tris(f.info['glass'])));H=held(O,EF,())
    HC={}                                                                     # hair colours as the crowd's looks use them
    for k,l in f.info['looks'].items():HC[l.get('hairname',k)]=l.get('hair',[1,1,1])
    print('hair colours',HC,f.info.get('hairColours'));src=f.info.get('hairColours');src=src if isinstance(src,dict) else {}
    DEF=dict(black=[.16,.15,.17],darkbrown=[.42,.36,.33],brown=[.8,.7,.62],chestnut=[.95,.66,.5],auburn=[1.35,.62,.38],honey=[2.2,1.75,1.25],blonde=[3.,2.5,1.8],platinum=[3.6,3.3,2.8]);hc=lambda n:src.get(n,DEF[n]);sil,gld=[.72,.73,.76],[.80,.60,.28]
    W=lambda o_,fc,hdo,hair,col,**k:dict(dict(model='f',outfit=o_,face=fc,hairdo=hdo,hair=hc(hair),skin=[1,1,1],sweater=col,trousers=col,shirt=[.5,.5,.5],shoe=[.03,.03,.034],metal=sil),**k)
    looks={'black_column':W('column',0,'updo','chestnut',[.018,.018,.022]),'ruby':W('halter',1,'updo','black',[.30,.014,.028],metal=gld),'emerald':W('bias',3,'swept','auburn',[.010,.115,.062],metal=gld),'sapphire':W('column',2,'updo','black',[.018,.036,.20]),'silver':W('bias',3,'bob','platinum',[.38,.39,.42]),
     'taffeta':W('ball',1,'updo','darkbrown',[.016,.016,.020],trousers=[.16,.012,.040],metal=gld),'plum':W('halter',2,'curlbob','black',[.10,.018,.085]),'gloves':W('gloved',0,'swept','blonde',[.020,.020,.024]),'gold':W('bias',2,'sleek','black',[.44,.27,.09],metal=gld),'ink':W('ball',0,'sidepart','honey',[.020,.026,.060],trousers=[.020,.026,.070]),'grey':W('column',3,'updo','platinum',[.16,.165,.18]),'rose':W('bias',1,'pony','brown',[.46,.20,.18],metal=gld),'player':W('column',1,'sleek','darkbrown',[.016,.016,.018]),
     # stand-ins: the final Bianca is still to be designed, the final Vera is being made
     'bianca':W('halter',3,'waves','honey',[.66,.62,.54],metal=gld,standin=1),'vera':W('gloved',4,'vera','black',[.016,.015,.018],standin=1)}
    if 'vera' in f.info['looks']:looks['vera']['hair']=f.info['looks']['vera'].get('hair',looks['vera']['hair'])
    O.write(OUT/'f',dict({k:f.info[k] for k in ('blink','hairSkull','hairColours') if k in f.info},kind=f.info.get('kind',1),indices=one,bones=42,outfits=o,faces=faces,hairdos=hd,glass=gl,held=H,looks=looks,bone_names=B42),*clipset(f,EF,('idle','stand','talk','glass','sit','sittalk','sitglass','walk','walkf','run','slow','violin','lean')))
    Image.open(ROOT/'altair/media/f.png').save(OUT/'f.webp',quality=90,method=6,exact=True)
    for p in sorted(OUT.glob('[mef].*')):print(p.name,p.stat().st_size//1024,'kB')
if __name__=='__main__':main()
