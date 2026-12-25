// opening/lodgegate/lodgegate.js: Friday 10:50 PM, the quad to the Porsche (step 'courtyard'), as data. fun-escape, 24 Dec 2026.
// Mr. Briggs is doing his rounds with a torch, between North Hall's porch and the student car park, through the gatehouse arch:
//   'quad'  at the quad mouth of the arch, the torch up the centre path toward the armillary (3 s, looking from side to side)
//   then south through the arch to
//   'park'  just out in the car park, the torch across the east row of cars (6 s)
//   and back through the arch. One round is about 32 s. He walks at 1.3 m/s, a shade slower than Eli's walk.
// The way through: wait (the north half of the quad is never in his light), let him go into the arch, follow him at a distance, and peel off west
// into the arch's shadow by the wall as he comes out; the Porsche is at the far end of the west row. Running is heard inside 3.6 m.
// Being caught: writing/faculty-caught.json's lines for Mr. Briggs (the first time the whole exchange, then one line), and Eli walks back
// a few metres the way he came. Nothing is lost, nothing is counted against him.
// Used by escape.js (the page) and test.mjs (node). The positions are campus metres (docs/CAMPUS.md): the arch is x -1.75..1.75, y -18..-29.5.
(function(root){
'use strict';
const ROUTE=[
 {x:0,y:-16.8,wait:3,face:0,look:.42,tag:'quad'},
 {x:0,y:-24},
 {x:0,y:-32.5,wait:6,faceTo:[6,-40],look:.5,tag:'park'},
 {x:0,y:-24},
];
const GUARD={who:'briggs',id:'briggs',look:'briggs',name:'Mr. Briggs',x:0,y:-16.8,h:0,route:ROUTE,loop:'loop',walkSpeed:1.3};
// what he says to nobody (new lines, fun-escape; his voice from writing/faculty-caught.json: dry, short, tired)
const BARKS={
 notice:['Hm.','Somebody on my grass?','Who\u2019s that?'],
 heard:['Raccoons don\u2019t wear loafers.','I heard that.','That\u2019s not a raccoon.'],
 dismiss:['Raccoon. Big one.','Nothing. Good.','Wind.'],
 lost:['Fine. Footprints in the morning.'],search:['I reseeded that, whoever you are.'],
 seen:[],caught:[],backup:[]};
// caught (writing/faculty-caught.json, briggs.caught_eli and briggs.caught_anyone, word for word; the last two are new)
const FIRST=[['MR. BRIGGS','Nope.'],['ELI','I was just\u2014'],['MR. BRIGGS','Nope. Back the way you came.']];
const AGAIN=['Gate\u2019s locked. That\u2019s what the lock\u2019s for.','I don\u2019t care where you\u2019re going, son. I care that it\u2019s through my hedge.','Go on and run. I\u2019m not chasing you. I\u2019ll just tell her.','Same boy. Same arch. Back you go.','I\u2019ve got all night, son. Have you?'];
const caught=n=>n<=1?FIRST:[['MR. BRIGGS',AGAIN[(n-2)%AGAIN.length]]];
// on the way out: Eli sees him (new lines)
const INTRO=[['ELI','Mr. Briggs. With a torch. Between me and the car.'],['ELI','He has to turn around sometime.']];
const TIP='Keep out of the torch \u00b7 hedges, cars and the arch\u2019s shadow hide you \u00b7 running is loud';
const OBJECTIVE='Get to the Porsche, past Mr. Briggs \u00b7 Vera at the Lodge Gate, 11';
// the Porsche starting up, if he is still about (new line)
const ENGINE=['MR. BRIGGS','That\u2019s a Porsche. Not my gate. Not my problem.'];
// Eli is never walked back into North Hall's porch (its doorway would take him indoors)
const floor=(x,y)=>x< -17.4;
// after a catch Eli is walked back to somewhere off his round: not within 2.5 m of his path, and out of reach of his torch at every stop,
// whichever way he swings it there (qa-fix: put back on the centre path, he was caught again a few seconds later if he stood still)
const safe=(x,y,g)=>{const R=g.route||ROUTE,reach=(g.range||10)+2,half=(g.half||.38)+.3,wr=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
 for(let i=0;i<R.length;i++){const w=R[i],v=R[(i+1)%R.length],ex=v.x-w.x,ey=v.y-w.y,L=ex*ex+ey*ey||1,k=Math.max(0,Math.min(1,((x-w.x)*ex+(y-w.y)*ey)/L));
  if(Math.hypot(x-w.x-ex*k,y-w.y-ey*k)<2.5)return false;
  if(w.wait&&Math.hypot(x-w.x,y-w.y)<reach){const base=w.face!=null?w.face:w.faceTo?Math.atan2(w.faceTo[0]-w.x,w.faceTo[1]-w.y):0;if(Math.abs(wr(Math.atan2(x-w.x,y-w.y)-base))<half+(w.look||0))return false}}
 return true};
const LodgeGate={ROUTE,GUARD,BARKS,FIRST,AGAIN,caught,INTRO,TIP,OBJECTIVE,ENGINE,floor,safe,START:[-18.5,0],CAR:[-10.7,-47.1]};
root.LodgeGate=LodgeGate;if(typeof module!=='undefined'&&module.exports)module.exports=LodgeGate;
})(typeof window!=='undefined'?window:globalThis);
