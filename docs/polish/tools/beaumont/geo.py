# Keep Up's line (KL) and Libra's Signal Hill line, ported from routes/libra/route.js and lines.js, for the audit map.
from math import *
def clamp(x,a=0,b=1): return a if x<a else b if x>b else x
def mix(a,b,t): return a+(b-a)*t
def sm(a,b,x):
    t=clamp((x-a)/(b-a));return t*t*(3-2*t)
KBENDS=[[70,190,22],[210,350,-34],[470,600,47],[640,800,-50],[820,1000,85],[1150,1340,-145],[1380,1500,20],[1520,1640,-20],
 [1780,1970,145],[2010,2130,-34],[2290,2395,34],[2400,2590,-140],[2640,2820,45],[2850,3020,-40],[3050,3280,80],
 [3700,4060,38],[4330,4640,-33],[4740,4860,-20],[6260,6480,75],[6500,6680,-45],[7000,7075,90],[7700,7775,-90],[8350,8500,25],[8560,8700,-25]]
KGRADES=[[-60,0],[60,0],[150,-2],[350,-1.5],[440,0],[500,-3],[640,-6.5],[1150,-6.5],[1245,-9],[1340,-7],[1640,-6],[1680,-1.5],[1760,-1.5],[1800,-7],[1875,-9],[1970,-7],[2110,-5],[2150,-1],[2260,-1],[2300,-6],[2400,-7],[2495,-9],[2590,-7],[3050,-6],[3250,-3],[3350,.5],[3600,-.5],[3660,-3.5],[4100,-3.5],[4150,-1.5],[4280,-1.5],[4320,-4],[4680,-4],[4740,-1.5],[4890,2.1],[5480,2.1],[5570,-2.1],[6160,-2.1],[6240,-7],[6640,-7],[6720,0],[9999,0]]
RS=-60
def roadLine(bends,grades,end):
    n=end-RS+4;HD=[0.0]*n;G=[0.0]*n;gi=0
    for i in range(n):
        s=i+RS;h=0
        for a,b,d in bends:
            if s>a:h+=d*sm(a,b,s)
        HD[i]=h*pi/180
        while gi<len(grades)-2 and s>grades[gi+1][0]:gi+=1
        G[i]=mix(grades[gi][1],grades[gi+1][1],clamp((s-grades[gi][0])/(grades[gi+1][0]-grades[gi][0])))*.01
    def g(i):
        return sum(G[clamp(i+k,0,n-1)] for k in range(-20,21))/41
    P=[[0,0,0]]
    for i in range(n-2):
        h=(HD[i]+HD[i+1])/2;p=P[i];P.append([p[0]+sin(h),p[1]+cos(h),p[2]+g(i)])
    o=P[-RS];T=[[p[0]-o[0],p[1]-o[1],p[2]-o[2]] for p in P];return T,HD
KT,KH=roadLine(KBENDS,KGRADES,9530)
def atK(s,x=0,z=0):
    i=int(clamp(floor(s)-RS,0,len(KT)-2));a=KT[i];b=KT[i+1];q=s-floor(s)
    return [mix(a[0],b[0],q)+x*(b[1]-a[1]),mix(a[1],b[1],q)-x*(b[0]-a[0]),mix(a[2],b[2],q)+z]
def headK(s):
    s=clamp(s-RS,0,len(KH)-2);i=int(s);return mix(KH[i],KH[i+1],s-i)
cityZ=atK(7000)[2]
# Signal Hill (lines.js hillXY)
def hill(FK=6200):
    o=atK(FK);T=atK(7570,130);h1=90;L1=110;L2=120
    u=[sin(h1*pi/180),cos(h1*pi/180)];v=[sin(pi/6),cos(pi/6)]
    def seg(h0,h1_,L):
        x=y=0
        for i in range(L):
            h=(h0+(h1_-h0)*sm(0,L,i+.5))*pi/180;x+=sin(h);y+=cos(h)
        return x,y
    b1=seg(0,h1,L1);b2=seg(h1,30,L2);R=[T[0]-o[0]-b1[0]-b2[0],T[1]-o[1]-b1[1]-b2[1]];det=u[0]*v[1]-u[1]*v[0]
    S1=(R[0]*v[1]-R[1]*v[0])/det;S2=(u[0]*R[1]-u[1]*R[0])/det;L=L1+S1+L2+S2
    def hd(t):
        return h1*sm(0,L1,t) if t<L1 else h1 if t<L1+S1 else h1+(30-h1)*sm(L1+S1,L1+S1+L2,t) if t<L1+S1+L2 else 30
    out=[];x,y=o[0],o[1];t=0
    while t<=L:
        out.append([x,y]);h=hd(t+.5)*pi/180;x+=sin(h);y+=cos(h);t+=1
    return out,L,S1,S2
if __name__=='__main__':
    for s in [4720,4796,4880,6170,6200,6480,6700,6880,7000,7570,7584,7700,8745]:
        p=atK(s);print(s,[round(v,1) for v in p],round(headK(s)*180/pi,1))
    H,L,S1,S2=hill();print('hill L',round(L),'S1',round(S1),'S2',round(S2),'start',H[0],'t330',[round(v) for v in H[330]],'t470',[round(v) for v in H[470]],'end',[round(v) for v in H[-1]])
    print('cityZ',cityZ)
