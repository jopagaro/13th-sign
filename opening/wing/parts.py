"""The teaching wing for the opening: puts wing.js together, with the engine's common parts out of the classroom's own file, and packs what it needs.
   python3 parts.py <root> bake   measures the daylight again (bake.mjs, about a minute) after a change to plan.js; its result is light.bin + light.json"""
import re,sys,json,base64,gzip,io,subprocess
from pathlib import Path
HERE=Path(__file__).resolve().parent
PIC={'sculls':'C-02','scull2':'C-03','weed':'D-25','hawks':'D-19','hunt':'C-09','plums':'D-23'}
def between(t,a,b):
    assert t.count(a)>=1,'wing: not in the source: '+a;i=t.index(a);j=t.index(b,i+len(a));return t[i:j]
def text(read,name='wing.js'):
    room=read('classroom/classroom.js');geo=read('courtyard/geo.js')
    helpers=between(room,'// ---------- geometry helpers ----------','// ---------- the room ----------')+between(geo,'const P3=','\n')+'\nconst {acos,round}=Math;\n'+between(geo,'// pointed arches.','// an arched window:')
    def inc(t):
        t=re.sub(r'/\*#([\w.]+)\*/',lambda m:helpers if m.group(1)=='helpers' else inc((HERE/m.group(1)).read_text()),t)
        return re.sub(r'/\*@classroom (.+?)\|\|(.+?)@\*/',lambda m:between(room,m.group(1),m.group(2)),t)
    t=inc((HERE/name).read_text())
    if name!='wing.js':return t
    a='const HT=3.9,SC=1.088,NL=8;';assert t.count(a)==1;t=t.replace(a,'const SC=1.088,NL=1;')
    a="'\\n#define NC '+NCH+'\\n'";assert t.count(a)==1;return t.replace(a,"'\\n#define NC '+NCH+'\\n#define NW '+NW+'\\n#define GMAX '+GMAX+'\\n'")
def pictures(root):
    from PIL import Image
    J=json.loads((root/'art/art.json').read_text())['pictures'];P={p['id']:p for p in J};src=(HERE/'plan.js').read_text();L=re.findall(r"\['(\w+)',(\d+),(\d+)\]",src[src.index('const PICS='):]);W=sum(int(w) for _,w,_ in L);H=max(int(h) for *_,h in L);o=Image.new('RGB',(W,H));x=0
    for n,w,h in L:
        p=P[PIC[n]];X,Y,w0,h0=p['rect'];o.paste(Image.open(root/'art'/p['sheet']).convert('RGB').crop((X,Y,X+w0,Y+h0)).resize((int(w),int(h)),Image.LANCZOS),(x,0));x+=int(w)
    b=io.BytesIO();o.save(b,'WEBP',quality=80);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
# ---- chapel (fix-school-2) ----
def stacked():
    """light.bin, and over it (once chapel-bake.mjs has measured it) the chapel's light-chapel.bin, as one volume: the wing's layers, one more like its top one, then the
    chapel's in the corner x 0, y 0 of the layers above. light.json's n becomes the whole; its 'chapel' says where the chapel's part is (k: its first layer)"""
    J=json.loads((HERE/'light.json').read_text());b=(HERE/'light.bin').read_bytes();cj=HERE/'light-chapel.json'
    if not cj.exists():return J,b
    C=json.loads(cj.read_text());c=(HERE/'light-chapel.bin').read_bytes();nx,ny,nz=J['n'];cx,cy,cz=C['n'];assert cx<=nx and cy<=ny
    L=nx*ny;M=L*nz;K=nz+1;M2=L*(K+cz);CM=cx*cy*cz;o=bytearray(M2*6)
    for h in (0,1):                                     # the light, then its direction
        s=b[h*M*3:(h+1)*M*3];d0=h*M2*3;o[d0:d0+M*3]=s;o[d0+M*3:d0+(M+L)*3]=s[(nz-1)*L*3:nz*L*3];cs=c[h*CM*3:(h+1)*CM*3]
        for k in range(cz):
            for j in range(cy):
                a=(k*cy+j)*cx*3;d=d0+((K+k)*L+j*nx)*3;o[d:d+cx*3]=cs[a:a+cx*3]
    J2={**J,'n':[nx,ny,K+cz],'chapel':{**C,'k':K}}
    # ---- the Long Room (fix-school-2): light-longroom.bin in the same layers, turned on its side (its y along the texture's x, its x along y, from row 57) ----
    lj=HERE/'light-longroom.json'
    if lj.exists():
        R=json.loads(lj.read_text());r=(HERE/'light-longroom.bin').read_bytes();rx,ry,rz=R['n'];JR=cy;assert ry<=nx and JR+rx<=ny and rz<=cz,'the Long Room does not fit'
        RM=rx*ry*rz
        for h in (0,1):
            d0=h*M2*3;rs=r[h*RM*3:(h+1)*RM*3]
            for k in range(rz):
                for j in range(ry):
                    for i in range(rx):
                        a=((k*ry+j)*rx+i)*3;d=d0+((K+k)*L+(JR+i)*nx+j)*3;o[d:d+3]=rs[a:a+3]
        J2['longroom']={**R,'k':K,'j':JR}
    # ---- clock room (fix-school-2): light-clock.bin in the same layers as the Long Room, beside it (texture x 29.., rows from the chapel's top, layers K..) ----
    kj=HERE/'light-clock.json'
    if kj.exists():
        Q=json.loads(kj.read_text());q=(HERE/'light-clock.bin').read_bytes();qx,qy,qz=Q['n'];TX=29;TY=cy;assert TX+qx<=nx and TY+qy<=ny and qz<=cz,'the clock room does not fit'
        if 'longroom' in J2:assert J2['longroom']['n'][1]<=TX,'the clock room would lie on the Long Room'
        QM=qx*qy*qz
        for h in (0,1):
            d0=h*M2*3;qs=q[h*QM*3:(h+1)*QM*3]
            for k in range(qz):
                for j in range(qy):
                    a=(k*qy+j)*qx*3;d=d0+((K+k)*L+(TY+j)*nx+TX)*3;o[d:d+qx*3]=qs[a:a+qx*3]
        J2['clock']={**Q,'k':K,'tx':TX,'ty':TY}
    # ---- athletic (fix-school-2): light-athletic.bin in layers of its own over all of that (above the chapel's top, K+cz), corner x 0, y 0 ----
    aj=HERE/'light-athletic.json'
    if aj.exists():
        T=json.loads(aj.read_text());t=(HERE/'light-athletic.bin').read_bytes();ax,ay,az=T['n'];assert ax<=nx and ay<=ny,'the Athletic Building does not fit'
        KA=K+cz;M3=L*(KA+az);AM=ax*ay*az;o3=bytearray(M3*6)
        for h in (0,1):
            d0=h*M3*3;o3[d0:d0+M2*3]=o[h*M2*3:(h+1)*M2*3];ts=t[h*AM*3:(h+1)*AM*3]
            for k in range(az):
                for j in range(ay):
                    a=(k*ay+j)*ax*3;d=d0+((KA+k)*L+j*nx)*3;o3[d:d+ax*3]=ts[a:a+ax*3]
        o=o3;J2['n']=[nx,ny,KA+az];J2['athletic']={**T,'k':KA}
    return J2,bytes(o)
def data(root):
    """what goes into the page: the wing's own data, and the measured light, packed"""
    J,b=stacked()
    return {'light':J,'pics':pictures(Path(root))},base64.b64encode(gzip.compress(b,9,mtime=0)).decode()
if __name__=='__main__':
    # bake: the wing (bake.mjs); bake chapel: only the chapel (chapel-bake.mjs, light-chapel.bin); bake all: both
    root=Path(sys.argv[1]);t=text(lambda p:(root/p).read_text(),'plan.js');what=sys.argv[3] if len(sys.argv)>3 else ''
    if what not in ('chapel','longroom','athletic','clock'):subprocess.run(['node',str(HERE/'bake.mjs')],input=t.encode(),check=True)
    if what in ('chapel','all'):subprocess.run(['node',str(HERE/'chapel-bake.mjs')],input=t.encode(),check=True)
    if what in ('longroom','all'):subprocess.run(['node',str(HERE/'longroom-bake.mjs')],input=t.encode(),check=True)   # the Long Room (fix-school-2)
    if what in ('athletic','all'):subprocess.run(['node',str(HERE/'athletic-bake.mjs')],input=t.encode(),check=True)   # athletic (fix-school-2): the Athletic Building
    if what in ('clock','all'):subprocess.run(['node',str(HERE/'clock-bake.mjs')],input=t.encode(),check=True)   # clock room (fix-school-2): the clock stage of the tower
