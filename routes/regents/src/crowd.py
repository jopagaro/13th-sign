"""Bakes the onlookers of The Regents out of the crowd kit of the clubs (altair/media/f.*, siberia/media/m.*): each look is dressed for the day,
posed over six moments of one quiet movement, thinned out and written with its colours at the corners into ../crowd-data.js.
Also two of the school cast (character-work/school-cast) at the table outside the Crab Pot, and the heads of Tripp, Charlie and Sebastian on the
kit's seated drivers (cars/media/people.*), for the cars of the race.
Run from any folder: python3 src/crowd.py [preview folder]"""
import base64,json,sys
import numpy as np
from pathlib import Path
from PIL import Image
W=Path(__file__).resolve().parents[3];FR=6
def load(p,img):
 d=json.loads((W/(p+'.json')).read_text());b=np.fromfile(W/(p+'.bin'),np.uint8);n=d['verts']*32;v=b[:n].reshape(-1,32)
 f=lambda a,t:np.ascontiguousarray(v[:,a[0]:a[1]]).view(t)
 im=np.asarray(Image.open(W/img).convert('RGBA'),np.float32)/255
 return dict(d=d,pos=f((0,12),'<f4').astype(float),nor=f((12,16),np.int8)[:,:3]/127.,uv=f((16,20),'<u2')/65535.,j=v[:,20:24].astype(int),w=v[:,24:28]/255.,mt=v[:,28:32].astype(float),
  ix=np.frombuffer(b[n:].tobytes(),'<u4'),an=np.fromfile(W/(p+'.anim'),'<f4').reshape(-1,d['bones'],3,4),im=im)
C='../character-work/school-cast/export/s';S_=load(C,C+'.webp')
M=load('siberia/media/m','siberia/media/m.jpg');F=load('altair/media/f','altair/media/f.png')
def tex(S,uv):h,w=S['im'].shape[:2];return S['im'][np.clip((uv[:,1]*h).astype(int),0,h-1),np.clip((uv[:,0]*w).astype(int),0,w-1)]
mix=lambda a,b,t:a+(b-a)*t
def look(S,outfit,face,clip,hair=None,hc=(1,1,1),top=(.5,.5,.5),leg=(.08,.11,.2),third=(.6,.6,.6),shoe=(.05,.03,.02),metal=(.02,.02,.024),only=None,fine=1,tall=1):
 d=S['d'];fem=S is F;fc=d['faces'][face];rs=([] if only else [d['outfits'][outfit]])+[fc['range']]+([d['hairdos'][hair]] if hair else [])
 rs=[q for r in rs for q in (r if isinstance(r[0],list) else [r])]
 tri=np.concatenate([S['ix'][r[0]:r[0]+r[1]] for r in rs]).reshape(-1,3)
 k=S['mt'][:,0].astype(int);q=tex(S,S['uv']);top,leg,third,shoe,metal,hc=[np.array(x,float) for x in (top,leg,third,shoe,metal,hc)];sk=np.array(fc['skin'])
 y=S['mt'][:,1:2]/255;g=S['mt'][:,2:3]/255;pt=S['mt'][:,3:4]/255;c=np.ones((len(k),3))*.3
 def put(m,v):c[m]=np.broadcast_to(v,(len(k),3))[m]
 if not fem:
  f=(q[:,:1]*2)**1.25;cl=np.where(pt>.5,metal,mix(mix(top,leg,q[:,1:2]),third,q[:,2:3]))*f
  put((k==6)|(k==8),cl);put(k==2,q[:,:3]*hc*2*(.28+.72*(1-y)));put(k==13,q[:,:3]**2*1.1);b=sk*mix(1,f,.8);put(k==5,b*(b*.35+.72)*(1-y));put(k==9,shoe*f);b=mix(q[:,:3],sk,pt);put(k==1,b*(b*.35+.72)*(1-y));put(k==3,q[:,:3]*.5)
 else:
  sd=1-y;put(k==5,sk*sd**np.array([.55,.85,.95]));m=np.clip(q[:,3:4]*2-1,0,1);put(k==1,mix(np.array([.05,.034,.026])*hc,q[:,:3],m));put(k==2,q[:,:3]*hc*(.3+.7*sd));put(k==3,q[:,:3]*.6)
  put(k==6,top*(.45+.55*sd));put(k==8,leg*(.45+.55*sd));put(k==9,shoe*sd);put(k==11,metal*.5)
  hairtri=k[tri[:,0]]==2;mid=tex(S,S['uv'][tri].mean(1))[:,3];tri=tri[~(hairtri&(mid<.35))]
 if S is S_:hairtri=k[tri[:,0]]==13;tri=tri[~(hairtri&(tex(S,S['uv'][tri].mean(1))[:,3]<.45))]
 # thin out: corners of one small cell that face the same way become one
 used=np.unique(tri);fv=np.zeros(len(k),bool);r=fc['range'];fv[np.unique(S['ix'][r[0]:r[0]+r[1]])]=True
 cell=np.where(fv,.0085,np.where(k==2,.020,.017)) if not fem else np.where(fv,.0105,np.where(k==2,.030,.024));cell=cell/fine;key={};mp=np.arange(len(k))
 hd=S['pos'][:,2]>1.2
 for i in used:
  o=(tuple(np.round(S['pos'][i]/cell[i]).astype(int)),k[i]);l=key.setdefault(o,[])
  for j in l:
   if S['nor'][i]@S['nor'][j]>(.25 if k[i]==2 else .45):mp[i]=j;break
  else:l.append(i)
 t=mp[tri];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,2]!=t[:,0])];t=np.unique(np.array([np.roll(a,-int(np.argmin(a))) for a in t]),axis=0)
 u,inv=np.unique(t,return_inverse=True);t=inv.reshape(-1,3)
 a0,n=d['clips'][clip];P=[];N=[]
 for f in range(FR):
  B=S['an'][a0+int(f*n/FR)][S['j'][u]];R=(B*S['w'][u][:,:,None,None]).sum(1);p=np.einsum('nij,nj->ni',R[:,:,:3],S['pos'][u])+R[:,:,3];m=np.einsum('nij,nj->ni',R[:,:,:3],S['nor'][u]);P.append(p);N.append(m/np.linalg.norm(m,axis=1,keepdims=True).clip(1e-6))
 P=np.array(P)-[1.25,0,-.238];P*=1.088*(.94 if fem else 1)*tall;print(outfit,fc['name'],clip,len(u),'corners',len(t),'triangles, height %.2f'%P[0][:,2].max())
 return P,np.array(N),c[u],t,k[u],d['dur'][clip]
L=[look(M,'oxford',0,'talk',top=(.44,.55,.74),leg=(.10,.085,.055)),look(M,'knit',2,'idle',top=(.60,.52,.38),leg=(.05,.075,.15)),look(M,'shirt',3,'glass',top=(.62,.62,.60),leg=(.20,.16,.10)),
 look(M,'blazer',9,'stand',top=(.055,.075,.14),leg=(.30,.27,.22),third=(.66,.66,.64)),look(M,'knit',4,'talk',top=(.09,.17,.12),leg=(.16,.14,.12)),look(M,'oxford',7,'sway',top=(.50,.17,.13),leg=(.055,.08,.15)),
 look(F,'halter',0,'talk','waves',(1.55,1.2,1.0),top=(.66,.66,.64),leg=(.06,.095,.19)),look(F,'cami',2,'sway','curlbob',(.34,.36,.42),top=(.62,.36,.09),leg=(.06,.09,.18)),look(F,'racer',3,'idle','pony',(3.0,2.75,2.2),top=(.07,.13,.27),leg=(.42,.37,.28)),look(F,'halter',1,'stand','bob',(.75,.74,.74),top=(.16,.36,.30),leg=(.05,.06,.10))]
def cast(n,clip,**o):
 l=S_['d']['looks'][n];return look(S_,l['outfit'],l['face'],clip,l['hairdo'],l['hair'],l['sweater'],l['trousers'],l['shirt'],l['shoe'],l['metal'],tall=l['tall'],**o)
L+=[cast('s14','sitx'),cast('s06','sittalk')]
# drivers: the kit's seated man keeps his body, in other colours; face and hair are the cast's
DT=np.dtype([('p','<i2',3),('n','i1',3),('z','u1'),('uv','<u2',2),('c','u1',4)]);pj=json.loads((W/'cars/media/people.json').read_text());pb=(W/'cars/media/people.dat').read_bytes()
def driver(name,man,top):
 o,n,t=pj['people'][man]['body'];v=np.frombuffer(pb,DT,n,o).copy();ix=np.frombuffer(pb,'<u2',t,o+18*n).reshape(-1,3);k=v['c'][:,3]
 head=v['p'][k==17]/9000.;nose=head[np.abs(head[:,0]+.337)<.02];nose=nose[nose[:,1].argmax()]
 P,N,c,T,kk,_=cast(name,'sit',only=1,fine=1.35);P=P[0]*[-1,-1,1];N=N[0]*[-1,-1,1]
 f=P[(kk==1)&(np.abs(P[:,0]-np.median(P[:,0]))<.02)];fn=f[f[:,1].argmax()];mid=np.median(P[:,0]);P=(P-[mid,fn[1],fn[2]])*.92+[-.337,nose[1],nose[2]-.02]
 low=np.clip(1.06-P[:,2],0,None);P[:,1]+=low*.75*np.clip((nose[1]-.06-P[:,1])/.07,0,1);P[:,2]=np.minimum(P[:,2],1.262+(P[:,2]-1.262)*.35) # the neck runs forward into the collar; the hair stays under the roof
 keep=k[ix[:,0]]!=17;a=v.copy();old=dict(man1=(78,82,92),man2=(88,38,36))[man];p=a['p']/9000.;m=(k==0)&(p[:,2]>.66)&(a['c'][:,:3].max(1)<150)
 if top:a['c'][m,:3]=np.clip(a['c'][m,:3]*np.array(top)/np.array(old),0,255)
 sk=np.median(c[kk==1],0)**(1/2.2)*255;h=k==18;a['c'][h,:3]=np.clip(a['c'][h,:3]*sk/np.median(a['c'][h,:3],0),0,255)
 b=np.zeros(len(P),DT);b['p']=np.round(P*9000);b['n']=np.round(N*126);b['c'][:,:3]=np.clip(c,0,1)**(1/2.2)*255;b['c'][:,3]=18
 V=np.concatenate([a,b]);I=np.concatenate([ix[keep],T+n]);u=np.unique(I);r=np.zeros(len(V),int);r[u]=np.arange(len(u));V=V[u];I=r[I];print(name,'driver',len(V),'corners',len(I),'triangles, nose',nose.round(3),'top %.3f neck %.3f'%(P[:,2].max(),P[:,2].min()));return V,I.astype('<u2')
D={'tripp':driver('s08','man1',(120,144,184)),'charlie':driver('charlie','man1',(44,54,88)),'sebastian':driver('sebastian','man2',None)}
tx=[];vb=[];ib=[];info=[];base=0
for P,N,c,t,k,dur in L:
 n=len(c);info.append([sum(len(x) for x in ib)*3,len(t)*3,base,n,dur]);s=np.abs(N).sum(2,keepdims=True);o=N/s;a,b=o[...,0],o[...,1];lo=o[...,2]<0;a,b=np.where(lo,(1-abs(b))*np.where(a<0,-1,1),a),np.where(lo,(1-abs(a))*np.where(b<0,-1,1),b)
 oc=(np.round(a*127).astype(int)&255)|((np.round(b*127).astype(int)&255)<<8);oc=np.where(oc>32767,oc-65536,oc)
 tx.append(np.concatenate([np.round(P*8192),oc[...,None]],2).astype('<i2').reshape(-1,4));vb.append(np.concatenate([np.round(np.sqrt(np.clip(c,0,1))*255),np.where(k==5,1,np.where(k==1,1,0))[:,None]],1).astype(np.uint8));ib.append((t).astype('<u2'));base+=n*FR
T=np.concatenate(tx);w=2048;h=-(-len(T)//w);T=np.concatenate([T,np.zeros((w*h-len(T),4),'<i2')])
e=lambda a:base64.b64encode(a.tobytes()).decode()
(Path(__file__).resolve().parents[1]/'crowd-data.js').write_text('// made by src/crowd.py: twelve onlookers of six moments each, and three drivers\nconst CROWDATA='+json.dumps(dict(w=w,h=h,fr=FR,looks=info,tex=e(T),col=e(np.concatenate(vb)),ix=e(np.concatenate(ib)),drivers={n:[len(v),e(v),i.size,e(i)] for n,(v,i) in D.items()}),separators=(',',':'))+';\n')
print(base,h,sum(len(x) for x in ib))

if len(sys.argv)>1: # a plain look at the results: front and side of everybody
 def shot(P,c,t,ax,w=300,h=420,s=None,lo=None):
  s=s or 205;lo=P.min(0) if lo is None else lo;X=(P[:,ax]*(1 if ax else -1));x=(X-X.mean())*s+w/2;y=h-8-(P[:,2]-lo[2])*s;z=P[:,1-ax]*(1 if ax==0 else 1);im=np.full((h,w,3),.45);zb=np.full((h,w),-1e9);n=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]);n/=np.linalg.norm(n,axis=1,keepdims=True).clip(1e-9)
  for q,nn in zip(t,n):
   a,b=x[q],y[q];x0,x1,y0,y1=int(max(a.min(),0)),int(min(a.max()+1,w-1)),int(max(b.min(),0)),int(min(b.max()+1,h-1))
   if x1<x0 or y1<y0:continue
   gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));D_=(b[1]-b[2])*(a[0]-a[2])+(a[2]-a[1])*(b[0]-b[2])
   if abs(D_)<1e-9:continue
   u=((b[1]-b[2])*(gx-a[2])+(a[2]-a[1])*(gy-b[2]))/D_;v=((b[2]-b[0])*(gx-a[2])+(a[0]-a[2])*(gy-b[2]))/D_;k_=1-u-v;m=(u>=0)&(v>=0)&(k_>=0);zz=u*z[q[0]]+v*z[q[1]]+k_*z[q[2]];m&=zz>zb[y0:y1+1,x0:x1+1]
   zb[y0:y1+1,x0:x1+1][m]=zz[m];im[y0:y1+1,x0:x1+1][m]=(c[q].mean(0)*(.55+.45*abs(nn@[.4,.6,.7])))
  return im
 R=[]
 for P,N,c,t,k,dur in L[-2:]:R+=[shot(P[0]*[-1,-1,1],np.sqrt(c.clip(0,1)),t,0),shot(P[0]*[-1,-1,1],np.sqrt(c.clip(0,1)),t,1)]
 for n,(v,i) in D.items():P=v['p']/9000.;R+=[shot(P,v['c'][:,:3]/255.,i,0,s=700,lo=P.min(0)+[0,0,.48]),shot(P,v['c'][:,:3]/255.,i,1,s=700,lo=P.min(0)+[0,0,.48])]
 Image.fromarray((np.concatenate(R,1).clip(0,1)*255).astype(np.uint8)).save(Path(sys.argv[1])/'cast.png')
