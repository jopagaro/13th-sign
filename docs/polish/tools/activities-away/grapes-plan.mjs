// node grapes-plan.mjs [on] → plan JSON for shoot-grapes.mjs: the last Cabernet on Taurus (step vineyard), Grant's ask to the Sterling '03.
// With "on" the address carries ?grapeRows=1 (the two new rows); without, the estate's own row across the road (the default).
const on=process.argv[2]==='on';
const through=`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<160;i++){await w(250);const C=window.Sign13Choices;if(C&&C.active){C.choose(0);continue}if(Sign13.dialogue&&Sign13.dialogue.active){Sign13.input.inject('advance');continue}if(i>6&&!W.busy&&!W.talking)break}return JSON.stringify({err:Sign13.flag('err.grapes'),busy:W.busy,prompt:W.prompt})})()`;
const put=(s,x,a)=>`(()=>{const e=W.eli;e.s=${s};e.x=${x};e.a=${a};e.v=0;e.go=null;return 'at '+${s}+','+${x}})()`;
const act=`(async()=>{await new Promise(r=>setTimeout(r,350));const p=W.prompt,f=W.act;if(!f)return 'no act ('+p+')';W.act=null;f();return 'did: '+p})()`;
const picks=`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const G=GRAPES,e=W.eli,out=[];for(let i=0;i<G.N;i++){if(G.SOUR.includes(i))continue;if(G.J.picked.filter(Boolean).length+Object.values(G.J.fly).length>=G.NEED)break;e.s=G.SS(i);e.x=G.EAISLE;e.v=0;e.a=-Math.PI/2*G.SG;await w(450);if(W.prompt==='Pick the bunch'&&W.act){const f=W.act;W.act=null;f();out.push(i)}await w(700)}return JSON.stringify({picked:out,inCrate:G.J.picked.filter(Boolean).length})})()`;
const plan={w:1280,h:720,q:on?'?grapeRows=1':'',
 pre:`(async()=>{await new Promise(r=>setTimeout(r,2500));return JSON.stringify({ph:W.ph,rows:GRAPES.ROWS,A:GRAPES.A})})()`,
 steps:[
  ["(()=>{beat('barn');objective('The barn');const g=W.grant,e=W.eli;e.sitting=null;e.s=g.s+1.1;e.x=g.x+1.0;e.a=Math.atan2(g.x-e.x,g.s-e.s);e.v=0;return JSON.stringify({beat:W.beat,g:[g.s,g.x]})})()",'1-table',1200],
  [act,'2-ask',1500],
  [through,'3-taken',3000],
  [put('GRAPES.SS(0)-1.5','GRAPES.EAISLE','0'),'4-row',2500],
  [picks,'5-picked',1200],
  ["(async()=>{const c=GRAPES.J.crate,e=W.eli;e.s=c[0]+.6;e.x=c[1];e.v=0;await new Promise(r=>setTimeout(r,500));const p=W.prompt;if(W.act){const f=W.act;W.act=null;f()}return 'crate: '+p+' carry '+GRAPES.J.carry})()",'6-crate',1500],
  ["(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<120&&W.grant.go;i++)await w(250);const g=W.grant,e=W.eli;e.s=g.s-1.2;e.x=g.x;e.a=0;e.v=0;await w(500);const p=W.prompt;if(W.act){const f=W.act;W.act=null;f()}return 'give: '+p+' g '+g.s.toFixed(1)+','+g.x.toFixed(1)})()",'7-give',1200],
  [through,'8-paid',2500]],
 post:`JSON.stringify({err:Sign13.flag('err.grapes'),inv:Sign13.flag('inv'),rep:Sign13.flag('rep.pts.altair'),time:Sign13.time.label(),step:Sign13.mission.step().id,grantSits:!!W.grant.sitting})`};
console.log(JSON.stringify(plan));
