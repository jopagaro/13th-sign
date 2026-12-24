// w3-people overlap sweep, put in a Motion page: __ovRun(seconds, dt, spaceEvery) steps update() by hand (no drawing), and every frame tests each person
// (a 0.25 m capsule at their real x,y) against every other person and Eli, and against the furniture boxes (BOXES, which carry Eli's 0.2 m padding: the real
// box is 0.2 m smaller). Seated people are left out of the furniture test (they sit at the table on purpose) and pairs who both sit are tested at 0.2 m.
// Returns rows {a,b,kind,depth (m),dur (s),t0 (s),step} for every contact deeper than 1 cm, worst first.
window.__ovRun=(T,dt=1/30,spaceEvery=1.1,R=.25)=>{const P=typeof chars!=='undefined'?chars:[player,...npcs],nm=c=>c===player?'Eli':(c.name||c.who||c.key||c.id||(typeof who!=='undefined'&&Object.keys(who).find(k=>who[k]===c))||('#'+P.indexOf(c)));
 const box=(typeof BOXES!=='undefined'?BOXES:[]).map(b=>[b[0]+.2,b[1]+.2,b[2]-.2,b[3]-.2]),hit={},on={};let t=0,sp=0;const st=()=>typeof step!=='undefined'?step:'';
 const sit=c=>!!(c.seated||c.sitting||/sit|stool|dine/.test(c.clip||''));
 const prev=new Map(),spd=c=>{const p=prev.get(c);return p?Math.hypot(c.x-p[0],c.y-p[1])/dt:0};
 const rec=(k,a,b,kind,d,A,B)=>{const h=hit[k]||(hit[k]={a,b,kind,depth:0,dur:0,t0:+t.toFixed(2),step:st(),at:null,mdepth:0,mdur:0,pos:null});if(d>h.depth){h.depth=d;h.at=+t.toFixed(2);h.pos=[A.x,A.y,B?B.x:null,B?B.y:null].map(v=>v==null?v:+v.toFixed(2))}h.dur+=dt;const mv=Math.max(spd(A),B?spd(B):0)>.15;if(mv){h.mdur+=dt;if(d>h.mdepth)h.mdepth=d}on[k]=1};
 const keyP=()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' '}));dispatchEvent(new KeyboardEvent('keyup',{code:'Space',key:' '}))};
 const S13=window.Sign13;
 for(;t<T;t+=dt){if(spaceEvery&&(t%spaceEvery)<dt)keyP();try{update(dt);if(S13&&S13.tick)S13.tick(dt*1000)}catch(e){return 'ERR '+e.message+' at '+t}
  const L=P.filter(c=>!c.off&&!c.hidden&&c.x!==undefined&&(c===player||!(typeof HIDE!=='undefined'&&HIDE.has&&HIDE.has(c))));
  for(let i=0;i<L.length;i++){const a=L[i];for(let j=i+1;j<L.length;j++){const b=L[j];if(Math.abs((a.z||0)-(b.z||0))>1)continue;const r=sit(a)&&sit(b)?.2:R,d=2*r-Math.hypot(a.x-b.x,a.y-b.y);if(d>.01)rec(nm(a)+'|'+nm(b),nm(a),nm(b),sit(a)||sit(b)?'person-seated':'person',d,a,b)}
   if(!sit(a)&&(a.z||0)<1)for(let k=0;k<box.length;k++){const q=box[k];const dx=Math.max(q[0]-a.x,0,a.x-q[2]),dy=Math.max(q[1]-a.y,0,a.y-q[3]),inside=dx===0&&dy===0,d=inside?R+Math.min(a.x-q[0],q[2]-a.x,a.y-q[1],q[3]-a.y):R-Math.hypot(dx,dy);if(d>.01)rec(nm(a)+'|box'+k,nm(a),'box'+k+' ['+q.map(v=>v.toFixed(2))+']','furniture',d,a,null)}}
  for(const c of L)prev.set(c,[c.x,c.y]);if(window.__ovTrackOn)(window.__ovTrack||(window.__ovTrack=[])).push(L.map(c=>[nm(c),+c.x.toFixed(3),+c.y.toFixed(3),+(c.z||0).toFixed(2),sit(c)?1:0]))}
 return Object.values(hit).sort((x,y)=>y.depth*Math.min(y.dur,3)-x.depth*Math.min(x.dur,3)).map(h=>({...h,depth:+h.depth.toFixed(3),dur:+h.dur.toFixed(2),mdepth:+h.mdepth.toFixed(3),mdur:+h.mdur.toFixed(2)}))};
1
