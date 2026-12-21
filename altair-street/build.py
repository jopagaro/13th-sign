"""Packs the Altair street demo into one HTML file that opens straight from disk."""
import base64,json,sys
from pathlib import Path
r=Path(__file__).resolve().parent;m=r/'media';b=lambda f:base64.b64encode((m/f).read_bytes()).decode()
# Eli on the men's body with his own walk, as in the opening (../opening/people/night.py): the crowd engine that knows him, his data, motion.js
sys.path.insert(0,str(r.parent/'opening/people'));sys.dont_write_bytecode=True;import night
own={'crowd.js':(r.parent/'opening/people/crowd/crowd.js').read_text(),'crowd.glsl.js':night.glsl((r/'crowd.glsl.js').read_text())}
# the 911 and the Ducati (src/export_vehicles.py) and the other parked cars (src/gen_cars.py) share one buffer
blob=b'';meshes={}
for f in ('vehicles','cars'):
    blob+=b'\0'*(-len(blob)%4);o=len(blob);blob+=(m/(f+'.bin')).read_bytes()
    for k,v in json.loads((m/(f+'.json')).read_text()).items():meshes[k]={'v':[v['v'][0]+o,v['v'][1]],'i':[v['i'][0]+o,v['i'][1],v['i'][2]]}
snd=r.parent/"audio"/"sound13.js"   # the shared sound layer; the street runs silent without it
# the old Eli (media/hero.*) is no longer drawn; the engine still counts in his clips and the car's two
data={'info':json.loads((m/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png'),
      'veh':{'meshes':meshes,'bin':base64.b64encode(blob).decode()}}
# Use the club atlas so Aria keeps her face, hair and dress outside.
club=r.parent/'altair'/'media'
women=json.loads((club/'f.json').read_text())
women['looks'].update(json.loads((m/'f.json').read_text())['looks'])
def female(name): return base64.b64encode((club/name).read_bytes()).decode()
data['women']={'info':women,'bin':female('f.bin'),'anim':female('f.anim'),'atlas':'data:image/png;base64,'+female('f.png')}
# the men (media/m.*), the same way
if (m/'m.bin').exists():data['men']={'info':json.loads((m/'m.json').read_text()),'bin':b('m.bin'),'anim':b('m.anim'),'atlas':'data:image/jpeg;base64,'+b('m.jpg')}
# getting out of the car: ../entercar's script, car mesh and the two clips, added to the hero's own (left out if that folder is missing)
ec=r.parent/'entercar';ecjs=''
if (ec/'entercar.js').exists():
    C=json.loads((ec/'media'/'entercar.json').read_text());I=data['info'];F=19*12*4;raw=(m/'hero.anim').read_bytes();n0=len(raw)//F
    for c in (C['in'],C['out']):I['clips'][c['clip']]=[n0+c['first'],c['frames']];I['dur'][c['clip']]=c['dur']
    data.update(anim=base64.b64encode(raw+(ec/'media'/'entercar.anim').read_bytes()).decode(),ecar=C,car=base64.b64encode((ec/'media'/'porsche.bin').read_bytes()).decode())
    ecjs=(ec/'entercar.js').read_text()
data.update(night.data(gz=False))
def eli(code):
    """his mouth and eyelids in the character program, his pose from the actor (ELI), his look; the actor is told where the scene has put him once a frame, and about the car"""
    code=night.vertex(code)
    for a,c in (('function setPose(c){','function setPose(c){if(c===player)return ELI.pose(CROWD.e.pose);'),
                ('const player=makeChar(START.x,START.y,START.h,LOOKS[0]);',"const player=Object.assign(makeChar(START.x,START.y,START.h,LOOKS[0]),womanLook({model:'e'}));\n"
                 "const ELI=EliActor(Motion.load(DATA.motion.info,b64(DATA.motion.bin).buffer),Motion.body(DATA.motion.body),DATA.eli.info,(x,y)=>floorZ(x,y));"),
                (' for(const c of chars)animate(c,dt);'," ELI.step(dt,p,{car:CAR,talking:p.clip==='talk'});for(const c of chars)animate(c,dt);")):
        assert code.count(a)==1,a;code=code.replace(a,c)
    return code
code=(r/'street.js').read_text()
# the mission, dialogue and phone layer with Friday's data (../systems)
libs=''.join('<script>'+(r.parent/'systems'/f).read_text().replace('</script','<\\/script')+'</script>\n' for f in ('sign13.js','friday.js','dialogue-friday.js','dialogue-friday-two.js'))+''.join('<script>'+l.replace('</script','<\\/script')+'</script>\n' for l in night.libs())
for f in ('crowd.js','crowd.glsl.js'):code=code.replace('/*#'+f+'*/',own[f])   # the loader and shader text of the crowd
out=(r/'street.html').read_text().replace('/*libs*/',libs).replace('/*data*/',json.dumps(data,separators=(',',':'))).replace("/*sound*/",snd.read_text() if snd.exists() else "").replace("/*entercar*/",ecjs).replace("/*code*/",eli(code))
# the men come from two MIT libraries: their licence texts travel inside the page
lic=m/'LICENSES-men.txt'
if lic.exists():out+='\n<script type="text/plain" id="credits">\n'+lic.read_text()+'</script>\n'
out+='<script type="text/plain" id="cast-credits">\n'+night.CREDITS+'</script>\n'
assert '/Users/' not in out and '/home/' not in out   # no local paths in the page
(r/'The-13th-Sign-Altair-Street.html').write_text(out);print('wrote',len(out)//1024,'kB')
