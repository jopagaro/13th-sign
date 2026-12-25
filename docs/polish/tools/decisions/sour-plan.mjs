// node sour-plan.mjs → plan for shoot.mjs: Taurus vineyard with the rows, Eli picks a sour bunch, Grant's "sour" line: where the talk camera sits
const through=`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<160;i++){await w(250);const C=window.Sign13Choices;if(C&&C.active){C.choose(0);continue}if(Sign13.dialogue&&Sign13.dialogue.active){Sign13.input.inject('advance');continue}if(i>6&&!W.busy&&!W.talking)break}return JSON.stringify({err:Sign13.flag('err.grapes')})})()`;
const act=`(async()=>{await new Promise(r=>setTimeout(r,350));const p=W.prompt,f=W.act;if(!f)return 'no act ('+p+')';W.act=null;f();return 'did: '+p})()`;
const camq=`JSON.stringify({cam:(window.__lastCam||null),e:[W.eli.s.toFixed(2),W.eli.x.toFixed(2)],g:[W.grant.s.toFixed(2),W.grant.x.toFixed(2)],talking:!!W.talking})`;
const hook=`(()=>{const w0=walkCam;walkCam=function(){const v=w0.apply(this,arguments);window.__lastCam=v&&v.pos?[v.pos[0].toFixed(2),v.pos[1].toFixed(2),(v.pos[2]-YZ).toFixed(2)]:null;return v};return 1})()`;
const plan={w:1280,h:720,
 pre:`(async()=>{await new Promise(r=>setTimeout(r,2500));return ${hook}})()`,
 steps:[
  ["(()=>{beat('barn');objective('The barn');const g=W.grant,e=W.eli;e.sitting=null;e.s=g.s+1.1;e.x=g.x+1.0;e.a=Math.atan2(g.x-e.x,g.s-e.s);e.v=0;return 1})()",'1',1200],
  [act,'2',1500],[through,'3',1500],
  ["(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<80&&(W.grant.go||!GRAPES.J.gAt);i++)await w(250);const G=GRAPES,e=W.eli;e.s=G.SS(2)-1.2;e.x=G.EAISLE;e.v=0;e.a=0;await w(2500);e.s=G.SS(2);e.a=-Math.PI/2*G.SG;await w(800);const p=W.prompt;if(W.act){const f=W.act;W.act=null;f()}await w(1800);return p+' '+"+camq+"})()",'sour-talk',200],
  ["(async()=>{await new Promise(r=>setTimeout(r,1200));return "+camq+"})()",'sour-talk2',200],
  [through,'after',800]],
 post:camq};
console.log(JSON.stringify(plan));
