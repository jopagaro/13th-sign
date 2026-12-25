"""The new people: Eli on the men's body with motion.js, Vera in her school uniform with her new hair for the talk in the classroom, the friends, classmates and teachers.
Only used by `build.py --people <folder>`. The folder holds nothing but their data and the crowd engine, so a new export is copied over the old one and the page built again:
  eli/    e.json e.bin e.morph e.webp (by day), n.* (from the evening on), x.* (black tie)
  motion/ motion.js motion.json motion.bin skeleton.json handset.js
  vera/   f.json f.bin f.anim f.png
  crowd/  crowd.js crowd.glsl.js
  cast/   s.json s.bin s.anim s.webp (the young men), t.* (the teachers)
  hair/   patch_hair.py: what her hair needs in the engine and its shader"""
import json,gzip,base64,subprocess,sys,tempfile
from pathlib import Path
HERE=Path(__file__).resolve().parent
# people whose place is kept but who are not drawn (Darius was here until his A1 low fade came in)
AWAY=[]
class Pack:
    def __init__(s,d):
        s.d=Path(d);s.vera=(s.d/'vera/f.json').exists();s.js,s.gl=[(s.d/'crowd'/f).read_text() for f in ('crowd.js','crowd.glsl.js')]
        s.bones=max(204,3*json.loads((s.d/'vera/f.json').read_text())['bones']) if s.vera else 126
        s.new=s.vera and json.loads((s.d/'vera/f.json').read_text()).get('kind')==4          # the new cast (../../castkit)
        if s.vera and not s.new:          # her hair's own patch, run on a copy with a stand-in for the scene; the one line for a scene with direct sun is in scene()
            with tempfile.TemporaryDirectory() as t:
                t=Path(t);(t/'media').mkdir();(t/'crowd.js').write_text(s.js);(t/'crowd.glsl.js').write_text(s.gl);(t/'classroom.js').write_text('const charPr=program(`uniform vec4 B[204];`)')
                subprocess.run([sys.executable,'-B',str((s.d/'hair/patch_hair.py').resolve()),str(t),str((s.d/'vera').resolve())],check=True,stdout=subprocess.DEVNULL)
                s.js,s.gl=[(t/f).read_text() for f in ('crowd.js','crowd.glsl.js')]
    def crowd(s):
        j=s.js
        def rep(a,b):
            nonlocal j
            assert j.count(a)==1,('crowd.js',j.count(a),a[:80]);j=j.replace(a,b)
        # each set of people is made once and shared by the scenes that show it (people.js)
        for k,d in (('f','women'),('e','eli'),('s','school'),('t','teachers')):rep("if(DATA.%s)CROWD.%s=crowdSet('%s',DATA.%s);"%(d,k,k,d),"if(DATA.%s)CROWD.%s=ENV.peopleSet('%s',()=>crowdSet('%s',DATA.%s));"%(d,k,k,k,d))
        rep("for(const S of Object.values(CROWD)){","for(const S of Object.values(CROWD)){if(await ENV.peopleTex(S,tex))continue;")
        # a gesture over the clip somebody is in (talking from a chair): the same layers the halls use for the hero's body
        rep("sampleW(S,'run',c.ph,c.w[2]/s);if(c.build)","sampleW(S,'run',c.ph,c.w[2]/s);for(const l of c.lay||[]){const w=min(1,l.w),P=S.pose;if(w<=0)continue;for(let i=0;i<P.length;i++)P[i]*=1-w;sampleW(S,l.clip,l.loop?l.t/(S.info.dur[l.clip]||4):min(l.t/(S.info.dur[l.clip]||4),1-1.001/S.info.clips[l.clip][1]),w)}if(c.build)")
        rep("return (d.walk*(1-wr)+d.run*wr)*SC*","return (d.walk*(1-(wr||0))+d.run*(wr||0))*SC*")
        # somebody asleep on a chair: head and neck bent forward (k.nod, radians) and to the side (k.loll) about the foot of the neck
        rep("if(c.build)buildW(S,c.build)}\n// build:","if(c.build)buildW(S,c.build);if(c.nod)nodW(S,c.nod,c.loll||0)}\nfunction nodW(S,a,b){const P=S.pose,N=S.info.bone_names,B=S.info.bind,i=N.indexOf('Neck'),q=B[i],o=i*12,M=r=>P[o+r*4]*q[0]+P[o+r*4+1]*q[1]+P[o+r*4+2]*q[2]+P[o+r*4+3],c=[M(0),M(1),M(2)],ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);\n for(let n=i;n<N.length;n++){let j=n;while(j>i)j=S.info.parents[j];if(j!==i)continue;const e=n*12;for(let k=0;k<4;k++){let x=P[e+k]-(k===3?c[0]:0),y=P[e+4+k]-(k===3?c[1]:0),z=P[e+8+k]-(k===3?c[2]:0);[y,z]=[y*ca-z*sa,y*sa+z*ca];[x,z]=[x*cb-z*sb,x*sb+z*cb];P[e+k]=x+(k===3?c[0]:0);P[e+4+k]=y+(k===3?c[1]:0);P[e+8+k]=z+(k===3?c[2]:0)}}}\n// build:")
        # somebody asleep lying down (k.lie, after k.nod): the head turned on the pillow (lie.turn, about the neck), one arm brought up over the covers
        # (lie.arm: [forward, out, elbow], lie.side), the upper body raised onto the pillow (lie.lift, about the foot of the spine), the legs laid level (lie.legs: [left, right], back from the hip), the feet relaxed (lie.feet) and turned
        # out (lie.splay), the arms in to his sides (lie.tuck) and down on the mattress (lie.back, more on lie.side), then the whole body laid on its back about the hips, and rolled a little (lie.roll). k.z puts him on the mattress
        rep("if(c.nod)nodW(S,c.nod,c.loll||0)}","if(c.nod)nodW(S,c.nod,c.loll||0);if(c.lie)lieW(S,c.lie)}\nfunction rotW(S,b,ax,a,pv=b){const P=S.pose,N=S.info.bone_names,B=S.info.bind,par=S.info.parents,q=B[pv],o=pv*12,M=r=>P[o+r*4]*q[0]+P[o+r*4+1]*q[1]+P[o+r*4+2]*q[2]+P[o+r*4+3],c=[M(0),M(1),M(2)],ca=Math.cos(a),sa=Math.sin(a),u=ax==='x'?[1,2]:ax==='y'?[0,2]:[0,1];\n for(let n=Math.max(b,0);n<N.length;n++){if(b>=0){let j=n;while(j>b)j=par[j];if(j!==b)continue}const e=n*12;for(let k=0;k<4;k++){const v=[0,1,2].map(r=>P[e+r*4+k]-(k===3?c[r]:0)),x=v[u[0]],y=v[u[1]];v[u[0]]=x*ca-y*sa;v[u[1]]=x*sa+y*ca;for(let r=0;r<3;r++)P[e+r*4+k]=v[r]+(k===3?c[r]:0)}}}\nfunction lieW(S,L){const N=S.info.bone_names,I=n=>N.indexOf(n),s=L.side||'R',h=I('Hips');if(L.turn)rotW(S,I('Neck'),'z',L.turn);if(L.lift)rotW(S,I('Spine'),'x',L.lift);if(L.feet)for(const f of ['Foot.L','Foot.R'])rotW(S,I(f),'x',L.feet);if(L.legs){rotW(S,I('Thigh.L'),'x',L.legs[0]);rotW(S,I('Thigh.R'),'x',L.legs[1])}if(L.splay)for(const f of ['L','R'])rotW(S,I('Thigh.'+f),'z',f==='L'?-L.splay:L.splay);if(L.tuck){rotW(S,I('UpperArm.L'),'y',-L.tuck);rotW(S,I('UpperArm.R'),'y',L.tuck)}if(L.back)for(const f of ['L','R'])rotW(S,I('UpperArm.'+f),'x',L.back*(f===s?1.4:1));\n if(L.arm){const [f,w,el]=L.arm,U=I('UpperArm.'+s);rotW(S,U,'x',-f);rotW(S,U,'y',s==='R'?-w:w);rotW(S,I('Forearm.'+s),'x',-el)}\n rotW(S,-1,'x',-Math.PI/2,h);if(L.roll)rotW(S,-1,'y',L.roll,h)}")
        # the moves (systems/moves13.js: fights, pranks, sitting at a desk...) and a glance at Eli going by, over everything else
        rep("if(c.lie)lieW(S,c.lie)}\nfunction rotW","if(c.lie)lieW(S,c.lie);if(typeof MOVES13==='object')MOVES13.crowd(c,S)}\nfunction rotW")
        return "const {CROWD,isW,loadCrowd,womanLook,durOf,strideW,setPoseW,drawWoman,gazeAt}=(()=>{"+j+"\nreturn {CROWD,isW,loadCrowd,womanLook,durOf,strideW,setPoseW,drawWoman,gazeAt}})();\nconst castLook=n=>({...(CROWD.s.info.looks[n]||CROWD.t.info.looks[n]),as:n,gone:"+json.dumps(AWAY)+".includes(n)?1:0});\n"
    def glsl(s):
        g=s.gl;a='gloss=.07*m+wet*.42;'
        if a in g:g=g.replace(a,'gloss=min(.07,g*.7)*m+wet*.42;')          # dull painted cloth
        return g+'\n'
    def data(s):
        z=lambda f:base64.b64encode(gzip.compress((s.d/f).read_bytes(),9,mtime=0)).decode();u=lambda f,t:'data:image/%s;base64,'%t+base64.b64encode((s.d/f).read_bytes()).decode();j=lambda f:json.loads((s.d/f).read_text())
        o={'eli':{'info':j('eli/e.json'),'bin':z('eli/e.bin'),'morph':z('eli/e.morph'),'atlas':u('eli/e.webp','webp')},'motion':{'info':j('motion/motion.json'),'bin':z('motion/motion.bin'),'body':j('motion/skeleton.json')}}
        if s.vera:e='webp' if s.new else 'png';o['vera']={'info':j('vera/f.json'),'bin':z('vera/f.bin'),'anim':z('vera/f.anim'),'atlas':u('vera/f.'+e,e)}
        o['cast']={k:{'info':j('cast/%s.json'%k),'bin':z('cast/%s.bin'%k),'anim':z('cast/%s.anim'%k),'atlas':u('cast/%s.webp'%k,'webp')} for k in ('s','t')}
        if s.new:o['eli']['night']={'info':j('eli/n.json'),'bin':z('eli/n.bin'),'morph':z('eli/n.morph'),'atlas':u('eli/n.webp','webp')}
        if s.new and (s.d/'eli/x.json').exists():o['eli']['tux']={'info':j('eli/x.json'),'bin':z('eli/x.bin'),'morph':z('eli/x.morph'),'atlas':u('eli/x.webp','webp')}          # black tie, Saturday night
        if s.new and (s.d/'eli/o.json').exists():o['eli']['open']={'info':j('eli/o.json'),'bin':z('eli/o.bin'),'morph':z('eli/o.morph'),'atlas':u('eli/o.webp','webp')}          # the same, the bow tie off and the collar open (open.py): Saturday after midnight
        if s.new:o['vera']['morph']=z('vera/f.morph');o['eli']['anim']=z('eli/e.anim');[o['cast'][k].update(morph=z('cast/%s.morph'%k)) for k in ('s','t')]
        return o
    def libs(s):return [(s.d/'motion/motion.js').read_text(),(s.d/'motion/handset.js').read_text(),(HERE.parents[1]/'systems/moves13.js').read_text(),(HERE/'people.js').read_text()]
    # ---- every scene: the character program learns the new materials, the body and its mouth; Eli is posed and placed by people.js
    def scene(s,q,bones=126):
        t=q.t;old='vec4 B[57]' in t;name=q.name
        if 'const W_DECL=' in t:q.cut("const W_DECL=","const charPr=program(",s.glsl())
        else:q.sub('const charVS=`' if name=='yard' else 'const charPr=program(',s.glsl()+('const charVS=`' if name=='yard' else 'const charPr=program('))
        a=q.t.index('const charVS=`' if name=='yard' else 'const charPr=program(');b=q.t.index('const charDepth=' if name=='yard' else 'const glowPr=',a);p=q.t[a:b]
        def rep(x,y):
            nonlocal p
            assert p.count(x)==1,(name,p.count(x),x[:80]);p=p.replace(x,y)
        rep('uniform mat4 vp,model;','${W_VDECL}uniform mat4 vp,model;');rep('void main(){vec4 r0','void main(){${W_VPOS}vec4 r0');rep('vec4 P=vec4(a,1.)','vec4 P=vec4(ap,1.)')
        if old:
            rep('uniform vec4 B[57];','uniform vec4 B[%d];out vec4 vk;'%bones);rep('k=int(mt.x+.5);','k=int(mt.x+.5);vk=mt/255.;')
            rep('uniform sampler2D atlas;','uniform sampler2D atlas;${W_DECL}')
            i=p.index('vec3 sp;vec3 d=lights(');p=p[:i]+'${W_MAT}'+p[i:];i=p.index(';',p.index('vec3 d=lights('))+1;p=p[:i]+'${W_SPEC}'+p[i:]
        q.t=q.t[:a]+p+q.t[b:]
        # the crowd engine
        if '// Needs DATA.women={info' in q.t:
            q.cut("// Needs DATA.women={info","// w: weights of idle",s.crowd())
            q.sub("if(W_M){const w=new Image;w.src=W_M.src;await w.decode();W_M.tex=tex(w)}","await loadCrowd(tex);")
        else:
            q.sub("function makeChar(",s.crowd()+"function makeChar(");q.sub("atlasTex=ENV.heroAtlas(()=>tex(im));","atlasTex=ENV.heroAtlas(()=>tex(im));await loadCrowd(tex);")
            q.sub("function setPose(c){","function setPose(c){if(isW(c)&&c!==player){setPoseW(c);return}")
            if name in ('classroom','wing','yard'):q.sub("max(v,.35)/mix(DW,DR,wr);c.idle+=dt/info.dur[c.clip]","max(v,.35)/(isW(c)?strideW(wr,c):mix(DW,DR,wr));c.idle+=dt/durOf(c)")
        if name=='hall':q.sub("isW(c)?strideW(wr):","isW(c)?strideW(wr,c):")
        if name=='classroom' and s.vera:          # patch_hair.py, 3b
            SA="if(su>.002)su*=shade(w);vec3 am=amb(w,N);";q.sub(SA,SA+"if(fem>.5&&fem<1.5&&k==2&&vk.w*255.>6.5){am*=1.25;base*=mix(vec3(1.),vec3(.27,.30,.36),su);sp+=spt*sunC*su*.20*pow(max(dot(N,normalize(sunD+V)),0.),sh);}"
            # the men's hair is made of cards too: in the sun each one took its own light and the back of a head looked patched. They share the light more, and stay brown
            +"if(fem>1.5&&k==2){N=normalize(N+.9*sunD*su);base*=mix(vec3(1.),vec3(.42,.43,.46),su);}")
        q.sub("function setPose(c){","function setPose(c){if(c===player)return ENV.eliPose(CROWD.e.pose);")
        # where he is drawn: where motion.js has put him
        q.sub("const a=PI-k.h,","const q=k===player?ENV.eliAt():k,a=PI-q.h,");q.sub("cr=cos(k.roll),sr=sin(k.roll),cp=cos(k.pit),sp=sin(k.pit)","cr=cos(q.roll),sr=sin(q.roll),cp=cos(q.pit),sp=sin(q.pit)")
        q.sub("cr*cp].map(v=>v*SC)","cr*cp].map(v=>v*SC*(isW(k)&&k.tall||1))");q.sub("k.x+R[0]*ox+R[6]*oz,k.y+R[1]*ox+R[7]*oz,k.z+R[2]*ox+R[8]*oz","q.x+R[0]*ox+R[6]*oz,q.y+R[1]*ox+R[7]*oz,q.z+R[2]*ox+R[8]*oz")
        lod="hypot(k.x-c.eye[0],k.y-c.eye[1])"
        if name=='wing':          # the light off the stone is amber: on cloth it turned a navy sweater black, so people get it with half the colour taken out
            q.sub("vec3 am=amb(w,N);\n vec3 col=base*(","vec3 am=amb(w,N);{vec3 e=am+d*.95;e=mix(e,vec3(dot(e,vec3(.34,.4,.26)))*vec3(1.03,1.,1.02),.7)*1.12;am=e-d*.95;}\n vec3 col=base*(")
        if name=='yard':
            q.sub("gl.uniform4fv(pr.u.B,pose);","isW(k)||gl.uniform4fv(pr.u.B,pose);")
            i=q.t.index("function drawChars(pr,near){");j=q.t.index("}}",i);f=q.t[i:j];x="gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)";assert f.count(x)==1 or 'ENV.drawHero' in f,f[-300:]
            f=f.replace(x,"if(k===player)ENV.drawEli(gl,k,()=>drawWoman(k,pr.u,pr===charDepth||near===2?1:0),pr===charDepth?null:pr.u);else{const r=near&&near.length?hypot(k.x-near[0],k.y-near[1]):0;if(pr.u.sock)gl.uniform1f(pr.u.sock,k.sock||0);drawWoman(k,pr.u,pr===charDepth?1:r<4?0:r<10?1:2);if(pr.u.sock)gl.uniform1f(pr.u.sock,0);}gl.bindVertexArray(heroVao);gl.bindTexture(gl.TEXTURE_2D,atlasTex)");y='for(const k of chars){';assert f.count(y)==1;f=f.replace(y,y+'if(k.gone)continue;');q.t=q.t[:i]+f+q.t[j:]
            # one shoe off (k.sock), and the shoe by itself (k.shoeOnly): the foot of the same body, everything else drawn together inside it
            q.sub("uniform float fem,blink;","uniform float fem,blink,sock;");q.sub("else if(k==9){base=shoe*f;gloss=.30;sh=26.;}","else if(k==9){base=(sock>.5&&rest.x>1.25?vec3(.035,.04,.065):shoe)*f;gloss=.30;sh=26.;}");q.sub("float pt=vk.w*255.;gloss=vk.z*.22;","if(k==9&&sock>.5&&rest.x>1.25)base=vec3(.035,.04,.065);float pt=vk.w*255.;gloss=vk.z*.22;")
            q.sub("if(isW(c)&&c!==player){setPoseW(c);return}","if(isW(c)&&c!==player){setPoseW(c);if(c.shoeOnly){const S=CROWD[c.model],P=S.pose,N=S.info.bone_names;P.fill(0);N.forEach((n,b)=>{const o=b*12;if(n==='foot_l'||n==='ball_l'||n==='Foot.L'||n==='Toe.L')P[o]=P[o+5]=P[o+10]=1;else{P[o+3]=c.shoeOnly[0];P[o+7]=c.shoeOnly[1];P[o+11]=c.shoeOnly[2]}})}return}")
            q.sub("DM=sunCam(player.x,player.y,2.6,60,120)","DM=sunCam(player.x,player.y,ENV.schoolDay&&chars.length>1?7:2.6,60,120)")          # the shadows of those near him too
        else:
            if "isW(k)||gl.uniform4fv" not in q.t:q.sub("gl.uniform4fv(charPr.u.B,pose);","isW(k)||gl.uniform4fv(charPr.u.B,pose);")
            back="gl.bindVertexArray(heroVao);gl.bindTexture(gl.TEXTURE_2D,atlasTex)"
            if name=='hall':q.sub("?.12:.45):.72))continue;setPose(k);","?.12:.45):.72)||k.gone)continue;setPose(k);");q.sub("a.set([k.x,k.y,0],i*3)","k.gone||a.set([k.x,k.y,0],i*3)");q.sub("CHv.set([k.x-sin(k.h)*b","k.gone||CHv.set([k.x-sin(k.h)*b")
            if name=='hall':q.sub("if(isW(k)){const r=","if(k===player){ENV.drawEli(gl,k,()=>drawWoman(k,charPr.u,0),charPr.u);"+back+"}else if(isW(k)){const r=")
            if name=='room':q.sub("if(k===player)ENV.drawHero(gl,info.indices);","if(k===player){ENV.drawEli(gl,k,()=>drawWoman(k,charPr.u,0),charPr.u);"+back+"}else if(isW(k)){const r="+lod+";ENV.drawHero(gl,0,ENV.mate,()=>drawWoman(k,charPr.u,r<3.5?0:1));"+back+"}")
            if name in ('classroom','wing'):
                q.sub("const tri=()=>gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0);","const r=%s,tri=()=>isW(k)?(drawWoman(k,charPr.u,r<3.5?0:r<8?1:2),k===player&&ENV.phoneIn(gl,charPr.u)):gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0);"%lod)
                q.sub("tri();gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}}","tri();gl.disable(gl.BLEND);gl.depthFunc(gl.LESS)}if(isW(k)){"+back+"}}")
        if name=='hall':q.sub("p.vy+=((m?cos(want)*top:0)-p.vy)*k;","p.vy+=((m?cos(want)*top:0)-p.vy)*k;ENV.stairCap(p,(x,y)=>ground(x,y)[0],dt);")
        i=q.t.rindex('\nreturn {get cam(){');q.t=q.t[:i]+"\nObject.assign(player,womanLook({model:'e'}));"+q.t[i:]
        s.people(q)
        g={'hall':'(x,y)=>ground(x,y)[0]','yard':'()=>0'}.get(name,'(x,y)=>floorZ(x,y)');q.t=q.t.replace('\nreturn {get cam(){','\nreturn {gz:%s,%sget cam(){'%(g,'chars,makeChar,castLook,CROWD,' if name in ('yard','hall','room','wing') else ''))
        return q
    # ---- who is where (school-cast/README.md). s08 is Tripp, s14 Brooks, s06 Fitz, ashby Ashby: the Regents, not to be put among Eli's friends or under another name
    def people(s,q):
        n=q.name
        if n=='classroom':
            for a,b in (('[0,0,3,',"[0,0,'charlie',"),('[1,1,4,',"[1,1,'julian',"),('[0,2,9,',"[0,2,'darius',"),('[2,0,5,',"[2,0,'theo',"),('[3,1,1,',"[3,1,'s04',"),('[1,2,6,',"[1,2,'roommate',"),('[3,2,7,',"[3,2,'s05',"),('[0,3,8,',"[0,3,'s09',"),("[2,3,2,0,.11,.01]]","[2,3,'s11',0,.11,.01],[1,0,'sebastian',.16,.06,.02]]"),("1.6,10,'talk']","1.6,'s10','talk']"),("-1.5,11,'idle']]","-1.5,'s13','idle'],[1.35,9.25,PI+.25,'sinclair','talk']]")):q.sub(a,b)
            q.sub("t,LOOKS[l]),z:SEATZ","t,castLook(l)),z:SEATZ") if "t,LOOKS[l]),z:SEATZ" in q.t else q.sub("t,LOOKS[l])","t,castLook(l))");q.sub("makeChar(x,y,h,LOOKS[l])","makeChar(x,y,h,castLook(l))")
        if n=='wing':
            q.sub("makeChar(c.at[0],c.at[1],c.at[2],{...LOOKS[c.look],who:c.who})",
                  "makeChar(c.at[0],c.at[1],c.at[2],{...castLook(c.who),who:c.who})")
        if n=='room':
            q.sub("{...makeChar(OX+3.16,3.25,PI/2,LOOKS[1]),still:1,clip:'sit'}","{...makeChar(OX+3.16,3.25,PI/2,castLook('charlie')),still:1,clip:'sit'},{...makeChar(-50,-50,0,castLook('caldwell')),still:1,led:1,clip:'idle',gone:1}");q.sub("if(n.still){n.v=0;continue}","if(n.still){if(!n.led)n.v=0;continue}")      # Mrs. Caldwell: only at bedtime (return.js)
            q.sub("if((k===player?ENV.hero:ENV.mate)<=.002)continue;","if((k===player?ENV.hero:ENV.mate)<=.002||k.gone)continue;")
            # Saturday's end (2:15 AM, ../satend.js): Charlie is lying asleep under his duvet, so on those two steps the duvet is raised over a body
            # (body(X,y): its height above the mattress, X across the bed from the wall, y down it from the head end) and the things left on it are gone
            q.sub("function duvet(y0,y1,drop,uv,sd,amp=.02,roll=.05,skew=0,dent=null){","function duvet(y0,y1,drop,uv,sd,amp=.02,roll=.05,skew=0,dent=null,body=null){")
            q.sub("if(dent)Z=mix(Z,.512,exp(-(((X-dent[0])/dent[2])**2+((y-dent[1])/dent[3])**2)))}","if(dent)Z=mix(Z,.512,exp(-(((X-dent[0])/dent[2])**2+((y-dent[1])/dent[3])**2)));if(body)Z+=body(X,y)}")
            q.sub("bed([RW-.04,.16,0],-1,()=>{pillow([.5,.3,.585],-.3);duvet(.5,1.96,.34,ART.check,4.1,.042,.05,-.22);\n blob(",
                  "const ASLEEP=(()=>{try{const s=Sign13.mission.step();return !!s&&(s.id==='sat-home'||s.id==='sat-bed')}catch(e){return false}})();\n"
                  "const SLEEPER=(X,y)=>{const T=SLEEPER.T;let h=0;for(let i=1;i<T.length;i++)if(y<T[i][0]){const a=T[i-1],b=T[i];h=mix(a[1],b[1],sst(a[0],b[0],y));break}const c=SLEEPER.x,w=mix(.32,.26,sst(1.1,1.5,y));return h*exp(-(((X-c)/w)**2))};\n"
                  "SLEEPER.x=.5;SLEEPER.T=[[.4,0],[.6,.19],[.9,.2],[1.1,.18],[1.3,.19],[1.5,.16],[1.72,.14],[1.84,.24],[1.96,.23]];\n"
                  "bed([RW-.04,.16,0],-1,()=>{pillow([.5,.3,.585],-.3);duvet(.5,1.96,.34,ART.check,4.1,ASLEEP?.026:.042,.05,-.22,null,ASLEEP?SLEEPER:null);if(!ASLEEP){\n blob(")
            q.sub("blob([.3,.62,.6],[.2,.13,.05],8,ART.denim,.7,.15,-9,12,8)});","blob([.3,.62,.6],[.2,.13,.05],8,ART.denim,.7,.15,-9,12,8)}});")
        if n=='hall':
            q.cut("const CAST={","const STUDENTS=[","const CAST=Object.fromEntries(['caldwell','ashby','julian','sebastian','theo','darius','toby'].map(n=>[n,castLook(n)]));CAST.elliot=castLook('elliot');\n")
            q.sub("at:()=>({x:-HW-.05,y:11,z:.002,h:E_}),clip:'sit'}];","at:()=>({x:-HW-.05,y:11,z:.002,h:E_}),clip:'sit'},{id:'elliot',name:'Elliot',at:()=>{const d=doors.find(d=>d.n===205);return {x:d.s*(HW-.24),y:d.y,z:0,h:-d.s*E_}},clip:'stand'}];");q.sub('NC=8;','NC=9;')          # Elliot in the doorway of 205; s07 stands in for him

            for a,b in (("makeChar(-.95,22,0,LOOKS[1])","s10"),("makeChar(.9,14,PI,LOOKS[2])","s04"),("makeChar(3.35,21.83,PI+.12,LOOKS[5])","s11")):q.sub(a,a[:a.index('LOOKS')]+"castLook('%s'))"%b)
            # in the afternoon Darius and Theo are at the green door (afternoon.js), not in the common room; Theo's place in the cast is the foot of the back stair
            q.sub(",{...makeChar(0,0,0,CAST.theo),...props.seat(chairB,0,1),still:1,clip:'sit'},\n   {...makeChar(5.16,25.93,.9,CAST.darius),still:1,clip:'talk'}",",\n   {...makeChar(-50,-50,-PI/2,CAST.theo),z:FL,guard:1,gone:1,who:'theo',clip:'stand'}")
    # ---- Vera in the talk (from vera/export-uniform/patch_classroom.py, by hand: the same lines on this page's classroom)
    def talk(s,q):
        if not s.vera:return q
        q.sub("clip:'idle',...look_}}","clip:'idle',...womanLook(look_)}}")
        q.sub("const chars=[player,...npcs];","""// Vera, in the live talk only: she stands at the front right corner of his desk, her finger tips on it, then goes down the aisle and out by the door
const VSPOT=[-1.985,4.410],VWAY=[[-1.70,3.4],[-1.70,1.72],[-1.1,1.40],[2.45,1.36],[2.8,.95],[2.8,-1.6]],vera={...makeChar(VSPOT[0],VSPOT[1],-2.75,{...CROWD.f.info.looks.vera_uniform,as:'vera_uniform'}),still:1,clip:'stand',way:-1,gone:1};npcs.push(vera);
const veraDo=c=>{const v=vera;if(v.clip!==c)Object.assign(v,{clip0:v.clip,idle0:v.idle,clip:c,idle:0,mixT:0})};       // from one clip to the next in 0.6 s
function veraWalk(dt){const v=vera,q=VWAY[v.way];v.mixT=min(1,(v.mixT??1)+dt/.6);if(!q){v.v=0;return}if(v.y<4.25&&free===TALKCAM.vera)free=TALKCAM.boys;const dx=q[0]-v.x,dy=q[1]-v.y,d=hypot(dx,dy),t=angd(atan2(dx,dy),v.h);v.h+=clamp(t,-2.6*dt,2.6*dt);v.v+=(1.25*max(0,cos(t))**2-v.v)*ease(4,dt);v.x+=sin(v.h)*v.v*dt;v.y+=cos(v.h)*v.v*dt;if(d<.22&&++v.way===VWAY.length){v.gone=1;v.way=-1;v.x=v.y=-50}}
const chars=[player,...npcs];""")
        q.sub("NCH=SEATED.length+STANDING.length+1;","NCH=SEATED.length+STANDING.length+2;");q.sub("for(const n of npcs){if(n.still){n.v=0;continue}","veraWalk(dt);for(const n of npcs){if(n===vera)continue;if(n.still){n.v=0;continue}")
        q.sub("if(vis<.03)continue;setPose(k);","if(vis<.03||k.gone)continue;setPose(k);")
        q.sub("// Where the conversation is seen from. Vera has no model yet, so her half is seen through her eyes: she stands at his desk","// Where the conversation is seen from: over his shoulder to Vera, who stands at his desk, then from the front at the boys while she walks out behind them")
        q.sub("vera:{eye:[-1.45,4.72,1.56],at:[-2.5,3.62,1.1],fov:.74}","vera:{eye:[-1.93,2.60,1.50],at:[-2.10,4.40,1.37],fov:.74}")
        q.sub("free=TALKCAM.vera}});","free=TALKCAM.vera;Object.assign(vera,{x:VSPOT[0],y:VSPOT[1],h:-2.75,v:0,way:-1,gone:0,clip:'talk',mixT:1})}});")
        q.sub("S.on('line',(who,l)=>{if(talking&&l.cue==='charlie-leans')free=TALKCAM.boys});","S.on('line',(who,l)=>{if(!talking)return;if(l.cue==='vera-leaves'){vera.way=0;veraDo('stand')}else if(vera.way<0&&l.cue!=='charlie-leans')veraDo(who==='VERA'?'talk':'desk');if(l.cue==='charlie-leans')free=TALKCAM.boys});")
        q.sub("if(id==='classroom'){talking=false;free=null;","if(id==='classroom'){talking=false;free=null;if(vera.way<0)vera.gone=1;");return q
