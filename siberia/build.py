"""Packs the Siberia demo into one HTML file that opens straight from disk."""
import base64,json,re,sys
from pathlib import Path
r=Path(__file__).resolve().parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
# Eli on the men's body with his own walk, as in the opening (../opening/people/night.py): the crowd engine that knows him, his data, motion.js
sys.path.insert(0,str(r.parent/'opening/people'));sys.dont_write_bytecode=True;import night
own={'crowd.js':(r.parent/'opening/people/crowd/crowd.js').read_text(),'crowd.glsl.js':night.glsl((r/'crowd.glsl.js').read_text())}
# /*#name*/ in siberia.js (or in a file it pulls in) is replaced by that file
inc=lambda s:re.sub(r'/\*#([\w.]+)\*/',lambda m:inc(own.get(m.group(1)) or (r/m.group(1)).read_text()),s)
# the old Eli (media/hero.*) is no longer drawn; the club paints its mark from his picture and the engine still counts in his clips
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png'),'bike':{'index':json.loads((r/'media'/'bike.json').read_text()),'bin':b('bike.bin')}}
# the women (media/f.*: see crowd.js); without them the scene builds with men only
if (r/'media'/'f.bin').exists():data['women']={'info':json.loads((r/'media'/'f.json').read_text()),'bin':b('f.bin'),'anim':b('f.anim'),'atlas':'data:image/png;base64,'+b('f.png')}
# the men (media/m.*), the same way
if (r/'media'/'m.bin').exists():data['men']={'info':json.loads((r/'media'/'m.json').read_text()),'bin':b('m.bin'),'anim':b('m.anim'),'atlas':'data:image/jpeg;base64,'+b('m.jpg')}
data.update(night.data(gz=False))
def eli(code):
    """his mouth and eyelids in the character program, his pose from the actor (ELI), his look; the actor is told where the scene has put him once a frame"""
    code=night.vertex(code)
    for a,c in (('function setPose(c){','function setPose(c){if(c===player)return ELI.pose(CROWD.e.pose);'),
                ('const player=makeChar(START.x,START.y,START.h,LOOKS[0]);',"const player=Object.assign(makeChar(START.x,START.y,START.h,LOOKS[0]),womanLook({model:'e'}));\n"
                 "const ELI=EliActor(Motion.load(DATA.motion.info,b64(DATA.motion.bin).buffer),Motion.body(DATA.motion.body),DATA.eli.info,(x,y)=>floorZ(x,y));"),
                (' for(const c of chars)animate(c,dt);',' ELI.step(dt,p);for(const c of chars)animate(c,dt);')):
        assert code.count(a)==1,a;code=code.replace(a,c)
    return code
# the shared sound layer, if it is there (the scene runs silent without it)
snd=r.parent/'audio'/'sound13.js'
# the mission, dialogue and phone layer with both parts of Friday (../systems)
libs=''.join('<script>'+(r.parent/'systems'/f).read_text().replace('</script','<\\/script')+'</script>\n' for f in ('sign13.js','friday.js','dialogue-friday.js','dialogue-friday-two.js'))+''.join('<script>'+l.replace('</script','<\\/script')+'</script>\n' for l in night.libs())
out=(r/'siberia.html').read_text().replace('/*libs*/',libs).replace('/*sound*/',snd.read_text() if snd.exists() else '').replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*code*/',eli(inc((r/'siberia.js').read_text())))
# the men come from two MIT libraries: their licence texts travel inside the page
lic=r/'media'/'LICENSES-men.txt'
if lic.exists():out+='\n<script type="text/plain" id="credits">\n'+lic.read_text()+'</script>\n'
out+='<script type="text/plain" id="cast-credits">\n'+night.CREDITS+'</script>\n'
assert '/Users/' not in out and '/home/' not in out   # no local paths in the page
out=out.replace('<head>','<head><script>'+(Path(__file__).resolve().parent.parent/'systems/held.js').read_text()+'</script>',1)   # ../systems/held.js first: a join's last picture shows at once
(r/'The-13th-Sign-Siberia.html').write_text(out);print('wrote',len(out)//1024,'kB')
