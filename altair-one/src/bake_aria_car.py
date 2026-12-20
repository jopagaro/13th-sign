"""Aria's red berlinetta from ../cars (the one that races in Aries), parked, nobody aboard: one static mesh in the layout of altair-street/media/vehicles.bin.
   python3 src/bake_aria_car.py [game root]      writes media/aria-car.bin and .json"""
import json,sys
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent.parent;src=(Path(sys.argv[1]) if len(sys.argv)>1 else here.parent)/'cars'/'media'
J=json.loads((src/'aria.json').read_text());P=J['parts'];B=(src/'aria.dat').read_bytes();skip={J['optional']['pods'],J['optional']['driver']}
VT=np.dtype([('p','<i2',3),('n','i1',3),('pad','u1'),('uv','<u2',2),('c','u1',4)])
def m4(a):
    m=np.eye(4)
    for i in range(4):m[:3,i]=a[3*i:3*i+3]
    return m
def world(i):
    m=m4(P[i]['m']);return m if P[i]['p']<0 else world(P[i]['p'])@m
V=[];I=[];G=[];n0=0
for i,o in enumerate(P):
    if i in skip:continue
    M=world(i);R=M[:3,:3]
    for nm,dst in (('s',I),('g',G)):
        if nm not in o:continue
        s,n,t=o[nm];v=np.frombuffer(B,VT,n,s).copy();ix=np.frombuffer(B,'<u2',t,s+18*n).astype('<u4')
        p=v['p']/9000@R.T+M[:3,3];q=v['n'].astype(float)@R.T;q/=np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-6);v['p']=np.round(p*9000);v['n']=np.round(q*127);V.append(v);dst.append(ix+n0);n0+=n
v=np.concatenate(V);a=v.tobytes();a+=b'\0'*(-len(a)%4);i=np.concatenate(I);g=np.concatenate(G)
(here/'media'/'aria-car.bin').write_bytes(a+i.tobytes()+g.tobytes());(here/'media'/'aria-car.json').write_text(json.dumps({'aria':{'v':[0,len(v)],'i':[len(a),len(i),len(g)]}}));print(len(v),'vertices',(len(i)+len(g))//3,'triangles',(v['p']/9000).min(0),(v['p']/9000).max(0))
