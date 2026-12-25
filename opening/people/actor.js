// Eli on the men's body for the night pages (Altair, Siberia): the opening's actor (people.js) without the school. The scene moves him as it always did; this file tells
// motion.js where that is, and motion.js fits steps, hands and head to it. His own walk is B (own:'_b'); the other men keep walk A.
//   const E=EliActor(LIB,BODY,info,ground)      ground(x,y): the floor under a point of the scene that has him
//   each frame, once, after the scene has moved him: E.step(dt,player,{car,talking});   when he is drawn: E.pose(CROWD.e.pose)
//   a page with two scenes joined at a door calls E.cross(doorway,fromScene) when he goes through, so that for him the floor simply goes on
window.EliActor=(LIB,BODY,info,ground)=>{let F={k:0,x:0,y:0,z:0},tag='',hold=null,talk=null,said=0,heard=0,eyes=0;
 const rot=(k,x,y)=>{const c=Math.cos(k),s=Math.sin(k);return [c*x+s*y,c*y-s*x]},to=(x,y,z)=>{const [a,b]=rot(F.k,x,y);return [a+F.x,b+F.y,z+F.z]},back=(x,y)=>rot(-F.k,x-F.x,y-F.y);
 const L=Object.values(info.looks)[0],A=Motion.actor(LIB,BODY,{seed:3,tall:L.tall,own:info.kind===4?'':'_b',ground:(x,y)=>{const [a,b]=back(x,y);return F.z+ground(a,b)}});
 if(window.Sign13&&Sign13.on)Sign13.on('line',who=>{const me=/^eli/i.test(who||'');said=me?performance.now():0;if(!me&&who)heard=performance.now()});
 return {actor:A,
  cross(d,from){const k=F.k-d.turn(from),m=d.map(from,[0,0,0]),[a,b]=rot(k,m[0],m[1]);F={k,x:F.x-a,y:F.y-b,z:F.z-m[2]}},
  reset(){F={k:0,x:0,y:0,z:0};tag=''},
  pose(out){A.matrices(out)},
  // p: the player as the scene has him. car: an EnterCar he may be getting into or out of. talking: the scene has him speak
  step(dt,p,o={}){let want=p.crouch?'crouch':'idle';const car=o.car&&o.car.busy?o.car:null;p.roll=p.pit=0;
   if(car){if(car.state==='in'||car.state==='out'){const entering=car.state==='in',clip=entering?'carin':'carout';if(tag!==clip){tag=clip;hold=A.play(clip,{in:entering?.28:.1,then:entering?'drive':'idle'})}hold.t=Math.max(0,car.t-dt);want=''}
    else if(car.state==='seated')want='drive'}
   else if(tag==='carin'||tag==='carout'){tag='';if(A.base==='drive')A.stand('idle',.3)}
   if(want&&A.base!==want&&!A.busy)A.stand(want,.35);
   if(A.busy&&!car&&p.v>.45)A.stop();
   // he moves his hands a little when he speaks, if he is on his feet; his mouth moves while the line is his
   const dlg=window.Sign13&&Sign13.dialogue&&Sign13.dialogue.active,me=o.talking||dlg&&said&&performance.now()-said<6000;
   if(me&&!talk&&want==='idle')talk=A.play('talk2',{part:'upper',in:.4,out:.5});else if((!me||want!=='idle')&&talk){A.stop(talk);talk=null}
   const w=o.talking||said&&performance.now()-said<2600&&dlg,t=performance.now()/1000;p.mouth=w?[.18+.32*Math.max(0,Math.sin(t*17)*Math.sin(t*5.3+1)),.35*Math.max(0,Math.sin(t*9.1)),.35*Math.max(0,Math.sin(t*7.7+2))]:[0,0,0];
   // he looks at the one talking to him (the nearest in front while somebody else has the line), and does not fidget while a conversation is on
   A.quiet=!!dlg;if(typeof MOVES13==='object'){MOVES13.player=p;MOVES13.eli=A}let sp=null;
   if(dlg&&!car&&heard&&performance.now()-heard<9000&&typeof chars!=='undefined'){let b=4;for(const c of chars){if(!c||c===p||c.gone)continue;const dx=c.x-p.x,dy=c.y-p.y,d=Math.hypot(dx,dy);if(d<b&&dx*Math.sin(p.h)+dy*Math.cos(p.h)>-.3*d){b=d;sp=c}}}
   if(sp){A.look(to(sp.x,sp.y,(sp.z||0)+1.58*(sp.tall||1)),.85);eyes=1}else if(eyes){eyes=0;A.look(null)}
   const [X,Y,Z]=to(p.x,p.y,p.z||0);A.update(dt,X,Y,Z,p.h+F.k)}}};
