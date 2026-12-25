"""Turns the two Altair pages' own sources (../altair-street/street.js, ../altair/altair.js) into two functions of one page. Every change finds an exact piece of the scene's
text, so each scene is still written in its own folder only; if a piece is no longer there the build stops and says which."""
import night
class Src:
    def __init__(s,name,text):s.name,s.t=name,text
    def sub(s,old,new,n=1):
        c=s.t.count(old);assert c==n,'%s: found %d times, wanted %d: %s'%(s.name,c,n,old[:110]);s.t=s.t.replace(old,new);return s
    def cut(s,a,b,new=''):      # from a up to (not including) b
        assert s.t.count(a)==1,'%s: cut start found %d times: %s'%(s.name,s.t.count(a),a[:110]);i=s.t.index(a);j=s.t.index(b,i);got=s.t[i:j];s.t=s.t[:i]+new+s.t[j:];return got
CAM=('camYaw','camPitch','camD','camX','camY','camZ','fovK')
def common(s):
    """what both scenes need: the shared context, people and clips, no loop, no size change and no clear of their own"""
    s.sub("testing=location.search.includes('test');","testing=false;")
    s.sub(night.MAKE,"const CROWD=ENV.crowd(()=>{const C={};"+night.SETS+"return C});")
    s.sub('{const w=new Image;w.src=S.src;','{if(S.tex)continue;const w=new Image;w.src=S.src;')
    if 'uniform vec4 B[126]' in s.t:s.sub('uniform vec4 B[126]','uniform vec4 B[135]')
    s.sub('const b64=s=>{',"const b64=s=>{if(typeof s!=='string')return s;")
    s.sub("cv.addEventListener('pointerdown',e=>{","cv.addEventListener('pointerdown',e=>{if(!ENV.on())return;")
    s.sub(' for(const n of npcs){const dx=c.x-n.x',' for(const n of npcs){if(n.mate)continue;const dx=c.x-n.x')       # whoever walks with him keeps out of his way by herself
    s.sub('inC=(x,y,z)=>CAM.some(','inC=(x,y,z)=>ENV.clear(x,y,z)&&(inC0(x,y,z)||ENV.inC(x,y,z)),inC0=(x,y,z)=>CAM.some(')
    # nobody is cut into two pictures at the door: near the opening both scenes light people with the same few lines (DOORLIGHT in stage.js), and the scene behind leaves out what is on this side
    s.sub('uniform sampler2D atlas;out vec4 frag;${W_DECL}','uniform sampler2D atlas;out vec4 frag;${W_DECL}\n${DOORLIGHT}')
    return s
def eli(s):
    """Eli on the men's body, moved by motion.js (../opening/people/actor.js): his mouth and eyelids in the character program, his pose from the actor, his look"""
    s.t=night.vertex(s.t)
    s.sub('function setPose(c){','function setPose(c){if(c===player)return ENV.eliPose(CROWD.e.pose,c);')
    s.t+="\nObject.assign(player,womanLook({model:'e'}),{M:CROWD.e});"
    return s
def handle(s,extra=''):
    eli(s)
    s.t+='\nreturn {gz:floorZ,get cam(){return {'+','.join(CAM)+',since:clock-lastLook}},set cam(o){'+''.join('if(o.%s!==undefined)%s=o.%s;'%(c,c,c) for c in CAM)+'if(o.since!==undefined)lastLook=clock-o.since},'+\
      'get dragging(){return dragging},set dragging(v){dragging=v},get state(){return state},set state(v){state=v},get clock(){return clock},set clock(v){clock=v},drawWith:draw,set free(v){free=v},get free(){return free},set sim(v){sim=v},'+\
      "keys,player,npcs,chars,AREAS,BOXES,update,live,camera,camTarget,inC0,animate,$,LEAF,GLOW,PROPS:typeof HELMET==='undefined'?null:{helmet:HELMET,glass:VGLASS,drink:VDRINK}"+(','+extra if extra else '')+'};\n'
    return s
def wrap(s):
    return 'SCENES.%s=function(ENV,window,document,addEventListener,requestAnimationFrame){%s\n};\n'%(s.name,s.t)

def street(read):
    s=Src('street',read('altair-street/street.js'))
    # Match the shadow uniform to the cast added below. Skip unused slots in the shader.
    s.sub("uniform vec3 chars[7]", "uniform vec3 chars[12]")
    s.sub("i<7;i++){float d=length(w.xy-chars", "i<12;i++){float d=length(w.xy-chars")
    s.sub("new Float32Array(chars.flatMap", "new Float32Array(chars.filter(k=>!k.off).concat(Array(12).fill({x:999,y:999,z:-99})).slice(0,12).flatMap")
    # The joined director owns the exit flow and Aria's outdoor actor.
    s.cut("const params=new URLSearchParams", "const PX=4.52;")
    s.cut("if(outbound)car('aria'", "car('sedan',PX,11.3", "VEH.push({mesh:'ducati',x:4.72,y:17.05,h:-.62,tint:[1,1,1],lean:.197,sx:.5,sy:.8});block(4.0,16.2,5.5,17.9);\n")
    s.sub("const CARH={aria:1.21,", "const CARH={")
    s.cut("const aria=outbound&&makeChar", "const chars=[player,...npcs];")
    s.sub("stay:1,missionHandoff:outbound,onSeated:()=>{if(outbound&&inRun())S13().goal()},on:n", "stay:1,on:n")
    s.cut("function opening(){reset();", "if(!CAR)return;CAR.sit", "function opening(){reset();")
    s.sub("if(!outbound&&state==='play'","if(state==='play'")
    s.sub("state!=='opening'&&state!=='boarding'","state!=='opening'")
    s.cut(" if(outbound&&state==='play'){"," if(state==='play'){const d=hypot(p.x-DOOR")
    s.sub('/*#crowd.js*/',read('altair/crowd.js'));s.sub('/*#crowd.glsl.js*/',read('altair/crowd.glsl.js'));s.sub('/*#npcstep.js*/',read('people/npcstep.js')+'\n'+read('people/acting.js')+'\n'+read('people/seat.js'));s.sub('/*#steer.js*/',read('people/steer.js'));common(s)   # motion-npc-clubs: the shared NPC step; motion-player: Eli's steering   # motion-acting: people/acting.js after npcstep.js   # motion-seat: people/seat.js after acting.js
    s.sub('+base*rim*(.25*d+vec3(.03,.04,.07));frag=','+base*rim*(.25*d+vec3(.03,.04,.07));col=doorlight(col,base,w,N,V);frag=')
    # ---- the doors: the right leaf is a thing of its own and opens; what stood across the opening is cut away
    s.sub('const G=[];\n','let G=[];const LEAF=[],GLOW=[];\n')
    s.sub('px(xr,-1,y0,y1,0,3.5,34);box(xr-.07',"pierced('x',xr,-1,y0,y1,0,3.5,[[DY-1.05,DY-.03,KH,KH+2.92]],34);box(xr-.07")
    s.sub(' px(xr-.012,-1,DY-1.08,DY+1.08,KH,3.1,37,E(0,2.6));\n',
      ' px(xr-.012,-1,DY,DY+1.08,KH,3.1,37,E(0,2.6));px(xr-.004,-1,DY-1.08,DY-1.05,KH,3.1,37,E(0,2.6));px(xr-.004,-1,DY-.03,DY,KH,3.1,37,E(0,2.6));px(xr-.004,-1,DY-1.05,DY-.03,3.07,3.1,37,E(0,2.6));\n'
      " {const keep=G;G=GLOW;px(xr+.01,-1,DY-1.05,DY-.03,KH,3.07,37,E(0,.30));G=keep}   // only the wet ground's mirror sees this: the glow of the open door\n")
    s.sub(' px(xr-.05,-1,DY-1.065,DY-.008,KH+.012,3.088,36,[0,0,1,1]);',
      ''' {const keep=G;G=LEAF;px(xr-.05,-1,DY-1.065,DY-.008,KH+.012,3.088,36,[0,0,1,1]);px(xr-.006,1,DY-1.065,DY-.008,KH+.012,3.088,36,[0,0,1,1]);
  py(DY-.008,1,xr-.05,xr-.006,KH+.012,3.088,57);py(DY-1.065,-1,xr-.05,xr-.006,KH+.012,3.088,42);pz(3.088,xr-.05,DY-1.065,xr-.006,DY-.008,42);
  {const y=DY-.13;for(const [x,o] of [[xr-.13,xr-.05],[xr+.075,xr-.006]]){tube([x,y,.95],[x,y,2.25],.02,57,8);for(const z of [1.05,2.15])tube([o,y,z],[x,y,z],.012,57,6)}box(xr-.06,DY-1.0-.09,KH+.02,xr-.052,DY-.1,KH+.3,57);box(xr-.004,DY-1.0,KH+.02,xr+.002,DY-.1,KH+.3,57)}G=keep}
''')
    s.sub(' for(const s of [-1,1]){const y=DY+s*.13;tube(',' for(const s of [1]){const y=DY+s*.13;tube(')
    s.sub('gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);','gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);ENV.drawLeaves(mir);')
    # light and haze through the gap
    s.sub('const LIGHTS=`uniform vec4 L[NL];uniform vec4 LC[NL];','''const LIGHTS=`uniform vec4 L[NL];uniform vec4 LC[NL];uniform vec4 DG;
// the open door: a wide blue lamp inside, cut to a wedge by the free jamb and by the edge of the leaf (DG.yz); DG.x is how far it is open
vec3 gap(vec3 w,vec3 N,vec3 V,float sh,out vec3 sp){sp=vec3(0.);if(DG.x<.002||w.x>12.1)return vec3(0.);const vec2 Q=vec2(14.3,25.02);vec2 r=normalize(w.xy-Q),a=normalize(vec2(12.1,25.47)-Q),b=normalize(DG.yz-Q);
 float lit=smoothstep(-.035,.075,a.x*r.y-a.y*r.x)*smoothstep(.035,-.075,b.x*r.y-b.y*r.x);if(lit<=0.)return vec3(0.);vec3 l=vec3(Q,2.)-w;float r2=dot(l,l);l*=inversesqrt(r2);
 float e=lit*DG.x*15./(1.+r2*.62)*smoothstep(11.,3.,sqrt(r2));vec3 c=vec3(.13,.33,1.)*e;sp=c*pow(max(dot(N,normalize(l+V)),0.),sh);return c*(max(dot(N,l),0.)*.8+.2);}''')
    s.sub('sp+=LC[i].rgb*a*pow(max(dot(N,normalize(l+V)),0.),sh);}return d;}','sp+=LC[i].rgb*a*pow(max(dot(N,normalize(l+V)),0.),sh);}vec3 gs;d+=gap(w,N,V,sh,gs);sp+=gs;return d;}')
    s.sub("if(pr.u.mir)gl.uniform1f(pr.u.mir,mir)};","if(pr.u.mir)gl.uniform1f(pr.u.mir,mir);gl.uniform4fv(pr.u.DG,ENV.gap);if(pr===charPr)ENV.doorUniforms(gl,pr.u,mir)};")
    s.sub('const STEAM=[7.6,16.2];','for(let i=0;i<9;i++)glows.push({p:[0,0,-9],r:.5,c:[0,0,0],haze:i/9,soft:1});\nconst STEAM=[7.6,16.2];')
    s.sub(' if(g.steam!==undefined){',''' if(g.haze!==undefined){const o=ENV.gap[0],t=(clock*.21+g.haze)%1,q=sin(g.haze*41),a=sin(t*PI)*o;g.p=[FA+REC-.15-2.5*t*(.75+.25*q),DY-.55+q*.28+.45*t*sin(clock*.5+g.haze*9),KH+.3+.5*t+.75*(.5+.5*sin(g.haze*77))];g.r=.4+.75*t;g.c=[.010*a,.026*a,.095*a];continue}
 if(g.steam!==undefined){''')
    # ---- the hero is the one the club has already loaded
    s.sub("const info=DATA.info,bin=b64(DATA.bin),ANIM=new Float32Array(b64(DATA.anim).buffer),NB=info.bones,FS=NB*12;","const info=DATA.info,ANIM=SHARED.eli.ANIM,NB=info.bones,FS=NB*12;")
    s.cut('const heroVao=','// vehicle meshes:','const heroVao=SHARED.eli.vao;\n')
    s.sub('else gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}','else gl.drawElements(gl.TRIANGLES,SHARED.eli.lods[0][1],gl.UNSIGNED_INT,0)}')
    s.sub("if(CAR&&c===player)CAR.pose(pose,ANIM)}","if(CAR&&c===player)CAR.pose(pose,ANIM);if(c===player)ENV.reach(pose,c)}")
    # ---- Aria, when she comes out with him, and her car at the valet bay
    s.sub("car('towncar',PX,31.6","car('towncar',PX,31.6")
    s.sub("car('sedan',PX,11.3,0,[.36,.38,.42]);","car('aria',PX,12.3,0,[.95,.10,.07],4.25,1.9);")          # her red car behind the Porsche, with the Ducati's place between them
    s.sub("towncar:1.55}","towncar:1.55,aria:1.2}")
    s.sub("const chars=[player,...npcs];","npcs.unshift({...makeChar(999,999,0,ENV.ariaLook()||LOOKS[4]),z:-99,still:1,clip:'stand',mate:1,off:1,who:'Aria'});\nconst chars=[player,...npcs];")
    s.sub("const vis=solid(k,eye);if(","if(k.off||ENV.hides(k,eye))continue;const vis=solid(k,eye);if(")
    s.sub("c.idle+=dt/durOf(c);for(","c.idle+=dt/durOf(c);c.mixT=min(1,(c.mixT??1)+dt*4);for(")
    # ---- Vera's Ducati, once she has ridden off: the road under it is dry
    s.sub('wet=0.,rough=1.;','wet=0.,rough=1.,dr=0.;');s.sub('uniform float tm,mir;','uniform float tm,mir,DRY;')
    s.sub('rough=mix(1.,.1,wet);base*=mix(1.,.72,wet);gloss=1.;sh=90.;}','''rough=mix(1.,.1,wet);base*=mix(1.,.72,wet);gloss=1.;sh=90.;
  if(DRY>0.){vec2 q=p-vec2(4.72,17.05);q=vec2(q.x*.814+q.y*.581,q.y*.814-q.x*.581);float e=length(max(abs(q)-vec2(.10,.62),0.))-.24+.10*(fbm(p*5.)-.5)+.05*(vn(p*23.)-.5);dr=DRY*smoothstep(.05,-.05,e);base*=1.+1.5*dr;gloss*=1.-dr;wet*=1.-dr;}}''')
    s.sub('col+=rf*fr*(.4+.6*ao);','col+=rf*fr*(.4+.6*ao)*(1.-.94*dr);');s.sub('col+=st*mix(.55,1.1,wet)*(k==32?.5:1.)*ao;}','col+=st*mix(.55,1.1,wet)*(k==32?.5:1.)*ao*(1.-.9*dr);}')
    s.sub('gl.uniform1f(hallPr.u.tm,clock);','gl.uniform1f(hallPr.u.tm,clock);gl.uniform1f(hallPr.u.DRY,DRY);')
    s.sub('const VBv=','let DRY=0;const bikeGone=()=>{if(DRY)return;DRY=1;const i=VEH.findIndex(v=>v.mesh==="ducati"),b=BOXES.findIndex(b=>b[0]===4&&b[1]===16.2);VEH.splice(i,1);VBv[i*4]=999;BOXES.splice(b,1)};const VBv=')
    # ---- states: 'door' and 'boarding' belong to the director (night.js)
    s.sub("stay:1,on:n","stay:1,hold:1e9,on:n")
    s.sub("state!=='opening'","state!=='opening'&&state!=='boarding'");s.sub("state==='opening'&&openT>.4&&","ENV.on()&&state==='opening'&&openT>.4&&")
    s.cut('// through the doors: fade, then on','// ---------- sound:')
    s.cut('function sound(p,dt){','function carSound(',"function sound(){const S=snd();if(!S)return;if(state==='opening'&&openT<1.9){if(!eng){eng=1;S.vehicle.use('flat6')}S.vehicle.level(.7);S.vehicle.update({rpm:900+40*sin(clock*5),throttle:0,load:0,gear:0,speed:0,slip:0,wet:0})}else if(eng){eng=0;S.vehicle.update({rpm:0,throttle:0});S.vehicle.level(0,.12)}}\n")
    s.sub("if(state==='play'&&inRun()&&!texted&&clock>1){texted=true;S13().phone.receiveScript('vera-altair')}","if(state==='play')ENV.out()")
    s.cut("if(state==='play'){const d=hypot(p.x-DOOR[0],p.y-DOOR[1]),near=d<1.25;",'// the point it looks from',"if(!use)used=0;else if(!used){used=1;ENV.press()}}\nfunction live(dt){clock+=dt;tick(clock);if(CAR)CAR.update(dt,player,false);npcStep(dt);for(const c of npcs)animate(c,dt)}\n")
    npc=s.cut(' for(const n of npcs){if(n.still){n.v=0;continue}',' for(const c of chars)animate(c,dt);',' npcStep(dt);\n')
    s.sub('function update(dt){clock+=dt;','function npcStep(dt){'+npc.replace('if(n.still){n.v=0;continue}','if(n.mate)continue;if(n.still){n.v=0;continue}').strip()+'}\nfunction update(dt){clock+=dt;')
    # ---- the picture
    s.cut('function draw(){','let last=0;function loop','''function draw(c=camera()){const view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.2,4200),view);
 const L=new Float32Array(NL*4),LC=new Float32Array(NL*4);lamps.forEach((l,i)=>{L.set([...l.p,l.i*(1+l.fl*(sin(clock*7+i*2.1)+.6*sin(clock*17.3+i)))],i*4);LC.set([...l.c,l.sp],i*4)});
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.clearColor(.02,.03,.055,1);
 // first the street mirrored in the road (z to -z), seen from the same eye, into the half-size target
 mirrorTarget(cv.width>>1,cv.height>>1);gl.bindFramebuffer(gl.FRAMEBUFFER,rfb);gl.viewport(0,0,rw,rh);ENV.clip(gl,.5);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const flip=new Float32Array([1,0,0,0,0,1,0,0,0,0,-1,0,0,0,0,1]);pass(mmul(vp,flip),[c.eye[0],c.eye[1],-c.eye[2]],view,1,L,LC);ENV.clip(gl,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);ENV.begin(gl,vp);pass(vp,c.eye,view,0,L,LC);ENV.clip(gl,0)}
''')
    i=s.t.index('let last=0;function loop');s.t=s.t[:i]+'ENV.booting=(async()=>{atlasTex=SHARED.eli.tex;await loadCrowd(tex);decorTex=tex(art())})();\n'
    s.sub('CAR&&CAR.busy&&k===player?1:','CAR&&CAR.busy&&k===player?1:ENV.talking()?clamp((r-.3)/.15,0,1):k.mate?+(r>.5):')
    return handle(s,'bikeGone,CAR,PORSCHE,START,DOORAT:DOOR,XR:FA+REC,DY,KH,opening,skipOpening,reset,VEH,VBv,RAMP')   # VEH, VBv, RAMP: the valet run moves her car (../systems/minigames/away-altair.js)

LEDGE='''const VLX=ML+.13,VLY=12.35;box(ML,VLY-.38,1.04,ML+.25,VLY+.38,1.066,38);
const HELMET=[],VGLASS=[],VDRINK=[];into(HELMET,()=>{lathe(VLX,VLY+.22,1.066,[[.085,0],[.112,.03],[.124,.10],[.120,.16],[.095,.215],[.055,.245],[0,.255]],20,HELM);box(VLX+.085,VLY+.135,1.145,VLX+.128,VLY+.305,1.235,33)});
into(VGLASS,()=>lathe(VLX+.02,VLY-.22,1.068,TUMB,12,55));into(VDRINK,()=>lathe(VLX+.02,VLY-.22,1.072,[[0,0],[.030,.002],[.033,.042],[0,.0425]],12,5));'''.replace('HELM)','21)')
def club(read):
    s=Src('club',read('altair/altair.js'))
    s.sub('/*#crowd.js*/',read('altair/crowd.js'));s.sub('/*#crowd.glsl.js*/',read('altair/crowd.glsl.js'));s.sub('/*#npcstep.js*/',read('people/npcstep.js')+'\n'+read('people/acting.js')+'\n'+read('people/seat.js'));s.sub('/*#steer.js*/',read('people/steer.js'));common(s)   # motion-npc-clubs: the shared NPC step; motion-player: Eli's steering   # motion-acting: people/acting.js after npcstep.js   # motion-seat: people/seat.js after acting.js
    s.sub("if((k.glass||/glass/.test(k.clip))&&I.glass&&I.glass[1])rs.push(I.glass);",'')          # the club draws the glasses itself, after everybody
    s.sub('*(.35+.65*smoothstep(-.4,.7,N.z+N.x*.6));frag=','*(.35+.65*smoothstep(-.4,.7,N.z+N.x*.6));col=doorlight(col,base,w,N,V);frag=')
    # ---- the doors, seen from inside. The leaves now hang in the wall (they stood proud of it), as tall as they are outside, and the vestibule's ceiling goes up with them
    s.sub('VH=2.6,ML','VH=3.12,ML');s.sub('const GO=[],','const LEAF=[],GLOW=[],GO=[],')
    s.sub('py(VY,1,-VX,VX,0,VH,31);','''py(VY,1,-VX,-1.08,0,VH,31);py(VY,1,1.05,VX,0,VH,31);py(VY,1,-1.08,1.05,2.92,VH,31);py(VY,1,-.008,.03,0,2.92,38);
py(VY-.09,1,-1.08,0,0,2.93,39);for(const [a,b,c,d] of [[0,.03,0,2.94],[1.05,1.08,0,2.94],[.03,1.05,2.92,2.94]])py(VY+.004,1,a,b,c,d,39);   // light round the leaves: a plane behind the fixed one, a line round the opening
into(GLOW,()=>py(VY-.01,1,.03,1.05,0,2.92,29));   // only the floor's mirror sees this: the night outside''')
    s.cut(' box(s*.008,VY+.05,.012,s*1.065','for(const z of [1.05,2.0])rod(')
    s.sub('for(const z of [1.05,2.0])rod([s*.13,VY+.09,z],[s*.13,VY+.17,z],.012,38,8)}',''' into(s>0?LEAF:G,()=>{const V=VY-.1;box(s*.008,V+.05,.012,s*1.065,V+.092,2.928,59);box(s*.1,V+.092,.02,s*1.0,V+.098,.3,38);fpy(V+.0955,s*.04,s*1.03,2.72,2.89,33);
  rod([s*.13,V+.17,.8],[s*.13,V+.17,2.1],.02,38,12);for(const z of [.9,2.0])rod([s*.13,V+.092,z],[s*.13,V+.17,z],.012,38,8)});box(s*1.08,VY,0,s*1.19,VY+.12,3.04,38)}''')
    s.sub('py(VY+.03,1,-1.08,1.08,.0,2.472,39);box(-1.19,VY,2.472,1.19,VY+.12,2.58,38);','box(-1.19,VY,2.94,1.19,VY+.12,3.04,38);')
    # ---- Vera, across from Aria, her helmet on a ledge beside her. She rides home, so she holds no drink; when she has gone the ledge is empty
    s.sub('// ---------- the lounge ----------',LEDGE+'\n// ---------- the lounge ----------')
    s.sub('gl.drawArrays(gl.TRIANGLES,nSolid+nWall+nFloor,nGlass)}','gl.drawArrays(gl.TRIANGLES,nSolid+nWall+nFloor,nGlass);ENV.drawProps(1)}')
    s.sub("['ARIA','\\u201cNice.\\u201d','her'],","['ARIA','\\u201cNice.\\u201d','her'],['','','vera',1.5],")
    s.cut(" if(T.cams){\n  free=SHOTS", "function hurry()", "}\n")
    s.sub("S13().mission.task('aria');walkOut()", "finish()")
    s.cut("// The middle aisle leads", "function sceneReset()", """function goalReached(){}   // he is not stopped: E starts a talk (offer() in night.js)
""")
    s.cut("function sceneReset()", "// the name in the vestibule", """function sceneReset(){stage=0;GOAL=GOALS[stage];talk=null;met=false;sim=null;free=null;$('sub').style.opacity=0}
""")
    s.sub("if(n.leaving||stage===2&&n.who==='Aria'){aisle(n,dt,n.who==='Aria'?.48:-.8);continue}","")
    s.cut("  if(inRun()&&stage===1&&!talk", "function finish(){", "  if(d<GOAL.r&&!S13()?.busy)goalReached()}}\n")
    s.sub('const solid=(k,r)=>free','const solid=(k,r)=>ENV.talking()?clamp((r-.3)/.15,0,1):k.mate?+(r>.5):free')   # while two talk (frame.js) only somebody right in the lens is left out; whoever walks with him is never half there
    # while somebody talks the soft fill is the light on that face
    s.sub("const key=state==='meet'&&free&&KEYS.get(free);if(key){fill.p=key.slice(0,3);fill.c=[1,.78,.56];fill.i=key[3]}","const key=ENV.light(fill,dt);if(key){}")
    # ---- sound and states are in the director's hands
    s.sub('sceneSound(dt);talkTick(dt)}','if(ENV.on())talkTick(dt)}')
    s.sub("addEventListener('pointerdown',hurry);","addEventListener('pointerdown',()=>{if(ENV.on())hurry()});")
    s.cut('function finish(){','// where the camera may be:',"function finish(){stage=2;GOAL={x:99,y:99,r:0,text:'Leave with Aria'};ENV.finish()}\n")
    s.sub("if(state==='play'){const d=hypot(p.x-GOAL.x,p.y-GOAL.y);$('goal')","const use=keys.KeyE||g&&g.use;if(!use)used=0;else if(!used){used=1;if(!talk)ENV.press()}\n if(state==='play'&&stage<2){const d=hypot(p.x-GOAL.x,p.y-GOAL.y);$('goal')")
    s.sub('run:!!(b(0)||b(7)||b(10))}}','run:!!(b(1)||b(7)||b(10)),use:!!b(0)}}')
    s.sub('camZ=0,fovK=0;\n','camZ=0,fovK=0,used=0;\n')
    npc=s.cut(" for(const n of npcs){if(n.still){n.v=0;if(n.dance!==undefined)aside",' for(const c of chars)animate(c,dt);',' npcStep(dt);\n')
    s.sub('function update(dt){clock+=dt;sceneTick(dt);','function npcStep(dt){'+npc.replace('if(n.still){n.v=0;','if(n.mate)continue;if(n.still){n.v=0;',1).strip()+'}\nfunction live(dt){clock+=dt;sceneTick(dt);npcStep(dt);for(const c of npcs)animate(c,dt)}\nfunction update(dt){clock+=dt;sceneTick(dt);')
    s.sub("sample(c.M,'run',c.ph,c.w[2]/s)}","sample(c.M,'run',c.ph,c.w[2]/s);if(c===player)ENV.reach(pose,c)}")
    s.sub("const {info}=addModel('eli',DATA,{cx:1.25,oz:.238});","const {info}=addModel('eli',DATA,{cx:1.25,oz:.238});SHARED.eli=MODELS.eli;")
    # ---- the picture
    s.sub("gl.uniform1f(pr.u.hz,HAZE)};","gl.uniform1f(pr.u.hz,HAZE);if(pr===charPr)ENV.doorUniforms(gl,pr.u,which)};")
    s.sub('function scenePass(which,vp,eye,view,L,LC,cam,fw){gl.clearColor(0,.002,.006,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);','function scenePass(which,vp,eye,view,L,LC,cam,fw){gl.clearColor(0,.002,.006,1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);if(which){ENV.clip(gl,.5);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}else ENV.begin(gl,vp);')
    s.sub('gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,N1);if(which!==1)gl.drawArrays(gl.TRIANGLES,nSolid+nWall,nFloor);\n common(charPr)','gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,N1);if(which!==1)gl.drawArrays(gl.TRIANGLES,nSolid+nWall,nFloor);ENV.drawLeaves(which);\n common(charPr)')
    s.sub("const dx=k.x-cam[0],dy=(which","if(k.off||ENV.hides(k,cam))continue;const dx=k.x-cam[0],dy=(which")
    s.sub("for(const k of testing&&window.demo&&demo.empty?[]:which?chars:","for(const k of which?chars:")
    s.sub(' gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null)}\n// the picture gets',' gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.bindVertexArray(null);ENV.clip(gl,0)}\n// the picture gets')
    s.cut('let mirrorOn=true,quality=1,slow=0;function pace','function draw(){','let mirrorOn=true;\n')
    s.cut("function draw(){const q=min(devicePixelRatio||1,2)*quality,","view=look(c.eye,c.at),vp=mmul(persp(c.fov,cv.width/cv.height,.2,90)","function draw(c=camera()){const ")
    s.sub(" mirrorOn=c.at[1]-e[1]>"," mirrorOn=e[1]>-3.2&&c.at[1]-e[1]>")
    i=s.t.index('let last=0;function loop');s.t=s.t[:i]+'ENV.booting=(async()=>{const im=new Image;im.src=DATA.atlas;await im.decode();SHARED.eli.tex=atlasTex=tex(im);decorTex=tex(art(im));sceneInit();await loadCrowd(tex)})();\n'
    return handle(s,"VY,VH,SHOTS,who,lookOf,reset,play,get stage(){return stage},set stage(v){stage=v;GOAL=v<2?GOALS[v]:{x:99,y:99,r:0,text:'Leave with Aria'}},get talk(){return talk},say,ARIA,friends")
