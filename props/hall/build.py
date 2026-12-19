"""Packs the furnished North Hall into one HTML file that opens straight from disk: the engine (dorm.js, ../props13.js),
the hero (media/), the furniture pack (../pack) and the museum art (media/art, made by ../src/a1_hallart.py)."""
import base64,gzip,io,json,re
from PIL import Image
from pathlib import Path
r=Path(__file__).parent;pk=r.parent/'pack';ar=r/'media'/'art'
b64=lambda b:base64.b64encode(b).decode()
MIME={'.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'};img=lambda p:'data:'+MIME[p.suffix]+';base64,'+b64(p.read_bytes())
def lossless(p):      # the hero's atlas, pixel for pixel, in two thirds of the space
    o=io.BytesIO();Image.open(p).save(o,'WEBP',lossless=True,quality=90,method=6,exact=True);return 'data:image/webp;base64,'+b64(o.getvalue())
gz=lambda b:b64(gzip.compress(b,9,mtime=0))      # meshes and animation travel compressed; the page unpacks them before the code runs
code=(r/'dorm.js').read_text()+'\n'+(r.parent/'props13.js').read_text()
# only the furniture the hall really places is sent
ix=json.loads((pk/'props13.json').read_text());raw=(pk/'props13.bin').read_bytes();blob=bytearray();keep={}
for n,e in ix['props'].items():
    if not re.search(r"""['"]%s['"]"""%re.escape(n),code):continue
    while len(blob)%4:blob.append(0)
    e=dict(e);v=raw[e['v'][0]:e['v'][0]+e['v'][1]*16];i=raw[e['i'][0]:e['i'][0]+e['i'][1]*2];e['v']=[len(blob),e['v'][1]];blob+=v;e['i']=[len(blob),e['i'][1]];blob+=i;keep[n]=e
ix['props']=keep
ax=json.loads((ar/'art13.json').read_text())
data={'info':json.loads((r/'media'/'hero.json').read_text()),'atlas':lossless(r/'media'/'hero.png'),'damask':img(ar/'damask.webp'),
 'props':{'index':ix,'atlas':[img(pk/('props13_%d.webp'%l)) for l in range(ix['layers'])],'aux':[img(pk/('props13_%dx.webp'%l)) for l in range(ix['layers'])],'nrm':[img(pk/('props13_%dn.webp'%l)) for l in range(ix['layers'])],
  'more':[{'index':ax,'atlas':[img(ar/('art13_%d.webp'%l)) for l in range(ax['layers'])],'aux':[img(ar/('art13_%dx.webp'%l)) for l in range(ax['layers'])]}]}}
zip_={'bin':gz((r/'media'/'hero.bin').read_bytes()),'anim':gz((r/'media'/'hero.anim').read_bytes()),'pack':gz(bytes(blob)),'art':gz((ar/'art13.bin').read_bytes())}
boot="""(async()=>{const Z=window.ZIP,un=async s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
const D=window.DATA;D.bin=await un(Z.bin);D.anim=await un(Z.anim);D.props.bin=await un(Z.pack);D.props.more[0].bin=await un(Z.art);window.ZIP=null;
const s=document.createElement('script');s.textContent=document.getElementById('game').textContent;document.body.append(s)})();"""
dump=lambda o:json.dumps(o,separators=(',',':'))
out=(r/'dorm.html').read_text().replace('<script>window.DATA=/*data*/;</script><script>/*code*/</script>','<script>window.DATA='+dump(data)+';window.ZIP='+dump(zip_)+';</script><script type="text/plain" id="game">'+code.replace('</script','<\\/script')+'</script><script>'+boot+'</script>')
assert 'window.ZIP=' in out
(r/'The-13th-Sign-North-Hall.html').write_text(out);print('wrote',len(out)//1024,'kB; furniture used:',len(keep),'of',len(json.loads((pk/'props13.json').read_text())['props']))
