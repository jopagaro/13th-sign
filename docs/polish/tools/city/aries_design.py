from design import *
import sys
def build(L):
    segs=[('S',367),('T',90,70),('S',L['slip']),('T',90,72),('S',L['quay']),('T',-38,50),('S',L['jog1']),('T',38,50),('S',L['ave']),('T',60,60),('S',L['emb']),
          ('T',25,40),('S',L['j2']),('T',-25,40),('S',L['shore']),('T',-90,60),('S',L['pier'])]
    b,end=bends_of(segs)
    T,H=lay(kat(8900),khead(8900),b,-150,int(end)+700)
    return b,end,T,H
L=dict(slip=118,quay=700,jog1=82,ave=764,emb=1170,j2=8,shore=620,pier=330)
b,end,T,H=build(L)
def show(s): p=np.array(T[int(s)]); return f"{s}: KU({p[0]:.0f},{p[1]:.0f}) lap({TOLAP(p)[0]:.0f},{TOLAP(p)[1]:.0f}) h{math.degrees(H(s))%360:.0f}"
acc=0
for g in b: print(g, show(g[0]), '|', show(g[1]))
print(show(int(end)))
json.dump({'aries':[T[j] for j in range(0,int(end))]},open(sys.argv[1] if len(sys.argv)>1 else '/tmp/r.json','w'))
print('bends',[[round(a),round(c),round(math.radians(d),4)] for a,c,d in b],'end',end)
