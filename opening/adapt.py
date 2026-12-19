"""Turns a scene page's own source into one function of the opening page. Every change is made by finding an exact piece of the scene's text, so the scene's own folder stays
the only place where the scene is written; if a piece is no longer there the build stops and says which."""
import re
from pathlib import Path
HERE=Path(__file__).resolve().parent
class Src:
    def __init__(s,name,text):s.name,s.t=name,text
    def sub(s,old,new,n=1):
        c=s.t.count(old);assert c==n,'%s: found %d times, wanted %d: %s'%(s.name,c,n,old[:90]);s.t=s.t.replace(old,new);return s
    def cut(s,a,b,new=''):      # from a up to (not including) b
        assert s.t.count(a)==1,'%s: cut start found %d times: %s'%(s.name,s.t.count(a),a[:90]);i=s.t.index(a);j=s.t.index(b,i);got=s.t[i:j];s.t=s.t[:i]+new+s.t[j:];return got
GET='get %s(){return %s},set %s(v){%s=v}'
def common(s,hero_line=True,cam=('camYaw','camPitch','camD','camX','camY','camZ','fovK')):
    """what every scene on the shared engine needs: the shared hero, no size change or colour clear of its own, the shared camera rules and a handle for the stage"""
    if hero_line:
        got=s.cut('const heroVao=','const pose=new Float32Array(FS)');body=got.rstrip()
        assert body.startswith('const heroVao=gl.createVertexArray();')
        s.sub('const pose=new Float32Array(FS)','const heroVao=ENV.heroVao(()=>{'+body.replace('gl.bindVertexArray(null);','')+('' if 'gl.bindVertexArray(null);' in body else '')+'gl.bindVertexArray(null);return heroVao});\nconst pose=new Float32Array(FS)')
    n=len(re.findall(r"const b64=s=>\{",s.t));assert n==1;s.sub('const b64=s=>{',"const b64=s=>{if(typeof s!=='string')return s;")
    s.t,k=re.subn(r'const w=cv\.clientWidth\*.*?\{cv\.width=w;cv\.height=hh\}\n?','',s.t,flags=re.S);assert k==1,s.name+': size'
    s.sub('gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)','gl.clear(ENV.clear(gl))')
    s.sub("cv.addEventListener('pointerdown',e=>{","cv.addEventListener('pointerdown',e=>{if(!ENV.on())return;")
    return s
def handle(s,extra='',cam=('camYaw','camPitch','camD','camX','camY','camZ','fovK')):
    s.t+='\nreturn {get cam(){return {'+','.join('%s'%c for c in cam)+',since:clock-lastLook}},set cam(o){'+''.join('if(o.%s!==undefined)%s=o.%s;'%(c,c,c) for c in cam)+'if(o.since!==undefined)lastLook=clock-o.since},'+\
      'get dragging(){return dragging},set dragging(v){dragging=v},get state(){return state},set state(v){state=v},get clock(){return clock},drawWith(c){const f=free;free=c||free;draw();free=f},set free(v){free=v},get free(){return free},set sim(v){sim=v},'+\
      'gl,keys,player,npcs,AREAS,BOXES,update,draw,camera,camTarget,inC0,collide,animate,$,ENV'+(','+extra if extra else '')+'};\n'
    return s
def wrap(s):
    return 'SCENES.%s=function(ENV,window,document,addEventListener,requestAnimationFrame,WRITING,Sign13){%s\n};\n'%(s.name,s.t)

from fast import fast
def hall(read):
    s=Src('hall',read('dorm/dorm.js')+'\n'+read('dorm/night.js'))
    common(s)
    # --- Room 207's door: a real opening with a lining, and a leaf that swings into the room
    s.sub('function run(ax,pos,dir,a0,a1,gaps=[],paper=0){const B=onWall(ax,pos,dir,0);panel(ax,pos,dir,0,a0,a1,0,HT,paper);',
     'const HOLES=[],T207=.16,LEAF=[];\nfunction run(ax,pos,dir,a0,a1,gaps=[],paper=0){const B=onWall(ax,pos,dir,0);let t0=a0;for(const [p,q,top,X] of HOLES)if(X===ax+pos&&p>t0&&q<a1){panel(ax,pos,dir,0,t0,p,0,HT,paper);panel(ax,pos,dir,0,p,q,top,HT,paper);t0=q}panel(ax,pos,dir,0,t0,a1,0,HT,paper);')
    s.sub("const gap=(s,a,b)=>","HOLES.push([32.04,32.96,2.1,'x'+HW]);\nconst gap=(s,a,b)=>")
    s.sub('doors.forEach((d,i)=>{const s=d.s,x=s*HW,y=d.y,xi=a=>[min(x,x-s*a),max(x,x-s*a)];','doors.forEach((d,i)=>{const s=d.s,y=d.y;let x=s*HW;const xi=a=>[min(x,x-s*a),max(x,x-s*a)];')
    s.sub(" wall(s,y,1.06,.92,2.08,4,[0,0,1,1],.04);wall(s,y,2.38,1.0,.36,d.lit?18:17,[0,0,1,1],.04);{const [u,v]=xi(.046);box(u,y-.42,.05,v,y+.42,.25,5)}",
     """ wall(s,y,2.38,1.0,.36,d.lit?18:17,[0,0,1,1],.04);
 // 207 opens: its leaf is a thing of its own, hung on the room's side of the wall
 const old=GT,off=T207-.005;if(i===6){pz(.001,x,y-.46,x+T207,y+.46,2);pz(2.1,x,y-.46,x+T207,y+.46,13);for(const t of [-1,1])py(y+t*.46,-t,x,x+T207,0,2.1,13);GT=LEAF;x+=off}
 px(x-s*.04,-s,y-.455,y+.455,.012,2.092,4,[0,0,1,1]);{const [u,v]=xi(.046);box(u,y-.42,.05,v,y+.42,.25,5)}
 if(i===6){px(x,1,y-.455,y+.455,.012,2.092,4,[0,0,1,1]);for(const t of [-1,1])py(y+t*.455,t,x-.04,x,.012,2.092,13);pz(2.092,x-.04,y-.455,x,y+.455,13)}""")
    s.sub("wall(s,y,1.66,.196,.096,8,[i/16,.875,(i+1)/16,.90625],.0525);","px(x-s*.0525,-s,y-.098,y+.098,1.612,1.708,8,[i/16,.875,(i+1)/16,.90625]);GT=old;")
    s.sub('gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,solidCount);\n common(props.pr)','gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,solidCount);ENV.drawLeaves();\n common(props.pr)')
    # --- the hero: shared picture, faded at doorways
    s.sub('const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);','const im=ENV.heroImage();atlasTex=ENV.heroAtlas(()=>tex(im));')
    s.sub('else gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}','else if(k===player)ENV.drawHero(gl,info.indices);else gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}')
    s.sub('gl.uniform1i(charPr.u.me,ci);if(','gl.uniform1i(charPr.u.me,ci);if(k===player&&ENV.hero<=.002)continue;if(')
    # --- camera: also through an open doorway
    s.sub('inC=(x,y,z)=>CAM.some(','inC=(x,y,z)=>inC0(x,y,z)||ENV.inC(x,y,z),inC0=(x,y,z)=>CAM.some(')
    # --- people go on with their lives while he is in the next room
    npc=s.cut(' for(const n of npcs){if(n.guard)continue;'," if(state==='play')MODE.update(dt);",' npcStep(dt);\n')
    s.sub('// the point the camera looks past: him,','function npcStep(dt){'+npc.strip()+'}\nfunction tick(dt){clock+=dt;npcStep(dt);for(const c of npcs)animate(c,dt)}\n// the point the camera looks past: him,')
    s.sub('(async()=>{const im=','ENV.booting=(async()=>{const im=')
    fast(s)
    # --- the ground floor (lobby.js), and the well drawn back to turn the stairs
    s.sub("const MOv=new Float32Array(moons.flatMap(m=>m.o))",(HERE/'lobby.js').read_text()+"const MOv=new Float32Array(moons.flatMap(m=>m.o))")
    s.sub("run('y',0,1,SX,HW);","run('y',0,1,-5.2,HW);")
    s.sub("run('x',SX,1,0,SY,[[.43,1.77],[3.63,5.57]]);","run('x',SX,1,WELL,SY,[[3.63,5.57]]);")
    s.sub("win('x',SX,1,1.1,1.2,.6,2.9,0);win('x',SX,1,4.6","win('x',SX,1,4.6")
    s.sub("px(SX,1,0,WELL,-2.4,0,0);py(0,1,SX,TOP,-2.4,0,0);","");s.sub("pz(-NSTEP*RISE,SX,0,TOP-NSTEP*STEP,WELL,2)","pz(-NSTEP*RISE,-7.5,0,TOP-NSTEP*STEP,WELL,2)")
    s.sub("NL=23,","NL=30,")
    s.sub("uniform mat4 vp;out vec3 w,n;out vec2 uv;flat out int k;invariant gl_Position;void main(){w=a;","uniform mat4 vp;out vec3 w_,n;out vec2 uv;flat out int k;invariant gl_Position;void main(){w_=a;")
    s.sub("in vec3 w,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[NC];","in vec3 w_,n;in vec2 uv;flat in int k;uniform vec3 eye;uniform vec3 chars[NC];")
    s.sub("void main(){\n vec3 V=normalize(eye-w),N=normalize(n);","void main(){vec3 w=w_;if(w.y<-.0005)w.z+=3.06;\n vec3 V=normalize(eye-w_),N=normalize(n);")
    s.sub("vec3 sky=outside(w,normalize(w-eye));","vec3 sky=outside(w_,normalize(w_-eye));")
    s.sub("vec3 sp;vec3 d=lights(w,N,V,sh,sp);vec3 col=base*(vec3(.17,.15,.15)+vec3(.20,.20,.19)*day+d)","vec3 sp;vec3 d=lights(w_,N,V,sh,sp);vec3 col=base*(vec3(.17,.15,.15)+vec3(.20,.20,.19)*day+d)")
    s.sub("frag=vec4(grade(col,w,eye),1.);}`);\n// shader text for the character","frag=vec4(grade(col,w_,eye),1.);}`);\n// shader text for the character")
    from adapt2 import hall2;return hall2(s)
def room(read):
    s=Src('room',read('room/dorm.js'));common(s)
    s.sub("wallrun('y',RD,-1,RW,null,[DX-.56,DX+.56])","wallrun('y',RD,-1,RW,[DX-.46,DX+.46,0,2.1],[DX-.56,DX+.56])")
    s.sub("py(y-.04,-1,DX-.46,DX+.46,.02,2.1,4,[0,0,1,1]);py(y-.04,-1,DX-.5,DX+.5,2.2,2.56,18,[0,0,1,1]);py(y-.046,-1,DX-.42,DX+.42,.05,.25,5);",
     """py(y-.04,-1,DX-.5,DX+.5,2.2,2.56,18,[0,0,1,1]);
 // the opening's lining, and the leaf as a thing of its own (hinged on the side of the coat hooks, as it is seen from the hall)
 pz(.001,DX-.46,y,DX+.46,y+.16,2);pz(2.1,DX-.46,y,DX+.46,y+.16,13);for(const t of [-1,1])px(DX+t*.46,-t,y,y+.16,0,2.1,13);const keep=G.length;
 {const y=RD+.04,M=2*DX;py(y-.04,-1,DX-.455,DX+.455,.012,2.092,4,[0,0,1,1]);py(y,1,DX-.455,DX+.455,.012,2.092,4,[0,0,1,1]);for(const t of [-1,1])px(DX+t*.455,t,y-.04,y,.012,2.092,13);pz(2.092,DX-.455,y-.04,DX+.455,y,13);py(y-.046,-1,DX-.42,DX+.42,.05,.25,5);""")
    s.sub("box(DX+.33,y-.1,1.0,DX+.39,y-.04,1.06,5);box(DX+.345,y-.07,.86,DX+.375,y-.045,.95,5);","box(M-DX-.33,y-.1,1.0,M-DX-.39,y-.04,1.06,5);box(M-DX-.345,y-.07,.86,M-DX-.375,y-.045,.95,5);")
    s.sub("for(const z of [.25,1.05,1.85])box(DX-.475,y-.052,z,DX-.455,y-.04,z+.1,5);box(DX-.02,y-.075,1.86,DX+.02,y-.04,1.9,5);","for(const z of [.25,1.05,1.85])box(M-DX+.475,y-.052,z,M-DX+.455,y-.04,z+.1,5);box(DX-.02,y-.075,1.86,DX+.02,y-.04,1.9,5)}\n LEAF.push(...G.splice(keep));")
    s.sub('const G=[];let TM=null','const G=[],LEAF=[];let TM=null')
    s.sub('gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);gl.depthFunc(gl.LESS);','gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);ENV.drawLeaves();gl.depthFunc(gl.LESS);')
    s.sub('const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);','const im=ENV.heroImage();atlasTex=ENV.heroAtlas(()=>tex(im));')
    s.sub("gl.uniform3fv(charPr.u[nm],k[nm]);gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}","gl.uniform3fv(charPr.u[nm],k[nm]);if(k===player)ENV.drawHero(gl,info.indices);else gl.drawElements(gl.TRIANGLES,info.indices,gl.UNSIGNED_INT,0)}")
    s.sub(" for(const k of chars){if(hypot("," for(const k of chars){if(k===player&&ENV.hero<=.002)continue;if(hypot(")
    s.sub('inC=(x,y)=>CAM.some(','inC=(x,y,z=1.6)=>inC0(x,y,z)||ENV.inC(x,y,z),inC0=(x,y)=>CAM.some(')
    s.sub('(async()=>{const im=','function tick(dt){clock+=dt;for(const n of npcs)animate(n,dt)}\nENV.booting=(async()=>{const im=')
    from adapt2 import room2;return room2(s)
