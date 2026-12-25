"""Packs the Altair lounge demo into one HTML file that opens straight from disk."""
import base64,json,re,sys
from pathlib import Path
r=Path(__file__).resolve().parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
# Eli on the men's body with his own walk, as in the opening (../opening/people/night.py): the crowd engine that knows him, his data, motion.js
sys.path.insert(0,str(r.parent/'opening/people'));sys.dont_write_bytecode=True;import night
GLASS="if((k.glass||/glass/.test(k.clip))&&I.glass&&I.glass[1])rs.push(I.glass);"
crowd=(r.parent/'opening/people/crowd/crowd.js').read_text();assert crowd.count(GLASS)==1   # altair.js draws the glasses itself, after everybody
own={'crowd.js':crowd.replace(GLASS,''),'crowd.glsl.js':night.glsl((r/'crowd.glsl.js').read_text()),'npcstep.js':(r.parent/'people'/'npcstep.js').read_text()+'\n'+(r.parent/'people'/'acting.js').read_text(),'steer.js':(r.parent/'people'/'steer.js').read_text()}   # motion-player: Eli's steering   # motion-npc-clubs: the shared NPC step   # motion-acting: people/acting.js after npcstep.js
# the old Eli (media/hero.*) is no longer drawn; the club paints its crests from his picture and the engine still counts in his clips
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png')}
# everybody else: the women and the men of ../altair-one/cast (../castkit/cast.py)
for k,n in (('f','women'),('m','men')):data[n]=night.people(r.parent/'altair-one/cast'/k)
data.update(night.data(gz=False))
def eli(code):
    """his mouth and eyelids in the character program, his pose from the actor (ELI), his look; the actor is told where the scene has put him once a frame"""
    code=night.vertex(code)
    for a,c in (('function setPose(c){','function setPose(c){if(c===player)return ELI.pose(CROWD.e.pose);'),
                ('const chars=[player,...npcs];',"const chars=[player,...npcs];Object.assign(player,womanLook({model:'e'}),{M:CROWD.e});\n"
                 "const ELI=EliActor(Motion.load(DATA.motion.info,b64(DATA.motion.bin).buffer),Motion.body(DATA.motion.body),DATA.eli.info,(x,y)=>floorZ(x,y));"),
                (' for(const c of chars)animate(c,dt);'," ELI.step(dt,p,{talking:p.clip==='talk'});for(const c of chars)animate(c,dt);")):
        assert code.count(a)==1,a;code=code.replace(a,c)
    return code
# the sound layer (music, the crowd, the door) is packed in when it is there; without it the demo is silent
snd=r.parent/'audio'/'sound13.js';sound=snd.read_text() if snd.exists() else ''
assert '</script' not in sound
# the mission, dialogue and phone layer with Friday's data (../systems)
# the school's look (../opening/look.js) with the clubs' preset (docs/polish/audit-art-onfoot.md finding 7): the painted flattening and warm grade, neon
# that blooms, a soft diffusion, a breath of smoky haze and the people on the soft light ramp. It must run before any shader is compiled. #look=off shows the old picture
LOOK='<script>window.LOOK_SET=window.LOOK_SET||{shader:{HAZE:.12,HD:.07,HZF:.3,HAZEG:2.2,CHAR:.5},post:{paint:.45,glow:.45,thr:.75,sat:1.15,orton:.12}};</script><script>'+(r.parent/'opening'/'look.js').read_text().replace('</script','<\\/script')+'</script><script>'+(r/'lookctx.js').read_text()+'</script>\n'
libs=''.join('<script>'+(r.parent/'systems'/f).read_text().replace('</script','<\\/script')+'</script>\n' for f in ('sign13.js','friday.js','saturday.js','sunday.js','dialogue-friday.js','dialogue-friday-two.js'))+''.join('<script>'+l.replace('</script','<\\/script')+'</script>\n' for l in night.libs())   # pause: saturday.js and sunday.js too, the whole weekend's steps (the pause menu's Missions list)
libs=LOOK+libs
out=(r/'altair.html').read_text().replace('/*libs*/',libs).replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*sound*/',sound).replace('/*code*/',eli(re.sub(r'/\*#([\w.]+)\*/',lambda m:own.get(m.group(1)) or (r/m.group(1)).read_text(),(r/'altair.js').read_text())))
out=out.replace('<head>','<head><script>'+(r.parent/'systems'/'pause13.js').read_text().replace('</script','<\\/script')+'</script>',1)   # pause: ../systems/pause13.js, the pause menu, first in <head>
out+='<script type="text/plain" id="cast-credits">\n'+night.CREDITS+'</script>\n'
assert '/Users/' not in out and '/home/' not in out   # no local paths in the page
(r/'The-13th-Sign-Altair.html').write_text(out);print('wrote',len(out)//1024,'kB','with sound' if sound else 'no sound')
