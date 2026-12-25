"""Packs the evening at the Beaumont house (Saturday, Libra: the hall, the salon, dinner, the landing) into one HTML file that opens straight from disk.
   python3 -B beaumont/build.py
The people are the new cast's (../castkit/cast.py, place beaumont: cast/f, cast/m, cast/e), Eli moves with ../opening/people/motion (actor.js), the story
runs on ../systems/sign13.js with the words of ../writing/saturday (dialogue-saturday.js, made from SCRIPT.md)."""
import base64,gzip,json,re
from pathlib import Path
r=Path(__file__).resolve().parent;R=r.parent;pk=R/'props'/'pack';ar=R/'props'/'hall'/'media'/'art';md=r/'media';cast=r/'cast';ppl=R/'opening'/'people'
b64=lambda b:base64.b64encode(b).decode();MIME={'.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'}
img=lambda p:'data:'+MIME[p.suffix]+';base64,'+b64(p.read_bytes());gz=lambda b:b64(gzip.compress(b,9,mtime=0))
# /*#name*/ is replaced by that file: the crowd engine and its materials are the opening's (they know the new cast and Eli), the talking camera the clubs'
own={'crowd.js':(ppl/'crowd'/'crowd.js').read_text(),'crowd.glsl.js':(ppl/'crowd'/'crowd.glsl.js').read_text(),'frame.js':(R/'altair-one'/'frame.js').read_text(),'npcstep.js':(R/'people'/'npcstep.js').read_text()+'\n'+(R/'people'/'acting.js').read_text()+'\n'+(R/'people'/'seat.js').read_text(),'steer.js':(R/'people'/'steer.js').read_text()}   # motion-player: Eli's steering   # motion-npc-clubs: the shared NPC step   # motion-acting: people/acting.js after npcstep.js   # motion-seat: people/seat.js (sitting down, getting up, seated idles) after acting.js
inc=lambda s:re.sub(r'/\*#([\w.]+)\*/',lambda m:inc(own.get(m.group(1)) or (r/m.group(1)).read_text()),s)
code=(r.parent/'racekit'/'carmat.js').read_text()+'\n'+inc((r/'beaumont.js').read_text())+'\n'+((R/'systems'/'minigames'/'away-beaumont.js').read_text() if (R/'systems'/'minigames'/'away-beaumont.js').exists() else '')   # activities-away: the Sterling '03 to Mr. Beaumont   # cars-shade: the one car material first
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
ax=json.loads((ar/'art13.json').read_text());A=trim(ax,(ar/'art13.bin').read_bytes(),ax.get('vertex_bytes',16),names|pics)
L=range(ix['layers']);data={'props':{'index':ix,'atlas':[img(pk/f'props13_{l}.webp') for l in L],'aux':[img(pk/f'props13_{l}x.webp') for l in L],'nrm':[img(pk/f'props13_{l}n.webp') for l in L],
 'more':[{'index':ax,'atlas':[img(ar/f'art13_{l}.webp') for l in range(ax['layers'])],'aux':[img(ar/f'art13_{l}x.webp') for l in range(ax['layers'])]}]}}
zip_={'props.bin':gz(P),'props.more.0.bin':gz(A)}
# the women, the men and Eli in black tie; their meshes, clips and mouth shapes go gzipped and are unpacked before the scene starts
for key,k in (('women','f'),('men','m'),('eli','e')):
    data[key]={'info':json.loads((cast/f'{k}.json').read_text()),'atlas':img(cast/f'{k}.webp')}
    for e in ('bin','anim','morph'):zip_[f'{key}.{e}']=gz((cast/f'{k}.{e}').read_bytes())
# outside the front doors (street.js): the cars at the kerb, the courtyard's meshes (Eli's 911, Tripp's M6, the tourer for Bianca's Maserati and the headmaster's Jaguar)
yd=R/'courtyard'/'media';data['streetInfo']={};data['street']={}
for k in ('porsche','v10','tourer'):data['streetInfo'][k]=json.loads((yd/f'{k}.json').read_text());zip_[f'street.{k}']=gz((yd/f'{k}.bin').read_bytes())
# Eli's moves (motion.js): the library and his skeleton
data['motion']={'info':json.loads((ppl/'motion'/'motion.json').read_text()),'body':json.loads((ppl/'motion'/'skeleton.json').read_text())};zip_['motion.bin']=gz((ppl/'motion'/'motion.bin').read_bytes())
boot="""(async()=>{const Z=window.ZIP,un=async s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
for(const k in Z){const p=k.split('.'),l=p.pop();p.reduce((o,q)=>o[q],window.DATA)[l]=await un(Z[k])}window.ZIP=null;const s=document.createElement('script');s.textContent=document.getElementById('game').textContent;document.body.append(s)})();"""
dump=lambda o:json.dumps(o,separators=(',',':')).replace('</','<\\/');esc=lambda t:t.replace('</script','<\\/script')
# the mission, dialogue and phone layer: Friday (Saturday follows on from it), Saturday and its words; Eli's motion; the sound layer if it is there
libs=[R/'systems'/f for f in ('sign13.js','friday.js','dialogue-friday.js','dialogue-friday-two.js','saturday.js','sunday.js','money13.js','races13.js','garage13.js','phone13.js','map13-paper.js','dialogue-play.js')]+[R/'writing'/'saturday'/'dialogue-saturday.js',ppl/'motion'/'motion.js',ppl/'actor.js']
snd=R/'audio'/'sound13.js'
if snd.exists():libs.append(snd)
lib=''.join('<script>'+esc(p.read_text())+'</script>\n' for p in libs)
out=(r/'beaumont.html').read_text().replace('/*libs*/',lib).replace('/*data*/','window.DATA='+dump(data)+';window.ZIP='+dump(zip_)+';').replace('/*code*/',esc(code)).replace('/*boot*/',boot)
out=out.replace('/*licences*/',esc((md/'LICENSES-men.txt').read_text()+'\n'+(ppl/'LICENSES-night.txt').read_text()))
assert '/Users/' not in out and '/home/' not in out   # no local paths in the page
out=out.replace('<head>','<head><script>'+(R/'systems'/'preload13.js').read_text()+'</script><script>'+(R/'systems'/'held.js').read_text()+'</script><script>'+(R/'systems'/'pause13.js').read_text()+'</script>',1)   # pause: ../systems/pause13.js, the pause menu, after them   # ../systems/preload13.js and held.js first: a page opened ahead parks; a join's last picture shows at once
(r/'The-13th-Sign-Beaumont.html').write_text(out);print('wrote',len(out)//1024,'kB; furniture',len(ix['props']),'pictures',len(ax['props']))
