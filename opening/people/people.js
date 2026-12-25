// Eli on the men's body, moved by motion.js, for all scenes at once. One actor goes through the whole opening: the scenes move him as they always did, this file tells the actor
// where that is, and the actor fits steps, hands and head to it. Every clip is asked for by name, so a new motion.json / motion.bin changes how he walks and nothing here.
window.People=(()=>{let LIB=null,BODY=null,A=null,info=null,set=null,F={k:0,x:0,y:0,z:0},tag='',said=0,talk=null,hold=null,phone=null,seen=null;
 const rot=(k,x,y)=>{const c=Math.cos(k),s=Math.sin(k);return [c*x+s*y,c*y-s*x]},out={x:0,y:0,z:0,h:0,roll:0,pit:0},sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 // F: from the active scene's place to the actor's own. It changes at a doorway, so that for the actor the floor goes on and his feet know nothing of the door
 const to=(x,y,z)=>{const [a,b]=rot(F.k,x,y);return [a+F.x,b+F.y,z+F.z]},back=(x,y)=>rot(-F.k,x-F.x,y-F.y);
 // what a set puts on the graphics card is written down with the set, not with the scene that happened to make it
 function made(f,S){const own=S?S.own:[],W=WebGL2RenderingContext.prototype,was={};for(const n of MADE){was[n]=Object.getOwnPropertyDescriptor(GL,'create'+n);GL['create'+n]=function(){const o=W['create'+n].call(GL);own.push([n,o]);return o}}
  try{const r=f();if(!S)r.own=own;return r}finally{for(const n of MADE)if(was[n])Object.defineProperty(GL,'create'+n,was[n]);else delete GL['create'+n]}}
 const P={on:false,held:0,dark:false,worn:false,wear:0,night:null,tux:null,open:null,
  async load(D,z,unzip){info=D.eli.info;LIB=Motion.load(D.motion.info,(await unzip(z.mbin)).buffer);BODY=Motion.body(D.motion.body);
   const L=Object.values(info.looks)[0];
   A=Motion.actor(LIB,BODY,{seed:3,tall:L.tall,own:info.kind===4?'':'_b',ground:(x,y)=>{const [a,b]=back(x,y),e=active,p=e.scene.player;return F.z+(p.job?p.z:e.scene.gz(a,b))}});
   P.actor=A;P.on=true;P.data={info,bin:await unzip(z.ebin),morph:await unzip(z.emorph),anim:z.eanim?await unzip(z.eanim):new Uint8Array(0),atlas:D.eli.atlas};
   if(D.eli.night){const N=D.eli.night;P.night={info:N.info,bin:await unzip(z.nbin),morph:await unzip(z.nmorph),anim:P.data.anim,atlas:N.atlas}}
   if(D.eli.tux&&z.xbin){const N=D.eli.tux;P.tux={info:N.info,bin:await unzip(z.xbin),morph:await unzip(z.xmorph),anim:P.data.anim,atlas:N.atlas}}
   if(D.eli.open&&z.obin){const N=D.eli.open;P.open={info:N.info,bin:await unzip(z.obin),morph:await unzip(z.omorph),anim:P.data.anim,atlas:N.atlas}}
   const T={};for(const k of ['s','t'])T[k]={...D.cast[k],bin:await unzip(z[k+'bin']),anim:await unzip(z[k+'anim']),...(z[k+'morph']?{morph:await unzip(z[k+'morph'])}:{})};P.cast={school:T.s,teachers:T.t};
   if(window.Sign13)Sign13.on('line',(who,l)=>{said=/^eli/i.test(who)?performance.now():0;P.say(who,Math.min(2800,500+60*((l&&l.text)||'').length))})},
  // whoever speaks moves his mouth: the name in the script, the look it goes with (castkit/cast.py), and for how long
  AS:{tripp:'s08',brooks:'s14',fitz:'s06',gus:'s05',max:'s09',louis:'s13',jasper:'roommate',wes:'s07',nico:'s04',miles:'s10',owen:'s11',rhys:'s12',vera:'vera_uniform'},voice:null,talker:null,
  say(who,ms){const k=String(who).toLowerCase().replace(/^(mrs?\.|miss|coach|father) /,'');P.voice=k==='eli'?null:{k:P.AS[k]||k,n:k,till:performance.now()+ms}},
  lips(s){if(P.talker){P.talker.mouth=null;P.talker=null}const v=P.voice;if(!v)return;const t=performance.now();if(t>v.till){P.voice=null;return}const p=s.player,L=(s.npcs&&s.npcs.length?s.npcs:s.chars||[]).filter(q=>q&&!q.gone&&q!==p&&(q.as===v.k||q.as===v.n||q.id===v.k));if(!L.length)return;
   const q=L.reduce((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)<=Math.hypot(b.x-p.x,b.y-p.y)?a:b),w=t/1000;q.mouth=[.14+.42*Math.max(0,Math.sin(w*16.3)*Math.sin(w*5.1+1)),.32*Math.max(0,Math.sin(w*8.7)),.32*Math.max(0,Math.sin(w*7.3+2))];P.talker=q},
  // the meshes and pictures of everybody are made once for all scenes, and given back with the last scene that shows them
  sets:{},
  // his clothes: 0 by day (Eli_Day: Friday at school, Saturday after he changes at the Solarium, all Sunday and Monday, as the roads have him), 1 (or true) Friday's night out,
  // sleeves pushed up (Eli_Night, no watch: castkit/forge.py), from Friday evening to Saturday noon, slept in (eli-look, 24 Dec), 2 black tie (director.tux), 3 black tie with the bow tie off and the collar open (director.tux===3, Saturday after midnight: satend.js). All bodies have one skeleton, so only what is drawn changes
  dress(n){n=n===true?1:+n||0;P.wear=n;P.dark=n>=1;if(set&&set.wear)Object.assign(set,set.wear[Math.min(n,set.wear.length-1)]);
   // Charlie, in their room: out of his blazer by then
   const R=scenes.room,L=P.sets.s&&P.sets.s.info.looks,l=L&&L[n>=1?'charlie_night':'charlie'];if(R&&R.scene&&l)for(const q of R.scene.npcs||[])if(q.as==='charlie'){const {outfit,face,hairdo,tall}=l;Object.assign(q,{outfit,face,hairdo,tall})}},
  hooks(env){env.sets=[];env.peopleSet=(k,make)=>{env.sets.push(k);const s=P.sets[k]||(P.sets[k]=made(k==='e'&&P.night?()=>{const day=make(),was={...P.data},alt=[];for(const o of [P.night,P.tux,P.open]){if(!o)break;Object.assign(P.data,o);alt.push(make())}Object.assign(P.data,was);const of=q=>({info:q.info,vao:q.vao,part:q.part,src:q.src,tex:null});return Object.assign(day,{wear:[of(day),...alt.map(of)]})}:make));if(k==='e'){set=s;P.dress(P.wear)}return s};
   env.peopleTex=async(S,tex)=>{await (S.pic||(S.pic=(async()=>{const im=new Image;im.src=S.src;await im.decode();made(()=>{S.tex=tex(im)},S);S.src=null;for(const w of S.wear||[]){if(w.src===im.src){w.tex=S.tex;w.src=null;continue}const i2=new Image;i2.src=w.src;await i2.decode();made(()=>{w.tex=tex(i2)},S);w.src=null}if(S.wear)P.dress(P.wear)})()));return true};
   env.eliPose=m=>A.matrices(m);env.eliAt=()=>{const p=env.scene?env.scene.player:null;if(!A.S||!seen){Object.assign(out,p||{},{roll:0,pit:0});return out}let x,y,z=seen.z-F.z,h=seen.h-F.k;[x,y]=back(seen.x,seen.y);
     if(env!==active){const d=active.open.find(o=>o.other(active)===env);if(d){[x,y,z]=d.map(active,[x,y,z]);h+=d.turn(active)}else{x=p.x;y=p.y;z=p.z;h=p.h}}out.x=x;out.y=y;out.z=z;out.h=h;return out};
   env.drawEli=(gl,k,go,u)=>env.drawHero(gl,0,env.hero,u?()=>{go();env.phoneIn(gl,u)}:go);
   env.phoneIn=(gl,u)=>handset(env,gl,u);
   env.stairCap=(p,g,dt)=>{const v=Math.hypot(p.vx,p.vy);if(v<.2)return;const x=p.vx/v,y=p.vy/v,z=g(p.x,p.y);let d=9,up=0;for(let s=0;s<1.3;s+=.08){const q=g(p.x+x*s,p.y+y*s)-z;if(Math.abs(q)>.06){d=s;up=q>0;break}}if(d>1.25&&p.st<.2)return;
    const cap=up?Motion.STAIRS.up:Motion.STAIRS.down,top=Math.sqrt(cap*cap+2*6.5*Math.max(0,d-.3));if(v>top){p.vx*=top/v;p.vy*=top/v}}},
  release(env){for(const k of env.sets||[])if(!Object.values(scenes).some(e=>e!==env&&e.sets&&e.sets.includes(k))&&P.sets[k]){for(const [n,o] of P.sets[k].own)GL['delete'+n](o);delete P.sets[k]}},
  cross(d,from){const k=F.k-d.turn(from),m=d.map(from,[0,0,0]),[a,b]=rot(k,m[0],m[1]);F={k,x:F.x-a,y:F.y-b,z:F.z-m[2]}},
  reset(){F={k:0,x:0,y:0,z:0};tag=''},
  // which standing clip, and where he stands for it. Seated clips are placed by the spot he stands up to: the seat is behind it
  step(dt){const e=active,s=e.scene,p=s.player,n=e.name,dark=!director.day||director.lapse>.5&&!director.mon||!!director.sat&&!director.bt,wear=director.tux===3?(P.open?3:2):director.tux?2:dark?1:0;if(wear!==P.wear||!P.worn){P.worn=true;P.dress(wear)}let x=p.x,y=p.y,z=p.z,h=p.h,want=p.crouch||p.job&&p.job.kind!=='car'?'crouch':'idle',fade=.35,car=null;p.roll=p.pit=0;
   if(n==='classroom'&&p.seat>0){const k=sm(p.seat);x=p.x+Math.sin(p.h)*P.desk*k;y=p.y+Math.cos(p.h)*P.desk*k;if(!p.rise)want='sit';fade=.55}
   if(n==='room'){const down=e.sit&&director.seat>=1,k=down?director.seated:1-s.rise;if(k>0){x=s.STAND[0]+P.bed*(1);y=s.STAND[1];want=k>=(down?.999:.999)?'sitbed':'';
     if(down&&tag!=='down'&&k<1){tag='down';A.play('sitdown',{in:.12,rate:1.55,then:'sitbed'})}if(!down&&k<1&&tag!=='up'){tag='up';A.play('standup',{in:.12,out:.3,rate:1.75,then:'idle'})}}
    else if(tag==='up'||tag==='down'){tag=''}}
   if(n==='yard'&&s.CAR&&s.CAR.busy){
    car=s.CAR;
    if(car.state==='in'||car.state==='out'){
     const entering=car.state==='in',clip=entering?'carin':'carout';
     if(tag!==clip){tag=clip;seen=null;hold=A.play(clip,{in:entering?.28:.1,then:entering?'drive':'idle'})}
     hold.t=Math.max(0,car.t-dt);want='';
    }else if(car.state==='seated'){want='drive'}
   }else if(tag==='carin'||tag==='carout')tag='';
   if(want&&A.base!==want&&!A.busy)A.stand(want,fade);
   if(A.busy&&!car&&p.v>.45&&P.held<=0&&n!=='classroom')A.stop();
   // his telephone, at the height of his chest, for as long as the player has it open
   const tel=window.Sign13&&Sign13.phone.isOpen;if(tel&&!phone){phone=A.play('phone',{part:'upper',in:.3,out:.3});A.grip('r','phone')}else if(!tel&&phone){A.stop(phone);phone=null;A.grip('r',null)}
   // he moves his hands a little when he speaks, if he is on his feet
   const me=window.Sign13&&Sign13.dialogue.active&&said;if(me&&!talk&&want==='idle'&&!tel)talk=A.play('talk2',{part:'upper',in:.4,out:.5});else if(!me&&talk){A.stop(talk);talk=null}
   const w=said&&performance.now()-said<2600&&window.Sign13&&Sign13.dialogue.active?1:0,t=performance.now()/1000;p.mouth=w?[.18+.32*Math.max(0,Math.sin(t*17)*Math.sin(t*5.3+1)),.35*Math.max(0,Math.sin(t*9.1)),.35*Math.max(0,Math.sin(t*7.7+2))]:[0,0,0];
   // he looks at whoever is speaking to him (a glance now and then otherwise, and no idle fidgets while a conversation is on); the moves (systems/moves13.js) know where he is
   const sp=P.talker,on=!!(window.Sign13&&Sign13.dialogue.active);A.quiet=on;if(typeof MOVES13==='object'){MOVES13.player=p;MOVES13.eli=A}
   if(sp&&!car&&Math.hypot(sp.x-p.x,sp.y-p.y)<6){A.look(to(sp.x,sp.y,(sp.z||0)+1.58*(sp.tall||1)),.9);P.eyes=1}else if(P.eyes&&!on){P.eyes=0;A.look(null)}
   const [X,Y,Z]=to(x,y,z);A.update(dt,X,Y,Z,h+F.k);P.lips(s);seen={x:X,y:Y,z:Z,h:h+F.k}},
  desk:.54,bed:.02,
  // ---------- a door with his hand: the clip is joined where he reaches out, so it takes no longer than the door itself does. Running, or too far away, he goes through as before
  // knob: its place in the scene; h: the way he faces; go(): swings the door
  door(clip,knob,h,go){const e=active,s=e.scene,p=s.player,c=LIB.clips[clip],K=s.keys,run=()=>K.ShiftLeft||K.ShiftRight,[l,f]=c.handle,D=-f,at=[knob[0]-Math.sin(h)*D+Math.cos(h)*l,knob[1]-Math.cos(h)*D-Math.sin(h)*l],T=.75;
   if(run()||p.v>1.5||p.crouch||Math.hypot(at[0]-p.x,at[1]-p.y)>.75){go();return}
   const a=[p.x,p.y,p.h],from=c.start-.40,hd=A.play(clip,{in:.16,out:.25,from});P.held=T;let t=0,done=false;s.sim={f:0,r:0,run:0};
   const end=()=>{if(!done){done=true;go()}s.sim=null;P.held=0;P.tick=null};
   P.tick=dt=>{t+=dt;if(run()&&(K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.ArrowUp)){A.stop(hd);end();return}const k=sm(t/.32);p.x=a[0]+(at[0]-a[0])*k;p.y=a[1]+(at[1]-a[1])*k;p.h=a[2]+wrap(h-a[2])*k;p.vx=p.vy=0;p.v=0;if(!done&&t>=.40){done=true;go()}if(t>=T||active!==e)end()}}};
 // the silver handset, box by box, with the scene's own light on it; what glows on it is drawn bright
 let box=null;function handset(env,gl,u){if(!phone||!(phone.w>.5))return;const H=LIB.info.phone;if(!box)box=env.quiet(()=>{const V=new ArrayBuffer(36*32),f=new Float32Array(V),i8=new Int8Array(V),u8=new Uint8Array(V),Q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];let n=0;
   for(let a=0;a<3;a++)for(const g of [-1,1])for(const [b,c] of Q){const p=[0,0,0];p[a]=g/2;p[(a+1)%3]=b/2;p[(a+2)%3]=c/2;f.set(p,n*8);i8[n*32+12+a]=g*127;u8[n*32+24]=255;u8[n*32+28]=7;n++}
   const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);[[0,3,gl.FLOAT,0,0],[1,4,gl.BYTE,12,1],[2,2,gl.UNSIGNED_SHORT,16,1],[3,4,gl.UNSIGNED_BYTE,20,2],[4,4,gl.UNSIGNED_BYTE,24,1],[5,4,gl.UNSIGNED_BYTE,28,0]].forEach(([i,c,t,o,m])=>{gl.enableVertexAttribArray(i);m===2?gl.vertexAttribIPointer(i,c,t,32,o):gl.vertexAttribPointer(i,c,t,!!m,32,o)});return v});
  // in the hand bone's bind place: the box's own axes, then that bone's matrix does the rest
  const m=set.pose,hb=A.bone(23),B=new Float32Array(set.pose.length),M=r=>hb.subarray(r*4,r*4+4),sc=1/(BODY.scale||1.088);gl.bindVertexArray(box);gl.uniform1f(u.fem,0);
  for(const [c,z,col] of HANDSET){const at=[0,1,2].map(i=>H.at[i]+(H.axes[0][i]*c[0]+H.axes[1][i]*c[1]+H.axes[2][i]*c[2])*sc);for(let r=0;r<3;r++){const q=M(r);for(let j=0;j<3;j++)B[r*4+j]=(q[0]*H.axes[j][0]+q[1]*H.axes[j][1]+q[2]*H.axes[j][2])*z[j]*sc;B[r*4+3]=q[0]*at[0]+q[1]*at[1]+q[2]*at[2]+q[3]}
   gl.uniform4fv(u.B,B);gl.uniform3fv(u.shirt,col[2]>1?col.map(v=>v*(env.name==='yard'?4:14)):col);gl.drawArrays(gl.TRIANGLES,0,36)}gl.uniform4fv(u.B,m)}
 return P})();
