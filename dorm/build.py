"""Packs North Hall into one HTML file that opens straight from disk: the hall (dorm.js, night.js, ../props/props13.js), the hero (media/),
the furniture (../props/pack), the museum art (media/art, made by ../props/src/a1_hallart.py), the sneaking (../stealth), the mission, dialogue and
phone (../systems), the words (../writing), the sound (../audio) and, when the local character sources are there, a woman for Mrs. Caldwell."""
import base64,gzip,io,json,re
import numpy as np
from PIL import Image
from pathlib import Path
r=Path(__file__).parent;pk=r.parent/'props'/'pack';ar=r/'media'/'art'
b64=lambda b:base64.b64encode(b).decode()
MIME={'.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'};img=lambda p:'data:'+MIME[p.suffix]+';base64,'+b64(p.read_bytes())
def lossless(p):      # the hero's atlas, pixel for pixel, in two thirds of the space
    o=io.BytesIO();Image.open(p).save(o,'WEBP',lossless=True,quality=90,method=6,exact=True);return 'data:image/webp;base64,'+b64(o.getvalue())
gz=lambda b:b64(gzip.compress(b,9,mtime=0))      # meshes and animation travel compressed; the page unpacks them before the code runs
code=(r/'dorm.js').read_text()+'\n'+(r/'night.js').read_text()+'\n'+(r.parent/'props'/'props13.js').read_text()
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
# the women's model (local character sources, not part of this repo): only the clothes, face, hair and clips Mrs. Caldwell uses are taken. Without it she is drawn with the hero's body
def woman(w,outfit,face,hairdo,clips):
    I=json.loads((w/'f.json').read_text());raw=(w/'f.bin').read_bytes();V=np.frombuffer(raw,np.uint8,I['verts']*32).reshape(-1,32);T=np.frombuffer(raw,np.uint32,offset=I['verts']*32)
    parts=[('outfits',outfit,I['outfits'][outfit]),('faces',face,I['faces'][face]['range']),('hairdos',hairdo,I['hairdos'][hairdo]),('glass',0,I['glass'])];ix=np.concatenate([T[a:a+n] for _,_,(a,n) in parts]);use,new=np.unique(ix,return_inverse=True)
    at,ranges=0,{}
    for k,n,(_,c) in parts:ranges[k]=[at,c];at+=c
    F=I['bones']*12*4;A=(w/'f.anim').read_bytes();anim=b'';cl={}
    for c in clips:
        s,n=I['clips'][c];cl[c]=[len(anim)//F,n];anim+=A[s*F:(s+n)*F]
    J={**I,'verts':len(use),'indices':len(ix),'totalIndices':len(ix),'clips':cl,'dur':{c:I['dur'][c] for c in clips},'outfits':{outfit:ranges['outfits']},'hairdos':{hairdo:ranges['hairdos']},'glass':ranges['glass'],
       'faces':[{**f,'range':ranges['faces'] if i==face else None} for i,f in enumerate(I['faces'])],'looks':{n:l for n,l in I['looks'].items() if l['outfit']==outfit}}
    return J,V[use].tobytes()+new.astype(np.uint32).tobytes(),anim,lossless(w/'f.png')
src=r.resolve().parents[1]/'character-work'/'women'/'export'
if all((src/('f.'+x)).exists() for x in ('json','bin','anim','png')):
    J,fb,fa,fp=woman(src,'cami',3,'updo',['idle','stand','talk','walk','run']);data['women']={'info':J,'atlas':fp};zip_['wbin']=gz(fb);zip_['wanim']=gz(fa)
else:print('no women\'s model here: Mrs. Caldwell has the hero\'s body')
# the words this hall uses
wr=lambda n:json.loads((r.parent/'writing'/n).read_text());hall=wr('hall-friday-night.json')
words={'hall':[{k:t[k] for k in ('id','state','repeat')} for t in hall['talk'] if t['id'] in ('julian','sebastian','darius','theo','toby')],'faculty':{'caldwell':wr('faculty-caught.json')['caldwell']},
 'texts':[{'id':t['id'],'messages':t['messages']} for t in wr('texts-friday-night.json')['threads'] if t['id'] in ('julian-with-someone','vera-caught')]}
libs=[(r.parent/p).read_text() for p in ('systems/sign13.js','systems/friday.js','systems/saturday.js','systems/sunday.js','systems/dialogue-friday.js','stealth/stealth.js','audio/sound13.js')]
boot="""(async()=>{const Z=window.ZIP,un=async s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
const D=window.DATA;D.bin=await un(Z.bin);D.anim=await un(Z.anim);D.props.bin=await un(Z.pack);D.props.more[0].bin=await un(Z.art);if(Z.wbin){D.women.bin=await un(Z.wbin);D.women.anim=await un(Z.wanim)}window.ZIP=null;
const s=document.createElement('script');s.textContent=document.getElementById('game').textContent;document.body.append(s)})();"""
dump=lambda o:json.dumps(o,separators=(',',':'))
out=(r/'dorm.html').read_text().replace('<script>window.DATA=/*data*/;</script><script>/*code*/</script>',''.join('<script>'+l.replace('</script','<\\/script')+'</script>\n' for l in libs)+'<script>window.WRITING='+dump(words)+';window.DATA='+dump(data)+';window.ZIP='+dump(zip_)+';</script><script type="text/plain" id="game">'+code.replace('</script','<\\/script')+'</script><script>'+boot+'</script>')
assert 'window.ZIP=' in out
out=out.replace('<head>','<head><script>'+(r.parent/'systems'/'pause13.js').read_text().replace('</script','<\\/script')+'</script>',1)   # pause: ../systems/pause13.js (the pause menu) first; saturday.js and sunday.js above so its Missions list reaches every day
(r/'The-13th-Sign-North-Hall.html').write_text(out);assert '/Users/' not in out;print('wrote',len(out)//1024,'kB; furniture used:',len(keep),'of',len(json.loads((pk/'props13.json').read_text())['props']))
