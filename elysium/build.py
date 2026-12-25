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
own={'crowd.js':(ppl/'crowd'/'crowd.js').read_text(),'crowd.glsl.js':(ppl/'crowd'/'crowd.glsl.js').read_text(),'frame.js':(R/'altair-one'/'frame.js').read_text(),'npcstep.js':(R/'people'/'npcstep.js').read_text()+'\n'+(R/'people'/'acting.js').read_text()+'\n'+(R/'people'/'seat.js').read_text(),'steer.js':(R/'people'/'steer.js').read_text()}   # motion-player: the shared NPC step and Eli's steering (../people)   # motion-acting: people/acting.js after npcstep.js   # motion-seat: people/seat.js (sitting down, getting up, seated idles) after acting.js
own['carpath.js']=("// motion-cars: ../routes/shared/carpath.js (CARPATH), with the few helpers of the racekit's engine.js it uses, kept inside it (this page's own ease differs)\n"
  "const CARPATH=(()=>{const TAU=2*PI,atan=Math.atan,tan=Math.tan,ease=(x,t,k,d)=>mix(x,t,1-exp(-d*k)),mm=(a,b)=>{let t=[];for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)t.push(a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3]);return t},"
  "tr=([x,y,z])=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],rx=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1],ry=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1];\n"
  +(R/'routes'/'shared'/'carpath.js').read_text()+"\nreturn CARPATH})();\n")
inc=lambda s:re.sub(r'/\*#([\w.]+)\*/',lambda m:inc(own.get(m.group(1)) or (r/m.group(1)).read_text()),s)
code=(r.parent/'racekit'/'carmat.js').read_text()+'\n'+inc((r/'elysium.js').read_text())   # cars-shade: the one car material first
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
libs=[R/'systems'/f for f in ('sign13.js','friday.js','dialogue-friday.js','dialogue-friday-two.js','saturday.js','money13.js','races13.js','garage13.js','phone13.js','map13-paper.js','dialogue-play.js')]+[R/'writing'/'saturday'/'dialogue-saturday.js',R/'writing'/'sunday'/'dialogue-sunday.js',R/'systems'/'sunday.js',ppl/'motion'/'motion.js',ppl/'actor.js']
snd=R/'audio'/'sound13.js'
if snd.exists():libs.append(snd)
lib=''.join('<script>'+esc(p.read_text())+'</script>\n' for p in libs)
# fix-sunday: the school's look (../opening/look.js, fix-school's) with the clubs' preset, as altair/ and siberia/ have it (docs/polish/audit-art-onfoot.md
# finding 7), and ../altair/lookctx.js so the scene's own context gets the knob buffer and the last pass. It runs before any shader is compiled. #look=off shows the old picture
lib='<script>window.LOOK_SET=window.LOOK_SET||{shader:{HAZE:.12,HD:.07,HZF:.3,HAZEG:2.2,CHAR:.5},post:{paint:.45,glow:.45,thr:.75,sat:1.15,orton:.12}};</script><script>'+esc((R/'opening'/'look.js').read_text())+'</script><script>'+esc((R/'altair'/'lookctx.js').read_text())+'</script>\n'+lib
out=(r/'elysium.html').read_text().replace('/*libs*/',lib).replace('/*data*/','window.DATA='+dump(data)+';window.ZIP='+dump(zip_)+';').replace('/*code*/',esc(code)).replace('/*boot*/',boot)
out=out.replace('/*licences*/',esc((R/'beaumont'/'media'/'LICENSES-men.txt').read_text()+'\n'+(ppl/'LICENSES-night.txt').read_text()))
assert '/Users/' not in out and '/home/' not in out   # no local paths in the page
out=out.replace('<head>','<head><script>'+(R/'systems'/'preload13.js').read_text()+'</script><script>'+(R/'systems'/'held.js').read_text()+'</script><script>'+(R/'systems'/'pause13.js').read_text()+'</script>',1)   # pause: ../systems/pause13.js (the pause menu) after them   # ../systems/preload13.js and held.js first: a page opened ahead parks; a join's last picture shows at once
(r/'The-13th-Sign-Elysium.html').write_text(out);print('wrote',len(out)//1024,'kB; furniture',len(ix['props']))
