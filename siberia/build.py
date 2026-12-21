"""Packs the Siberia demo into one HTML file that opens straight from disk."""
import array,base64,json,re,sys
from pathlib import Path
r=Path(__file__).resolve().parent;b=lambda f:base64.b64encode((r/'media'/f).read_bytes()).decode()
# Eli on the men's body with his own walk, as in the opening (../opening/people/night.py): the crowd engine that knows him, his data, motion.js
sys.path.insert(0,str(r.parent/'opening/people'));sys.dont_write_bytecode=True;import night
own={'crowd.js':(r.parent/'opening/people/crowd/crowd.js').read_text(),'crowd.glsl.js':night.glsl((r/'crowd.glsl.js').read_text()),'frame.js':(r.parent/'altair-one/frame.js').read_text()}
# glasses are drawn by the scene itself, blended, after everybody (glassPass in siberia.js)
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:90]);return t.replace(a,b)
own['crowd.js']=one(own['crowd.js'],'if((k.glass||/glass/.test(k.clip))&&I.glass&&I.glass[1])rs.push(I.glass);','')
# Theo comes from the school's young men (../opening/people/cast). Their hair, eyes and small things (crest, glasses) have materials of their own; they are kind 2.2 here, so that
# the club's own men (kind 2) stay exactly as they are
def school(t):
    E=(r.parent/'opening/people/crowd/crowd.glsl.js').read_text();cut=lambda a,b:E[E.index(a):E.index(b,E.index(a))]
    t=one(t,'uniform float fem,blink;','uniform float fem,blink;uniform vec2 gaze;')
    t=one(t,'  else if(k==3&&fem<2.5){float x=g*4.-2.,',cut('  else if(k==2&&fem<2.5)','  else if(k==14)').replace('k==2&&','k==2&&fem>2.1&&')+cut('  else if(k==3&&fem<2.5)','  else if(k==12)').replace('k==3&&','k==3&&fem>2.1&&')+'  else if(k==3&&fem<2.5){float x=g*4.-2.,')
    return one(t,'else if(k==13&&fem>2.5)','else if(k==13&&fem>2.1)')
own['crowd.glsl.js']=school(own['crowd.glsl.js'])
def only(name,clips):
    """one person out of the school cast: his parts, the vertices they use, a few clips; the picture is the cast's own"""
    c=r.parent/'opening/people/cast';I=json.loads((c/'s.json').read_text());B=(c/'s.bin').read_bytes();A=(c/'s.anim').read_bytes();L=I['looks'][name];n=I['verts'];ix=array.array('I',B[n*32:]);new,keep,out={},[],array.array('I')
    def part(q):
        s=len(out)
        for i in ix[q[0]:q[0]+q[1]]:
            if i not in new:new[i]=len(keep);keep.append(i)
            out.append(new[i])
        return [s,q[1]]
    P={**I,'kind':2.2,'outfits':{L['outfit']:[part(q) for q in I['outfits'][L['outfit']]]},'faces':[{**f,'range':part(f['range']) if i==L['face'] else None} for i,f in enumerate(I['faces'])],
       'hairdos':{L['hairdo']:part(I['hairdos'][L['hairdo']])},'extras':{e:part(I['extras'][e]) for e in L.get('extras',[])},'looks':{name:L},'lods':{}}
    fs=I['bones']*48;P['clips'],P['dur'],a={},{},b''
    for k in clips:o,m=I['clips'][k];P['clips'][k]=[len(a)//fs,m];P['dur'][k]=I['dur'][k];a+=A[o*fs:(o+m)*fs]
    P['verts']=len(keep);P['totalIndices']=P['indices']=len(out);e=lambda x:base64.b64encode(x).decode()
    return {'info':P,'bin':e(b''.join(B[i*32:i*32+32] for i in keep)+out.tobytes()),'anim':e(a),'atlas':'data:image/webp;base64,'+e((c/'s.webp').read_bytes())}
# /*#name*/ in siberia.js (or in a file it pulls in) is replaced by that file
inc=lambda s:re.sub(r'/\*#([\w.]+)\*/',lambda m:inc(own.get(m.group(1)) or (r/m.group(1)).read_text()),s)
# the old Eli (media/hero.*) is no longer drawn; the club paints its mark from his picture and the engine still counts in his clips
data={'info':json.loads((r/'media'/'hero.json').read_text()),'bin':b('hero.bin'),'anim':b('hero.anim'),'atlas':'data:image/png;base64,'+b('hero.png'),'bike':{'index':json.loads((r/'media'/'bike.json').read_text()),'bin':b('bike.bin')}}
# the women (media/f.*: see crowd.js); without them the scene builds with men only
if (r/'media'/'f.bin').exists():data['women']={'info':json.loads((r/'media'/'f.json').read_text()),'bin':b('f.bin'),'anim':b('f.anim'),'atlas':'data:image/png;base64,'+b('f.png')}
# the men (media/m.*), the same way
if (r/'media'/'m.bin').exists():data['men']={'info':json.loads((r/'media'/'m.json').read_text()),'bin':b('m.bin'),'anim':b('m.anim'),'atlas':'data:image/jpeg;base64,'+b('m.jpg')}
data['school']=only('theo',('idle','stand','talk','walk','run'))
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
