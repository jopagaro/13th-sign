"""Bakes the race demo's 911 and Ducati (parked, nobody aboard) into static meshes for the street scene.
Run from anywhere:  python3 src/export_vehicles.py
Reads ../game/media/parts.json and 3d.dat (never writes there), writes media/vehicles.bin and media/vehicles.json
in the same layout as media/cars.bin (see gen_cars.py): 18-byte vertices, uint32 indices, opaque then glass.
The maker's lettering on both machines is left out on purpose (no real marques in this scene)."""
import json,math
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent.parent;src=here.parent/'game'/'media'
P=json.loads((src/'parts.json').read_text());B=(src/'3d.dat').read_bytes()
VT=np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('uv','<u2',2),('c','u1',4)])
def m4(a):
    m=np.eye(4);m[:3,0]=a[0:3];m[:3,1]=a[3:6];m[:3,2]=a[6:9];m[:3,3]=a[9:12];return m
def axis(ax,ang):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);x,y,z=ax;c,s=math.cos(ang),math.sin(ang);C=1-c;m=np.eye(4)
    m[:3,:3]=[[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]];return m
def world(i,extra):
    m=m4(P[i]['m'])@extra.get(i,np.eye(4));p=P[i]['p'];return m if p<0 else world(p,extra)@m
def strut(a,b,r,col,kind):
    """a thin square bar from a to b (used for the side stand)"""
    a=np.array(a,float);b=np.array(b,float);d=b-a;d/=np.linalg.norm(d);u=np.cross(d,[0,1,0]);u/=np.linalg.norm(u);v=np.cross(d,u)
    vs=[];ix=[]
    for n in (u,v,-u,-v):
        t=np.cross(d,n);q=[a+n*r-t*r,a+n*r+t*r,b+n*r+t*r,b+n*r-t*r];k=len(vs)
        for p in q:vs.append((p,n))
        ix+=[k,k+1,k+2,k,k+2,k+3]
    out=np.zeros(len(vs),VT)
    for j,(p,n) in enumerate(vs):out[j]['p']=np.round(p*9000);out[j]['n']=np.round(n*127);out[j]['c']=(*col,kind)
    return out,np.array(ix,np.uint32)
def bake(parts,extra={},more=[]):
    V=[];I=[];G=[];n0=0
    for i in parts:
        o=P[i];M=world(i,extra);R=M[:3,:3]
        for nm,dst in (('s',I),('g',G)):
            if nm not in o:continue
            s,n,t=o[nm];v=np.frombuffer(B,VT,n,s).copy();ix=np.frombuffer(B,'<u2',t,s+18*n).astype(np.uint32)
            p=v['p']/9000@R.T+M[:3,3];nn=v['n'].astype(float)@R.T;nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6)
            assert np.abs(p).max()<3.6,(o['n'],np.abs(p).max())
            v['p']=np.round(p*9000);v['n']=np.round(nn*127);V.append(v);dst.append(ix+n0);n0+=n
    for v,ix in more:V.append(v);I.append(ix+n0);n0+=len(v)
    return np.concatenate(V),np.concatenate(I),(np.concatenate(G) if G else np.zeros(0,np.uint32))
# the 911: wheels, body, roof and glass, cabin, steering wheel, seats, plate (lettering parts 16 and 19 left out)
car=bake([3,5,7,9,10,11,12,14,15,17,18])
# the Ducati: front end turned a little to the left on its steering axis, and a side stand; rider and fairing lettering left out
rake=math.radians(24);steer={23:axis([0,-math.sin(rake),math.cos(rake)],math.radians(16))}
stand=[strut([-.13,-.10,.30],[-.31,-.04,.062],.011,(22,22,26),3),strut([-.34,-.075,.058],[-.28,-.005,.066],.016,(22,22,26),3)]
bike=bake([24,25,26,27],steer,stand)
# Aria parks behind Eli after midnight's invitation. Leave out the driver and raised lamps.
cars=here.parent/'cars'/'media'
P=json.loads((cars/'aria.json').read_text())['parts']
B=(cars/'aria.dat').read_bytes()
aria=bake(range(15))
blob=b'';info={}
for name,(v,i,g) in {'911':car,'ducati':bike,'aria':aria}.items():
    blob+=b'\0'*(-len(blob)%4);vo=len(blob);blob+=v.tobytes();blob+=b'\0'*(-len(blob)%4);io=len(blob);blob+=i.astype('<u4').tobytes()+g.astype('<u4').tobytes()
    info[name]={'v':[vo,len(v)],'i':[io,len(i),len(g)]}
    p=v['p']/9000;print(name,len(v),'verts',len(i)//3,'+',len(g)//3,'tris  bbox',p.min(0).round(3),p.max(0).round(3))
(here/'media'/'vehicles.bin').write_bytes(blob);(here/'media'/'vehicles.json').write_text(json.dumps(info,separators=(',',':')))
print('wrote',len(blob)//1024,'kB')
