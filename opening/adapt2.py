"""The rest of what the scenes are given for the walk: the stairs and ground floor in the hall, the afternoon in Room 207, the doors of the classroom and the quad."""
import re
from pathlib import Path
from adapt import Src,common,handle,HERE
def hall2(s):
    # --- where he and the camera may be on the stairs and the ground floor
    s.sub("const BOXES=[[6.15,23.85,LX,26.15]","const STAIRUP=AREAS[4];AREAS.push([SX2+.3,.36,-4.9,WELL-.34],[SX2+.3,YS-.5,EX-.3,.4],[CX0+.32,YE+.34,CX1-.32,YS-.28]);\nconst BOXES=[[6.15,23.85,LX,26.15]")
    s.sub("const floorZ=(x,y)=>x<TOP&&y<WELL?","const floorZ=(x,y)=>y<0?y<YS?FL:-(NSTEP+min(NSTEP,floor(-y/STEP)+1))*RISE:x<TOP&&y<WELL?")
    s.sub("const CAM=[[","""// the floor under the camera as a slope, and the ceiling over it: on the stairs the camera is lifted over the treads behind him and kept under the ceiling
const slopeZ=(x,y)=>y<.35&&x<EX?max(FL,min(-NSTEP*RISE,-NSTEP*RISE+(y-.1)*RISE/STEP)):y<0?FL:x<TOP&&y<WELL?max(-NSTEP*RISE,(x-TOP)*RISE/STEP):0,lidZ=(x,y)=>y<YS-.1?FL+HT:y<.1&&x<EX+.1?.75:y<0?FL+HT:HT,
 fixZ=(x,y,z)=>min(lidZ(x,y)-.3,max(z,slopeZ(x,y)+(y<.4||x<TOP&&y<WELL?.62:0)));
const CAM=[[SX2+.34,.34,SX+.6,WELL-.36],[SX2+.32,YS-.4,EX-.32,.5],[CX0+.34,YE+.34,CX1-.34,YS-.34],[""")
    s.sub("y>=a[1]&&y<=a[3])&&!props.blocks(x,y,z)","y>=a[1]&&y<=a[3])&&fixZ(x,y,z)-z<1.25&&!props.blocks(x,y,z=fixZ(x,y,z))")
    s.sub("if(d[2]<-1e-4)dist=min(dist,(HT-.3-t[2])/-d[2]);","if(d[2]<-1e-4&&camZ>-.1)dist=min(dist,(HT-.55-t[2])/-d[2]);")
    s.sub("return {eye:[t[0]-d[0]*dist+sx,t[1]-d[1]*dist+sy,min(HT-.45,t[2]-d[2]*dist+.12+up)],","const ex=t[0]-d[0]*dist+sx,ey=t[1]-d[1]*dist+sy,lift=fixZ(ex,ey,t[2]-d[2]*dist+.12+up);return {eye:[ex,ey,min(HT-.55,lift)],")
    # --- what he does here, and when it starts, is told by the director (main.js)
    s.sub("const step=S&&!testing&&S.mission.here?S.mission.step():null;","const step=null;");s.sub("if(!testing&&(step||/[#&]next=/.test(location.hash)))reset();","")
    s.sub("if(state==='play'&&p.x<TOP-1.2&&p.y<WELL&&!p.job&&MODE.stairs)leaveFloor()}","if(state==='play'&&p.x<TOP-1.2&&p.y<WELL&&!p.job&&MODE.stairs)ENV.stairs()}")
    s.sub("on:()=>leaveFloor()}","on:()=>ENV.open207(),off:()=>ENV.is207()}")
    s.sub("if(!V||!on){m.style.opacity=0;return}","if(!V||!on||player.z<-.4||ENV.is207()){m.style.opacity=0;return}")
    s.sub("bakeShadows();\n","bakeShadows();G.length=GN.length=GF.length=0;\n")
    s.sub("for(int i=0;i<NL;i++){vec3 q=L[i].xyz-w;","for(int i=0;i<NL;i++){if(L[i].w<=0.)continue;vec3 q=L[i].xyz-w;")
    s.sub("const k=1+((l.c===COOL?3:.6)-1)*day;","const k=ENV.lampK(i,c.eye)*(1+((l.c===COOL?3:.6)-1)*day);")   # visual-places: day is 0..1 now (evening.js)
    s.sub("on?'Room 207 \\u00b7 '+d.toFixed(0)+' m':''","on&&!ENV.is207()?player.z<-.4?'Room 207 \\u00b7 up the stairs':'Room 207 \\u00b7 '+d.toFixed(0)+' m':''")
    s.t=s.t.replace("\\u00b7 second floor<span","\\u00b7 <i style=\"font-style:normal\" id=\"floor\">second floor</i><span")
    # down the stairs at last: no more guards, only the way out
    s.sub("// seconds of real time\n","const OUTSIDE={stairs:false,held:0,hint:()=>'',update(){},hud(dt){stepBark(dt);$('eye').style.opacity=0;$('clock').textContent=clockText()?' \\u00b7 '+clockText():'';$('goal').textContent=''}};\n// seconds of real time\n")
    handle(s,"tick,cast,world,GUARDS,say,CX0,SIDEY,SIDEW,SIDEH,LEAFS,LOW0,OUTSIDE,FL,ENG,CX1,OUTX,YE,OUTW,OUTH,DW:HW,solidAt:(x,y)=>!inA(x,y),LEAF,LEAFE,LEAFL,LEAFR,STAIRUP,STAND,CHECKPOINTS,hush,place,SPOTS,reset,get MODE(){return MODE},set MODE(v){MODE=v},NIGHT,AFTERNOON,props,chairA,chairB,sofaA,sofaB",('camYaw','camPitch','camD','camX','camY','camZ','fovK','camDrop'));return s
def room2(s):
    # --- the afternoon, and how it turns into night: ENV.hour is the time of day the room is lit for (main.js moves it)
    s.sub("const LIGHTS=`uniform vec4 L[NL];","const LIGHTS=`uniform vec3 amb;uniform vec4 L[NL];")
    s.sub("vec3(.17,.15,.15)*AMB","vec3(.17,.15,.15)*amb");s.sub("vec3(.16,.15,.18)*AMB","vec3(.16,.15,.18)*amb")
    s.sub("uniform vec3 chars[7];uniform sampler2D decor;uniform float tm;","uniform vec3 chars[7];uniform sampler2D decor;uniform float tm;uniform vec3 sky0,sky1,hillc;uniform float nightk,cloud;")
    s.sub("vec3 sky=mix(vec3(.05,.09,.20),vec3(.015,.03,.09),p.y);float mo=length((p-vec2(.68,.74))*vec2(1.7,2.1)/2.1);sky+=vec3(.9,.95,1.)*smoothstep(.035,.031,mo)+vec3(.25,.33,.5)*exp(-mo*16.);",
     "vec3 sky=mix(sky0,sky1,p.y);sky+=sky0*cloud*smoothstep(.42,.75,fbm(vec2(p.x*3.+tm*.02,p.y*5.)));float mo=length((p-vec2(.68,.74-.5*(1.-nightk)))*vec2(1.7,2.1)/2.1);sky+=nightk*(vec3(.9,.95,1.)*smoothstep(.035,.031,mo)+vec3(.25,.33,.5)*exp(-mo*16.));")
    s.sub("vec3 HC=vec3(.01,.02,.03);","vec3 HC=hillc;")      # the window's view (room/dorm.js westView) lit for the hour
    s.sub("const common=pr=>{gl.useProgram(pr.p);","const common=pr=>{gl.useProgram(pr.p);gl.uniform3fv(pr.u.amb,D.amb);")
    s.sub("gl.uniform1f(hallPr.u.tm,clock);","gl.uniform1f(hallPr.u.tm,clock);gl.uniform3fv(hallPr.u.sky0,D.sky0);gl.uniform3fv(hallPr.u.sky1,D.sky1);gl.uniform3fv(hallPr.u.hillc,D.hill);gl.uniform1f(hallPr.u.nightk,D.moon);gl.uniform1f(hallPr.u.cloud,D.cloud);")
    s.sub("lamps.forEach((l,i)=>{L.set([...l.p,l.i*(1+l.fl","const D=dayAt(ENV.hour);lamps.forEach((l0,i)=>{const l=D.lamp(l0);L.set([...l.p,l.i*(1+l.fl")
    s.sub("for(const g of glows){gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c);","for(const g of glows){const k=g.p[1]>RD-.4?1:D.lampsOn;if(k<.01)continue;gl.uniform3fv(glowPr.u.pos,g.p);gl.uniform1f(glowPr.u.size,g.r);gl.uniform3fv(glowPr.u.colr,g.c.map(v=>v*k));")
    s.sub("function draw(){",(HERE/'day.js').read_text()+"function draw(){")
    s.sub("if(S){S.boot({manual:true});const cur=","if(0){const cur=")
    # --- shadows from small depth pictures (roomshade.js)
    s.sub("float shd(vec3 w,vec3 lp){","""uniform highp sampler2DArrayShadow shc;uniform highp sampler2DShadow shs;uniform mat4 sunM;
float lampSh(int i,vec3 w,vec3 N){vec3 d=w-L[i].xyz;d+=N*(.012+.004*length(d));vec3 a=abs(d);float ma,f;vec2 st;
 if(a.x>=a.y&&a.x>=a.z){ma=a.x;st=d.yz;f=d.x>0.?0.:1.;}else if(a.y>=a.z){ma=a.y;st=d.xz;f=d.y>0.?2.:3.;}else{ma=a.z;st=d.xy;f=d.z>0.?4.:5.;}
 if(ma<.04)return 1.;float z=(12.04/11.96-.96/(11.96*(ma-.006)))*.5+.5,l=float((i-1)*6)+f;vec2 u=.5+.5*st/(ma*1.02);const float e=1.6/256.;
 return .25*(texture(shc,vec4(u+vec2(e,.4*e),l,z))+texture(shc,vec4(u+vec2(-.4*e,e),l,z))+texture(shc,vec4(u+vec2(-e,-.4*e),l,z))+texture(shc,vec4(u+vec2(.4*e,-e),l,z)));}
float sunSh(vec3 w,vec3 N){vec4 p=sunM*vec4(w+N*.012,1.);vec3 q=p.xyz/p.w*.5+.5;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99)return 0.;q.z-=.0006;const float e=1.1/512.;float s=0.;
 for(int i=0;i<3;i++)for(int j=0;j<3;j++)s+=texture(shs,vec3(q.xy+(vec2(i,j)-1.)*e*2.,q.z));return s/9.;}
float shd(vec3 w,vec3 lp){""")
    s.sub("for(int i=0;i<NO;i++){if(i==me||i==me+1)continue;vec3 a=(OB","for(int i=NA;i<NO;i++){if(i==me||i==me+1)continue;vec3 a=(OB")
    s.sub("a*=shd(w,L[i].xyz);","{a*=i==0?sunSh(w,N):lampSh(i,w,N);if(a>.002)a*=shd(w,L[i].xyz);}")
    s.sub("frag=vec4(0.);}');","frag=vec4(0.);}');\n"+(HERE/'roomshade.js').read_text())
    s.sub("gl.uniform3fv(pr.u.amb,D.amb);","gl.uniform3fv(pr.u.amb,D.amb);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D_ARRAY,cubeTex);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,sunTex);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(pr.u.shc,4);gl.uniform1i(pr.u.shs,5);gl.uniformMatrix4fv(pr.u.sunM,false,sunM);")
    s.sub("gl.viewport(0,0,cv.width,cv.height);gl.clearColor","sunShade(dayAt(ENV.hour).lamp(lamps[0]).p);gl.viewport(0,0,cv.width,cv.height);gl.clearColor")
    # --- he can sit down again, and the director (main.js) says what the door and the bed do
    s.sub("let to=sim&&sim.to;if(rise<1){","let to=sim&&sim.to;if(ENV.sit){ENV.sitting(dt,!!(f||r));f=r=0;to=null}else if(rise<1){")
    s.sub("if(rise>=1)collide(p,ox,oy);p.v=hypot(p.vx,p.vy);","if(rise>=1&&!ENV.sit)collide(p,ox,oy);if(!ENV.sit)p.v=hypot(p.vx,p.vy);")
    s.cut(" if(state==='play'){const home=onStep()==='bed',","\n// scene hand-off:"," ENV.tail(dt,!!g);keys.use=0}")
    s.sub("if(k===player)ENV.drawHero(gl,info.indices);else gl.drawElements(","if(k===player)ENV.drawHero(gl,info.indices);else if(ENV.mate<.999)ENV.drawHero(gl,info.indices,ENV.mate);else gl.drawElements(")
    s.sub("for(const k of chars){if(k===player&&ENV.hero<=.002)continue;","for(const k of chars){if((k===player?ENV.hero:ENV.mate)<=.002)continue;")
    s.sub("k.y+.09,t+.28],(NA+2*j)*6)});","k.y+.09,t+.28],(NA+2*j)*6);if(k!==player&&ENV.mate<.5)OBv.fill(0,(NA+2*j)*6,(NA+2*j+2)*6)});")
    s.sub("chars.flatMap(k=>[k.x,k.y,0])","chars.flatMap(k=>[k!==player&&ENV.mate<.5?99:k.x,k.y,0])")
    s.sub("gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});\n\n// ---------- shaders","gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});G.length=0;\n\n// ---------- shaders")
    handle(s,"tick,LEAF,reset,texting,STAND:[OX+STAND[0],STAND[1]],seatAt:[OX+SEAT[0],SEAT[1]],doorAt:[OX+DX,RD-.3],get rise(){return rise},set rise(v){rise=v}");return s
def classroom(read):
    s=Src('classroom',read('classroom/classroom.js'));common(s)
    s.cut("{const y0=-2.4,ya=-.2,xa=-3.5,xb=8,","\n// ---------- light ----------","{const ya=-.2,d0=DOORX-DOORW,d1=DOORX+DOORW;px(d0,1,ya,0,0,DOORH,13);px(d1,-1,ya,0,0,DOORH,13);pz(DOORH,d0,ya,d1,0,13);pz(.003,d0,ya,d1,.02,13)}\n")
    # the door that stands open against the room becomes a leaf of its own, turned to its shut place here (a quarter turn about its hinge)
    s.sub("const hx=DOORX+DOORW;box(","const hx=DOORX+DOORW,keep=G.length;box(")
    s.sub("px(hx-.048,-1,.33,.57,1.5,1.608,8,T(A.room));","px(hx-.048,-1,.33,.57,1.5,1.608,8,T(A.room));LEAF.push(...G.splice(keep));for(let i=0;i<LEAF.length;i+=9){const x=LEAF[i]-hx,y=LEAF[i+1],a=LEAF[i+3],b=LEAF[i+4];LEAF[i]=hx-y;LEAF[i+1]=x;LEAF[i+3]=-b;LEAF[i+4]=a}")
    s.sub("const G=[];let XF=null;","const G=[],LEAF=[];let XF=null;")
    s.sub("[DOORX-.3,-1.5,DOORX+.3,.5]","[DOORX-.3,.1,DOORX+.3,.5]")
    s.sub("CAMD=[DOORX-.26,-1.6,DOORX+.26,.45]","CAMD=[DOORX-.26,-.2,DOORX+.26,.45]")
    s.sub("inC=(x,y)=>CAM.some(","inC=(x,y,z=1.6)=>inC0(x,y,z)||ENV.inC(x,y,z),inC0=(x,y)=>CAM.some(")
    s.sub(";if(p.y<-.7)finish()}","}")
    s.sub("gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);gl.depthFunc(gl.LESS);","gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,hallCount);ENV.drawLeaves();gl.depthFunc(gl.LESS);")
    s.sub("const vis=solid(k,c.eye);","const vis=solid(k,c.eye)*(k===player?ENV.hero:1);")
    s.sub("const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);","const im=ENV.heroImage();atlasTex=ENV.heroAtlas(()=>tex(im));")
    s.sub("if(!testing)story();","G.length=0;ENV.story=story;")
    s.sub("(async()=>{const im=","function tick(dt){clock+=dt;for(const n of npcs)animate(n,dt)}\nENV.booting=(async()=>{const im=")
    return handle(s,"tick,LEAF,reset,DOORX,DOORW,DOORH,AISLE,YAW0")
def yard(read):
    inc=lambda t:re.sub(r'/\*#([\w.]+)\*/',lambda m:inc(read('courtyard/'+m.group(1))),t)
    s=Src('yard',inc(read('courtyard/courtyard.js')))
    got=s.cut('const heroVao=','const pose=new Float32Array(FS4)');s.sub('const pose=new Float32Array(FS4)','const heroVao=ENV.heroVao(()=>{'+got.rstrip()+'return heroVao});\nconst pose=new Float32Array(FS4)')
    s.sub('const b64=s=>{',"const b64=s=>{if(typeof s!=='string')return s;")
    s.sub("cv.addEventListener('pointerdown',e=>{","cv.addEventListener('pointerdown',e=>{if(!ENV.on())return;")
    s.cut('const dpr=min(devicePixelRatio||1,2);let w=','\n targets(w,hh);','const yk=min(1,sqrt(2.6e6/(cv.width*cv.height)))*ENV.sharp,w=cv.width*yk|0,hh=cv.height*yk|0;')
    s.sub('gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,hh);gl.useProgram(postPr.p)','gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(postPr.p)')
    s.sub("const im=new Image;im.src=DATA.atlas;await im.decode();atlasTex=tex(im);","const im=ENV.heroImage();atlasTex=ENV.heroAtlas(()=>tex(im));")
    # seen from indoors, everything on the house's side of its front doors is cut away (a slanted near plane), the shut doors with it
    s.sub("pj=persp(c.fov,asp,.15,240)","pj=ENV.behind?oblique(persp(c.fov,asp,.15,240),view,ENV.open[0]?.name==='school-west'?[-1,0,0,20.46]:[1,0,0,21.93]):persp(c.fov,asp,.15,240)")
    s.sub("function scenePass(","""function oblique(P,V,[a,b,c,d]){const n=[V[0]*a+V[4]*b+V[8]*c,V[1]*a+V[5]*b+V[9]*c,V[2]*a+V[6]*b+V[10]*c],C=[...n,d-n[0]*V[12]-n[1]*V[13]-n[2]*V[14]],k=2/(C[0]*sign(C[0])/P[0]+C[1]*sign(C[1])/P[5]-C[2]+C[3]*(1+P[10])/P[14]);P[2]=C[0]*k;P[6]=C[1]*k;P[10]=C[2]*k+1;P[14]=C[3]*k;return P}
function scenePass(""")
    s.sub("scenePass(vp,c,view,0,asp);","ENV.clip(gl,yk);scenePass(vp,c,view,0,asp);if(ENV.over)yardPortal(vp,ENV.open[0]);ENV.clip(gl,0);")
    s.sub("const fill=()=>", (Path(__file__).parent/'wing'/'yard-portal.js').read_text()+"\nconst fill=()=>")
    # in the Porsche: the opening's director holds the car in the quad until its camera has risen over it (main.js, crane)
    s.sub("if(state==='enter'&&CAR.state==='seated'&&CAR.t>1.5)state='leaving'","if(state==='enter'&&CAR.state==='seated'&&CAR.t>1.5&&!(ENV.stay&&ENV.stay()))state='leaving'")
    s.sub("for(const k of chars){if(near&&","for(const k of chars){if(k===player&&ENV.hero<=.002)continue;if(near&&")
    s.sub("const clearAt=(x,y,z)=>inC(x,y)","const clearAt=(x,y,z)=>inC0(x,y,z)||ENV.inC(x,y,z),inC0=(x,y,z)=>inC(x,y)")
    s.cut("if(window.Sign13&&Sign13.boot&&!testing){","\n // test hook: place the player","")
    s.sub("(async()=>{const im=","function tick(dt){clock+=dt}\nENV.booting=(async()=>{const im=")
    # Turn one west-wing ground-floor bay into the arched service entrance.
    # fix-school-2: the service door is in the wall on every day (shut and locked unless Eli is coming home at night), not a window by day and a door at night
    s.sub("gaps:[[-2.25,2.25]]", "gaps:[[-14.15,-12.45],[-2.25,2.25]]")
    s.sub("{mwin(ax,pos,dir,c,f.z,", "{if(ax==='x'&&pos===-QX&&c===-13.3&&j===0)return;mwin(ax,pos,dir,c,f.z,")
    s.sub("mwin(...W,0,5.5,", """if(ENV.schoolDay){
      $('goal').textContent='Cross to North Hall · '+hypot(p.x+22,p.y).toFixed(0)+' m';
      $('tip').style.opacity=0;
    }
    {
      mdoor(...W,-13.3,1.26,2.03);
      wallLantern(...W,-14.45,2.1);
      const B=onWall(...W,-13.3);
      B(0,.12,-.85,.85,0,.025,32);
      B(0,.25,-.98,.98,2.88,3.01,32);
      B(.01,.16,-.18,.18,2.65,2.88,32);
     }
     mwin(...W,0,5.5,""")
    # The yard renders into an offscreen target. Only the live doorway pixels
    # are transparent during composition with the interior behind it.
    s.sub("uniform float tm,fade,ex;", "uniform float tm,fade,ex,portal;")
    s.sub("void main(){vec3 c=texture(src,q).rgb+", "void main(){if(portal>.5&&texture(src,q).a<.05)discard;vec3 c=texture(src,q).rgb+")
    s.sub("gl.uniform1i(postPr.u.src,0);","gl.uniform1f(postPr.u.portal,ENV.over?1:0);gl.uniform1i(postPr.u.src,0);")
    s.sub("if(!unlocked&&state==='play'&&far<11)", "if(!ENV.home&&(!ENV.schoolDay||ENV.byCar)&&!unlocked&&state==='play'&&far<11)")
    s.sub("if(state==='play'){const near=far<1.35", """if(ENV.schoolDay&&!ENV.byCar){
      $('goal').textContent='Cross to North Hall · '+hypot(p.x+22,p.y).toFixed(0)+' m';
      $('tip').style.opacity=0;
    }else if(ENV.home){
      const gate=p.y< -18,front=hypot(p.x+22,p.y)<5;
      $('goal').textContent=CAR&&CAR.busy?'':gate?'Through the arch · '+hypot(p.x,p.y+21).toFixed(0)+' m':front?'Main doors · '+hypot(p.x+22,p.y).toFixed(0)+' m':'Service door · west wall · '+hypot(p.x+22,p.y+13.3).toFixed(0)+' m';
    }else if(state==='play'){const near=far<1.35""")
    s.t+='\nconst npcs=[];'
    return handle(s,"tick,reset,targets,RT,setHour,holdPaths,setWet,setHands,swing,seeThrough,floorAt,get CAMOCC(){return CAMOCC},CARS,carModel,staticShadows,get CAR(){return CAR},HOURS,get NOW(){return NOW}",('camYaw','camPitch','camD','camX','camY','camZ','fovK'))
