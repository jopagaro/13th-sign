"""Textures for the hero on the Vincent Freelance bust (CC-BY): portrait projected onto the artist's head without changing its shape,
painted eyes, a strand texture and fresh UVs for the hair strips.   python3 h3_tex.py <out>"""
import sys,json,numpy as np
from PIL import Image
D=sys.argv[1];SZ=2048
d=np.load(D+'/bust.npz');V=d['v'].copy();T=d['T'];U=d['U'];isz=d['isz']
EYE=np.array([1.25,-0.0654,1.3431])
def loc(p):  # metres: x right, y forward (towards camera), z up, origin between the pupils
    q=p-EYE;return np.stack([q[:,0],-q[:,1],q[:,2]],1)
v=loc(V)
def vnorm(v,T):
    n=np.zeros_like(v);fn=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]])
    for k in range(3):np.add.at(n,T[:,k],fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
body=(isz[T]>10000).all(1);head=body&(U[...,0].mean(1)>=1);Th=T[head];Uh=U[head].copy();Uh[...,0]-=1
n=-vnorm(v,T[body]);
if (n[Th[:,0]]*v[Th[:,0]]).sum()<0:pass
# rasterise the head UVs
def raster(uvt,size):
    tid=-np.ones((size,size),np.int32);bar=np.zeros((size,size,3),np.float32);P=uvt*[size,size];P[...,1]=size-P[...,1]
    for i,t in enumerate(P):
        x0,y0=np.floor(t.min(0)).astype(int);x1,y1=np.ceil(t.max(0)).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,size-1);y1=min(y1,size-1)
        if x1<x0 or y1<y0:continue
        xs,ys=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);den=(t[1,1]-t[2,1])*(t[0,0]-t[2,0])+(t[2,0]-t[1,0])*(t[0,1]-t[2,1])
        if abs(den)<1e-12:continue
        a=((t[1,1]-t[2,1])*(xs-t[2,0])+(t[2,0]-t[1,0])*(ys-t[2,1]))/den;b=((t[2,1]-t[0,1])*(xs-t[2,0])+(t[0,0]-t[2,0])*(ys-t[2,1]))/den;c=1-a-b
        m=(a>=-.02)&(b>=-.02)&(c>=-.02);tid[y0:y1+1,x0:x1+1][m]=i;bar[y0:y1+1,x0:x1+1][m]=np.stack([a,b,c],-1)[m]
    return tid,bar
tid,bar=raster(Uh,SZ);ok=tid>=0;t=tid[ok];w=bar[ok]
P=(v[Th[t]]*w[...,None]).sum(1);N=(n[Th[t]]*w[...,None]).sum(1);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
x,y,z=P[:,0],P[:,1],P[:,2];ax=np.abs(x)
img=np.array(Image.open(D+'/../../pipeline/in/portrait-sheet.png').convert('RGB')).astype(float)
L=json.load(open(D+'/../../recon/scripts/landmarks.json'))['landmarks_px'];O=np.array([448.,284.])
# portrait <-> head correspondence. The head keeps the artist's shape; the picture is warped to it.
MZ=np.array(json.load(open(D+'/../scripts/hero_landmarks.json'))['mesh_z_mm'])/1000    # brow, eye, nose tip, subnasale, lip line, lower lip, chin bottom
PZ=np.array([L['pupil_r'][1]-22,284,L['nose_tip'][1],L['subnasale'][1],L['lip_line'][1],L['lip_bot'][1],L['chin_bottom'][1]])-284.
zz=np.r_[.09,MZ,-.14];pp=np.r_[PZ[0]-(.09-MZ[0])/.00045,PZ,PZ[-1]+(MZ[-1]+.14)/.00045]
py=284+np.interp(-z,-zz,pp)
MX=np.array(json.load(open(D+'/../scripts/hero_landmarks.json'))['mesh_x_mm'])/1000;PX=np.array([0,65,138.])
px=448+np.sign(x)*np.interp(ax,np.r_[MX,.2],np.r_[PX,PX[-1]+(.2-MX[-1])/.00045])
def sample(px,py):
    px=np.clip(px,0,img.shape[1]-1.001);py=np.clip(py,0,img.shape[0]-1.001);x0=px.astype(int);y0=py.astype(int);fx=(px-x0)[:,None];fy=(py-y0)[:,None]
    return (img[y0,x0]*(1-fx)+img[y0,x0+1]*fx)*(1-fy)+(img[y0+1,x0]*(1-fx)+img[y0+1,x0+1]*fx)*fy
col=sample(px,py);sm=lambda a,b_,x:np.clip((x-a)/(b_-a),0,1)**2*(3-2*np.clip((x-a)/(b_-a),0,1))
SK=img[330:350,480:520].reshape(-1,3).mean(0);lum=col.mean(1)/SK.mean();dpx=px-448;dpy=py-284
conf=sm(.15,.5,N[:,1])*sm(-.04,-.015,y-0)      # facing the camera and on the front of the head
conf*=sm(140,128,np.abs(dpx))*sm(232,222,dpy)*sm(-118,-104,dpy)              # inside the portrait's face
brow=(dpy>-36)&(dpy<-8)&(np.abs(dpx)>14)&(np.abs(dpx)<118);eye=(np.abs(dpy)<16)&(np.abs(np.abs(dpx)-65)<34)
dark=np.where(brow|eye,0,sm(.74,.56,lum)*sm(-4,-14,dpy)+sm(.8,.62,lum)*sm(100,116,np.abs(dpx)));conf*=1-np.clip(dark,0,1)    # hair, forehead lock and sideburns are not skin
col=col*(1-.45*brow*sm(.8,.55,lum))[:,None]       # darker eyebrows
H=np.zeros((SZ,SZ,3));Wm=np.zeros((SZ,SZ));cw=conf**4*(lum>.82)*(lum<1.15);H[ok]=col*cw[:,None];Wm[ok]=cw
def box(a,r,ax_):
    r=max(1,int(r));c=np.cumsum(np.pad(a,[(r+1,r) if k==ax_ else (0,0) for k in range(2)],mode='edge'),axis=ax_);n_=a.shape[ax_];s0=[slice(None)]*2;s1=[slice(None)]*2;s0[ax_]=slice(0,n_);s1[ax_]=slice(2*r+1,2*r+1+n_);return (c[tuple(s1)]-c[tuple(s0)])/(2*r+1)
def blur(a,r):
    a=a.astype(np.float64)
    for _ in range(3):a=box(box(a,r*.6,0),r*.6,1)
    return a
fill=np.zeros((SZ,SZ,3))+SK*.95
for r in (SZ/6,SZ/12,SZ/24):
    bw=blur(Wm,r);bc=np.stack([blur(H[...,k],r) for k in range(3)],-1)/np.maximum(bw,1e-6)[...,None];a=np.clip(bw*4,0,1)[...,None];fill=fill*(1-a)+bc*a
fill=fill*.45+SK*.55
rng=np.random.default_rng(3);gr=blur(rng.normal(0,1,(SZ,SZ)),1.2);gr/=gr.std()
shade=(.86+.14*np.clip(N[:,2]*.5+.6,0,1))*(.9+.1*np.clip(N[:,1]*.5+.5,0,1))
rec=fill[ok]*shade[:,None]*(1+.011*gr[ok])[:,None];out=rec*(1-conf[:,None])+col*conf[:,None]
# scalp under the hair: head surface close to the hair strips
hv=loc(d['hv']);dist=np.full(len(v),9.)
used=np.unique(Th)
for i in range(0,len(used),400):
    k=used[i:i+400];dist[k]=np.sqrt(((v[k][:,None,:]-hv[None,::3,:])**2).sum(-1)).min(1)
ds=(dist[Th[t]]*w).sum(1);scalp=sm(.007,.003,ds)*np.maximum(sm(.044,.052,z),sm(-.005,-.03,y)*sm(-.03,.0,z))
ROOT=np.array([30,20,15.]);out=out*(1-scalp[:,None])+ROOT*scalp[:,None]
tex=np.zeros((SZ,SZ,3));tex[:]=SK;tex[ok]=out;m_=ok.astype(np.float32);bm_=blur(m_,2);bl=np.stack([blur(tex[...,k]*m_,2) for k in range(3)],-1)/np.maximum(bm_,1e-4)[...,None];tex=np.where(ok[...,None],tex,np.where(bm_[...,None]>.02,bl,SK))
Image.fromarray(np.clip(tex,0,255).astype(np.uint8)).save(D+'/face.png')
cf=np.zeros((SZ,SZ));cf[ok]=conf;Image.fromarray((cf*255).astype(np.uint8)).save(D+'/face-confidence.png')
# body (shoulders, chest): plain skin for now
Image.fromarray(np.clip(np.zeros((8,8,3))+SK*.84,0,255).astype(np.uint8)).save(D+'/skin.png')
# eyes: painted iris looking straight ahead, mapped by frontal projection
E_=512;yy,xx=np.mgrid[0:E_,0:E_];r=np.hypot(xx-E_/2,yy-E_/2)/(E_/2)        # texture spans +-13 mm around the pupil
ir=.47;IRIS=np.array([104,92,50.])
ang=np.arctan2(yy-E_/2,xx-E_/2);fib=.5+.5*np.sin(ang*41+np.sin(ang*7)*2);rad=np.clip(r/ir,0,1)
e=np.zeros((E_,E_,3))+np.array([198,190,182.])*(1-.25*np.clip((r-.5)/.5,0,1))[...,None]
iris=IRIS[None,None,:]*(1.25-.5*rad[...,None])*(.86+.28*fib[...,None]);iris=iris*(1-sm(.8,1.,rad)[...,None]*.75)+np.array([120,96,52.])*(sm(.42,.2,rad)*sm(.16,.26,rad))[...,None]*.5
a=sm(ir,ir-.03,r)[...,None];e=e*(1-a)+iris*a;p_=sm(.15,.13,r)[...,None];e=e*(1-p_)+np.array([8,7,7.])*p_
e*=(1-.6*sm(.52,.2,yy/E_))[...,None];hl=np.exp(-(((xx-E_*.44)/(E_*.03))**2+((yy-E_*.42)/(E_*.03))**2))[...,None];e=e*(1-hl)+255*hl
Image.fromarray(np.clip(e,0,255).astype(np.uint8)).save(D+'/eye.png')
eyes=(isz[T]==2946).all(1);Te=T[eyes];EU=[]
for tri in Te:
    c=v[tri];s=np.sign(c[:,0].mean());EU.append([((c[k,0]-s*.0279)/.026+.5,(c[k,2])/.026+.5) for k in range(3)])
# hair strips: new UVs (u across the strip, v from root to tip) and a strand texture with see-through tips
hT=d['hT'];par=np.arange(len(hv))
def fnd(i):
    while par[i]!=i:par[i]=par[par[i]];i=par[i]
    return i
for a_,b_,c_ in hT:
    ra=fnd(a_);par[fnd(b_)]=ra;par[fnd(c_)]=ra
root=np.array([fnd(i) for i in range(len(hv))]);hUV=np.zeros((len(hv),2));ids=np.unique(root);NC=16
for j,i in enumerate(ids):
    k=np.where(root==i)[0];c=hv[k]-hv[k].mean(0);u_,s_,vt=np.linalg.svd(c,full_matrices=False);tl=c@vt[0];tw=c@vt[1]
    sc=hv[k][:,2]+.5*hv[k][:,1]         # roots sit higher and further forward than tips
    if np.corrcoef(tl,sc)[0,1]>0:tl=-tl
    vv=(tl-tl.min())/max(np.ptp(tl),1e-6);uu=(tw-tw.min())/max(np.ptp(tw),1e-6);col_=rng.integers(0,NC)
    hUV[k,0]=(col_+.06+.88*uu)/NC;hUV[k,1]=1-(.02+.96*vv)
HW,HH=1024,512;hx=np.arange(HW);cu=(hx%(HW//NC))/(HW//NC);hy=np.linspace(0,1,HH)[:,None]      # hy 0 = root, 1 = tip
def nz(n_,k_):
    s_=rng.normal(0,1,n_);kk=np.hanning(k_);s_=np.convolve(np.r_[s_[-k_:],s_,s_[:k_]],kk/kk.sum(),'same')[k_:-k_];return s_/s_.std()
st=nz(HW,31)*.6+nz(HW,9)*.4;lum_=.15+.022*st[None,:]+.035*np.exp(-((hy-.35)/.2)**2)-.03*sm(.2,0,hy)
lum_=lum_*(.86+.14*np.sin(np.pi*cu)[None,:]**.5);lum_=np.clip(lum_,.06,1)
rgb=np.stack([lum_*1.10,lum_*.72,lum_*.50],-1)+np.clip(nz(HW,21)-1.2,0,1)[None,:,None]*np.array([.07,.045,.02])*np.exp(-((hy-.4)/.3)**2)[...,None]
alpha=(np.abs(cu-.5)[None,:]*2<(1-sm(.78,1.,hy)**1.5)*np.ones((1,HW))).astype(float)       # full strip, narrowing to a point at the tip
Image.fromarray((np.clip(np.dstack([rgb,alpha]),0,1)*255).astype(np.uint8),'RGBA').save(D+'/hair.png')
np.savez(D+'/hero.npz',V=V,T=T,U=U,isz=isz,head=head,body=body,eyes=eyes,EU=np.array(EU),hv=d['hv'],hT=hT,hUV=hUV)
print('head tris',head.sum(),'confident texels %.0f%%'%(100*(conf>.5).mean()),'skin',SK.round(),'iris',IRIS.round(),'hair strips',len(ids))
