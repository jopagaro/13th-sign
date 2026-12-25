"""Packs the Siberia demo into one HTML file that opens straight from disk."""
import base64,json,re,sys
from pathlib import Path
r=Path(__file__).resolve().parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
# Eli on the men's body with his own walk, as in the opening (../opening/people/night.py): the crowd engine that knows him, his data, motion.js
sys.path.insert(0,str(r.parent/'opening/people'));sys.dont_write_bytecode=True;import night
own={'crowd.js':(r.parent/'opening/people/crowd/crowd.js').read_text(),'crowd.glsl.js':night.glsl((r/'crowd.glsl.js').read_text()),'frame.js':(r.parent/'altair-one/frame.js').read_text(),'npcstep.js':(r.parent/'people'/'npcstep.js').read_text()+'\n'+(r.parent/'people'/'acting.js').read_text()+'\n'+(r.parent/'people'/'seat.js').read_text(),'steer.js':(r.parent/'people'/'steer.js').read_text()}   # motion-player: Eli's steering   # motion-npc-clubs: the shared NPC step   # motion-acting: people/acting.js after npcstep.js   # motion-seat: people/seat.js after acting.js
# glasses are drawn by the scene itself, blended, after everybody (glassPass in siberia.js)
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:90]);return t.replace(a,b)
own['crowd.js']=one(own['crowd.js'],'if((k.glass||/glass/.test(k.clip))&&I.glass&&I.glass[1])rs.push(I.glass);','')
# /*#name*/ in siberia.js (or in a file it pulls in) is replaced by that file
inc=lambda s:re.sub(r'/\*#([\w.]+)\*/',lambda m:inc(own.get(m.group(1)) or (r/m.group(1)).read_text()),s)
# the old Eli (media/hero.*) is no longer drawn; the club paints its mark from his picture and the engine still counts in his clips
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png'),'bike':{'index':json.loads((r/'media'/'bike.json').read_text()),'bin':b('bike.bin')}}
# everybody else, Theo among them: the women and the men of cast/ (../castkit/cast.py)
for k,n in (('f','women'),('m','men')):data[n]=night.people(r/'cast'/k)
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
# the school's look (../opening/look.js) with the clubs' preset (docs/polish/audit-art-onfoot.md finding 7): the painted flattening and warm grade, neon
# that blooms, a soft diffusion, a breath of smoky haze and the people on the soft light ramp. It must run before any shader is compiled. #look=off shows the old picture
LOOK='<script>window.LOOK_SET=window.LOOK_SET||{shader:{HAZE:.12,HD:.07,HZF:.3,HAZEG:2.2,CHAR:.5},post:{paint:.45,glow:.45,thr:.75,sat:1.15,orton:.12}};</script><script>'+(r.parent/'opening'/'look.js').read_text().replace('</script','<\\/script')+'</script><script>'+(r.parent/'altair'/'lookctx.js').read_text()+'</script>\n'
libs=''.join('<script>'+(r.parent/'systems'/f).read_text().replace('</script','<\\/script')+'</script>\n' for f in ('sign13.js','choices.js','choices-friday.js','friday.js','saturday.js','sunday.js','dialogue-friday.js','dialogue-friday-two.js','walktalk.js','favours.js','entry13.js','interact13.js','marks13.js','signs.js','reactions-friday.js','rep13.js','money13.js','races13.js','garage13.js','phone13.js','map13-paper.js','moves13.js','dialogue-play.js','play13.js','minigames/errands.js','minigames/away.js') if (r.parent/'systems'/f).exists())+''.join('<script>'+l.replace('</script','<\\/script')+'</script>\n' for l in night.libs())
libs=LOOK+libs
out=(r/'siberia.html').read_text().replace('/*libs*/',libs).replace('/*sound*/',snd.read_text() if snd.exists() else '').replace('/*data*/',json.dumps(data,separators=(',',':'))).replace('/*code*/',eli(inc((r/'siberia.js').read_text()))+((r/'reactions.js').read_text() if (r/'reactions.js').exists() else '')+'\n'+((r.parent/'systems/minigames/away-siberia.js').read_text() if (r.parent/'systems/minigames/away-siberia.js').exists() else ''))
out+='<script type="text/plain" id="cast-credits">\n'+night.CREDITS+'</script>\n'
assert '/Users/' not in out and '/home/' not in out   # no local paths in the page
out=out.replace('<head>','<head><script>'+(Path(__file__).resolve().parent.parent/'systems/preload13.js').read_text()+'</script><script>'+(Path(__file__).resolve().parent.parent/'systems/held.js').read_text()+'</script><script>'+(Path(__file__).resolve().parent.parent/'systems/pause13.js').read_text()+'</script>',1)   # pause: ../systems/pause13.js, the pause menu   # ../systems/preload13.js and held.js first: a page opened ahead parks; a join's last picture shows at once
(r/'The-13th-Sign-Siberia.html').write_text(out);print('wrote',len(out)//1024,'kB')
