"""Packs Elysium (Sunday 8 PM, Bianca's birthday: the kerb, the curtain, the round white room, the cake, the stairs) into one HTML file that opens from disk.
   python3 -B elysium/build.py
The engine is the Beaumont page's (../beaumont); the people are the new cast's (../castkit/cast.py, place elysium: cast/f, cast/m, cast/e), Eli moves with
../opening/people/motion (actor.js), the story runs on ../systems/sign13.js with the words of ../writing/sunday (dialogue-sunday.js, made from SCRIPT.md)."""
import base64,gzip,json,re
from pathlib import Path
r=Path(__file__).resolve().parent;R=r.parent;pk=R/'props'/'pack';ar=R/'props'/'hall'/'media'/'art';md=r/'media';cast=r/'cast';ppl=R/'opening'/'people'
b64=lambda b:base64.b64encode(b).decode();MIME={'.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'}
img=lambda p:'data:'+MIME[p.suffix]+';base64,'+b64(p.read_bytes());gz=lambda b:b64(gzip.compress(b,9,mtime=0))
# /*#name*/ is replaced by that file: the crowd engine and its materials are the opening's (they know the new cast and Eli), the talking camera the clubs'
own={'crowd.js':(ppl/'crowd'/'crowd.js').read_text(),'crowd.glsl.js':(ppl/'crowd'/'crowd.glsl.js').read_text(),'frame.js':(R/'altair-one'/'frame.js').read_text()}
inc=lambda s:re.sub(r'/\*#([\w.]+)\*/',lambda m:inc(own.get(m.group(1)) or (r/m.group(1)).read_text()),s)
code=inc((r/'elysium.js').read_text())
# only the furniture and pictures this house really uses are sent
def trim(ix,raw,vb,names):
    blob=bytearray();keep={}
    for n,e in ix['props'].items():
        if n not in names:continue
        while len(blob)%4:blob.append(0)
        e=dict(e);v=raw[e['v'][0]:e['v'][0]+e['v'][1]*vb];i=raw[e['i'][0]:e['i'][0]+e['i'][1]*2];e['v']=[len(blob),e['v'][1]];blob+=v;e['i']=[len(blob),e['i'][1]];blob+=i;keep[n]=e
    ix['props']=keep;return bytes(blob)
names=set(re.findall(r"'([\w-]+)'",code));pics={'pic_'+n for n in names}
ix=json.loads((pk/'props13.json').read_text());P=trim(ix,(pk/'props13.bin').read_bytes(),ix.get('vertex_bytes',16),names)
L=range(ix['layers']);data={'props':{'index':ix,'atlas':[img(pk/f'props13_{l}.webp') for l in L],'aux':[img(pk/f'props13_{l}x.webp') for l in L],'nrm':[img(pk/f'props13_{l}n.webp') for l in L]}}
zip_={'props.bin':gz(P)}
# the women, the men and Eli in black tie; their meshes, clips and mouth shapes go gzipped and are unpacked before the scene starts
for key,k in (('women','f'),('men','m'),('eli','e')):
    data[key]={'info':json.loads((cast/f'{k}.json').read_text()),'atlas':img(cast/f'{k}.webp')}
    for e in ('bin','anim','morph'):zip_[f'{key}.{e}']=gz((cast/f'{k}.{e}').read_bytes())
# the cars at the kerb (street.js): Eli's 911 and Tripp's M6 from the courtyard; Aria's car (src/bake_car.py, from ../cars), red for her and silver for Marina's
yd=R/'courtyard'/'media';data['streetInfo']={};data['street']={}
for k,d in (('porsche',yd),('v10',yd),('aria',md)):data['streetInfo'][k]=json.loads((d/f'{k}.json').read_text());zip_[f'street.{k}']=gz((d/f'{k}.bin').read_bytes())
# Eli's moves (motion.js): the library and his skeleton
data['motion']={'info':json.loads((ppl/'motion'/'motion.json').read_text()),'body':json.loads((ppl/'motion'/'skeleton.json').read_text())};zip_['motion.bin']=gz((ppl/'motion'/'motion.bin').read_bytes())
boot="""(async()=>{const Z=window.ZIP,un=async s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
for(const k in Z){const p=k.split('.'),l=p.pop();p.reduce((o,q)=>o[q],window.DATA)[l]=await un(Z[k])}window.ZIP=null;const s=document.createElement('script');s.textContent=document.getElementById('game').textContent;document.body.append(s)})();"""
dump=lambda o:json.dumps(o,separators=(',',':')).replace('</','<\\/');esc=lambda t:t.replace('</script','<\\/script')
# the mission, dialogue and phone layer: Friday, Saturday and Sunday (each follows on from the one before) and their words; Eli's motion; the sound layer if it is there
libs=[R/'systems'/f for f in ('sign13.js','friday.js','dialogue-friday.js','dialogue-friday-two.js','saturday.js')]+[R/'writing'/'saturday'/'dialogue-saturday.js',R/'writing'/'sunday'/'dialogue-sunday.js',R/'systems'/'sunday.js',ppl/'motion'/'motion.js',ppl/'actor.js']
snd=R/'audio'/'sound13.js'
if snd.exists():libs.append(snd)
lib=''.join('<script>'+esc(p.read_text())+'</script>\n' for p in libs)
out=(r/'elysium.html').read_text().replace('/*libs*/',lib).replace('/*data*/','window.DATA='+dump(data)+';window.ZIP='+dump(zip_)+';').replace('/*code*/',esc(code)).replace('/*boot*/',boot)
out=out.replace('/*licences*/',esc((R/'beaumont'/'media'/'LICENSES-men.txt').read_text()+'\n'+(ppl/'LICENSES-night.txt').read_text()))
assert '/Users/' not in out and '/home/' not in out   # no local paths in the page
out=out.replace('<head>','<head><script>'+(R/'systems'/'held.js').read_text()+'</script>',1)   # ../systems/held.js first: a join's last picture shows at once
(r/'The-13th-Sign-Elysium.html').write_text(out);print('wrote',len(out)//1024,'kB; furniture',len(ix['props']))
