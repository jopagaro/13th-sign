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
def data(root):
    """what goes into the page: the wing's own data, and the measured light, packed"""
    return {'light':json.loads((HERE/'light.json').read_text()),'pics':pictures(Path(root))},base64.b64encode(gzip.compress((HERE/'light.bin').read_bytes(),9,mtime=0)).decode()
if __name__=='__main__':
    root=Path(sys.argv[1]);t=text(lambda p:(root/p).read_text(),'plan.js')
    subprocess.run(['node',str(HERE/'bake.mjs')],input=t.encode(),check=True)
