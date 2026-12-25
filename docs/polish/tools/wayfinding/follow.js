// wayfinding: in-page follower for the headless walk. It walks only where Wayfind13's mark points (the next door or stair), and pushes through
// a doorway when the mark is at one (the next point is in the other scene). Needs QW (docs/polish/tools/qa-friday/walker.js).
window.QF={log:[],
 sideOf(){const W=Wayfind13.next(),G=Wayfind13.route();if(!W||!G)return null;const nx=G.next[W.w];if(nx===undefined||G.sc(nx)===active.name)return null;
  const X={qPorch:'out',hDoor:'out',qTower:'school-west',wIn:'school-west',qChapel:'chapel',cIn:'chapel',qLR:'longroom',lrIn:'longroom',qAth:'athletic',athIn:'athletic',qGreen:'back',hBack:'back',h207:'207',rIn:'207'}[W.w];
  const d=doorways.find(o=>o.name===X);if(!d)return null;const s=d.a.env===active?d.a:d.b.env===active?d.b:null;return s?{x:s.x,y:s.y,d}:null},
 async detour(x,y){const p=QW.p(),dx=x-p.x,dy=y-p.y,L=Math.hypot(dx,dy)||1;for(const s of [1,-1]){const q=[p.x-dy/L*2*s-dx/L*.8,p.y+dx/L*2*s-dy/L*.8];const r=await QW.walk(q[0],q[1],.5,null,5000);if(!/stuck/.test(r)){const r2=await QW.walk(x,y,.7,null,12000);if(!/stuck/.test(r2))return r2}}return 'stuck'},
 async through(){const s=this.sideOf();if(!s)return 'no door';const from=active.name;let r=await QW.walk(s.x,s.y,.35,p=>p.name!==from,9000);
  if(active.name!==from)return 'crossed '+r;const p=QW.p(),dx=s.x-p.x,dy=s.y-p.y,L=Math.hypot(dx,dy)||1;
  for(let k=0;k<3&&active.name===from;k++){if(s.d&&!s.d.isOpen)await QW.tap('KeyE');r=await QW.walk(s.x+dx/L*2.2,s.y+dy/L*2.2,.3,p=>p.name!==from,6000)}
  return active.name!==from?'crossed':'stuck at door '+r},
 async follow(ms=120000,onNew){const t0=Date.now();let last='',stuck=0;
  while(Date.now()-t0<ms){if((Sign13.busy&&!Sign13.dialogue.walking)||Sign13.cutscene.active){if(Sign13.dialogue.active&&!Sign13.dialogue.walking)Sign13.input.inject('advance');await QW.w(300);continue}
   const W=Wayfind13.next(),T=Wayfind13.target();if(!W||!T){await QW.w(300);if(Date.now()-t0>8000&&!W)return 'no mark';continue}
   const key=active.name+':'+W.w;if(key!==last){last=key;this.spin=0;this.log.push(key);if(onNew)await onNew(key)}
   if(W.w==='T'){const r=await QW.walk(W.at[0],W.at[1],Math.max(.5,(T.r||1.3)-.4),null,20000);return 'at target '+r}
   if(this.sideOf()){const p=QW.p();if(Math.hypot(W.at[0]-p.x,W.at[1]-p.y)>1.0){let r0=await QW.walk(W.at[0],W.at[1],.7,null,15000);if(/stuck/.test(r0))r0=await this.detour(W.at[0],W.at[1]);this.log.push('to '+W.w+' '+r0)}const r=await this.through();this.log.push(r);if(/stuck/.test(r)&&++stuck>2)return r;continue}
   this.spin=(this.spin||0)+1;if(this.spin>60)return 'spinning '+key;
   const sc=active.name,r=await QW.walk(W.at[0],W.at[1],.6,p=>{const w=Wayfind13.next();return !w||w.w!==W.w||p.name!==sc},20000);
   if(/stuck|timeout/.test(r)){this.log.push(key+' '+r);if(++stuck>4)return 'stuck '+key+' '+r}}
  return 'timeout'}};'QF'
