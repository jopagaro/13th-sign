"""eli-look: every Eli the pages draw, as stored (no browser): front, and a close look at each wrist.  python3 -B docs/polish/tools/eli-look/assets.py <out.png> [label]
School sets (castkit/forge.py: opening/people/eli/*, elysium/cast/e, observatory/cast/e) in their rest pose; road sets (castkit/race.py: racekit/media/cast/*) in the pose they are stored in."""
import sys,json,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[4]
try:F=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',13)
except Exception:F=ImageFont.load_default()
SCHOOL=['opening/people/eli/e','opening/people/eli/n','opening/people/eli/x','opening/people/eli/o','elysium/cast/e','observatory/cast/e']
ROAD=['eli','eliday','elirider','t_eli','w_eli','w_elinight','v_eli','x_eli','elitux']
def school(b):
    I=json.load(open(R/(b+'.json')));raw=open(R/(b+'.bin'),'rb').read();n=I['verts'];DT=np.dtype([('p','<f4',3),('n','i1',4),('uv','<u2',2),('j','u1',4),('w','u1',4),('m','u1',4)])
    V=np.frombuffer(raw,DT,n);IX=np.frombuffer(raw,'<u4',offset=n*32);L=I['looks']['eli'];of=I['outfits'][L['outfit']];rs=list(of) if isinstance(of[0],list) else [of]
    rs.append(I['faces'][L['face']]['range']);rs.append(I['hairdos'][L['hairdo']])
    T=np.concatenate([IX[a:a+c] for a,c in rs if c]).reshape(-1,3);p=V['p'].astype(float);P=np.stack([-(p[:,0]-1.25),-p[:,1],p[:,2]-p[:,2].min()],-1)*1.088*L['tall']
    at=np.asarray(Image.open(R/(b+'.webp')).convert('RGB'),float)/255;uv=V['uv'].astype(float)/65535
    hl,hr=I['bone_names'].index('Hand.L'),I['bone_names'].index('Hand.R');top=V['j'][np.arange(n),V['w'].argmax(1)]
    return P,T,at,uv,V['n'][:,:3].astype(float)/127,P[top==hl].mean(0),P[top==hr].mean(0)
def road(nm):
    b=R/'racekit/media/cast'/nm;I=json.load(open(str(b)+'.json'));raw=open(str(b)+'.bin','rb').read();n=I['v']
    DT=np.dtype([('p','<i2',3),('a','u1',2),('n','i1',4),('u','<u2',2),('j','u1',4),('w','u1',4)]);V=np.frombuffer(raw,DT,n);IX=np.frombuffer(raw,'<u2',offset=n*24)
    T=np.concatenate([IX[a:a+c] for a,c in I['lods'][0] if c]).reshape(-1,3).astype(int);P=V['p'].astype(float)/9000;P[:,2]-=P[:,2].min()
    at=np.asarray(Image.open(str(b)+'.webp').convert('RGB'),float)/255;uv=V['u'].astype(float)/65535;B=I['bones'];top=V['j'][np.arange(n),V['w'].argmax(1)]
    return P,T,at,uv,V['n'][:,:3].astype(float)/127,P[top==B.index('handL')].mean(0),P[top==B.index('handR')].mean(0)
def draw(m,eye,centre,span,size):
    P,T,at,uv,N,_,_=m;w,h=size;img=Image.new('RGB',size,(236,234,228));dr=ImageDraw.Draw(img)
    f=np.asarray(eye,float)-centre;f/=np.linalg.norm(f);r=np.cross([0,0,1.],f);r/=np.linalg.norm(r);u=np.cross(f,r);Q=P-centre
    X=w/2-(Q@r)*h/span;Y=h/2-(Q@u)*h/span;dep=Q@f;H,W=at.shape[:2];col=at[np.clip((uv[:,1]*(H-1)).astype(int),0,H-1),np.clip((uv[:,0]*(W-1)).astype(int),0,W-1)]
    L=f*.6+u*.6;L/=np.linalg.norm(L);sh=np.clip(np.nan_to_num(N)@L,0,1)*.6+.45;col=np.clip(col*sh[:,None],0,1)*255
    o=np.argsort(dep[T].mean(1))
    for t in T[o]:dr.polygon([(X[t[0]],Y[t[0]]),(X[t[1]],Y[t[1]]),(X[t[2]],Y[t[2]])],fill=tuple(col[t].mean(0).astype(int)))
    return img
def row(lab,m):
    P=m[0];c=np.array([0,0,P[:,2].max()/2]);L,Rr=m[5],m[6]
    ims=[draw(m,c+[0,5,0],c,2.0,(180,260)),draw(m,L+[-.25,.35,.05],L,.24,(200,260)),draw(m,L+[.05,.45,.25],L,.24,(200,260)),draw(m,Rr+[.25,.35,.05],Rr,.24,(200,260))]
    o=Image.new('RGB',(150+sum(i.width for i in ims),260),(250,249,245));d=ImageDraw.Draw(o);yy=10
    for line in lab.split('\n'):d.text((8,yy),line,font=F,fill=(30,30,30));yy+=17
    x=150
    for i in ims:o.paste(i,(x,0));x+=i.width
    return o
if __name__=='__main__':
    out=sys.argv[1];rows=[row(b.replace('/people','').replace('/cast',''),school(b)) for b in SCHOOL]+[row('racekit '+n,road(n)) for n in ROAD if (R/'racekit/media/cast'/(n+'.json')).exists()]
    W=rows[0].width;H=sum(r.height for r in rows)+30;S=Image.new('RGB',(W,H),(255,255,255));ImageDraw.Draw(S).text((8,8),(sys.argv[2] if len(sys.argv)>2 else '')+'   columns: front | left wrist, outside | left wrist, from above | right wrist',font=F,fill=(0,0,0));y=30
    for r in rows:S.paste(r,(0,y));y+=r.height
    S.save(out);print(out,S.size)
