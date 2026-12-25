// ---------- the way there (wayfinding, 24 Dec 2026): Friday's free time always says where the next thing is, and how to get to it ----------
// The user, playing Friday: "i cant find a chem room and the running around campus is a bit confusing". So, while Friday's free time is open (systems/play13.js,
// the 'fri-afternoon' window of systems/minigames/weekend.js), one thing is "next", in this order: a class or dinner on now (its main slot); Miss Sinclair's
// essay while the library errand is the story's (opening/afternoon.js), until he is in the library (its own marks take over there); a class starting within
// 15 minutes; an errand he has taken (its next step); after house time Charlie in 207 (his note); once free time is over, Room 207. For that thing:
//  - the objective names the place and the floor ("Chemistry at 3:45 · Room 10, Main, third floor"), and a line under it says the way from where he is,
//    door by door ("Across the quad and in at the tower door, up the stairs to the top, along to the bay");
//  - a soft gold ring on the floor at the next door or stair on the route (never through a wall: it is the next point on a hand-laid route of doors, stairs
//    and corners), a small chevron over it with the name, the floor and the distance; when the point is off the screen, a faint arrow at the edge instead;
//  - a class's door before its bell: "Wait for the bell" (E) lets the minutes go and starts the class (at 3:30 Room 10 was shut until 3:45);
//  - the phone's Map, at the school, is a plan of the campus: you are here, and the next thing, with building and floor (systems/phone13.js asks openPlan/phoneMap).
// Places are each scene's own frame: the quad and Main (with the chapel, the Long Room and the Athletic Building) in the campus frame (docs/CAMPUS.md),
// North Hall in the hall's frame (opening/lobby.js, dorm), 207 in the room's. Nothing here moves the story: no step, door, time or beat changes.
{const WF=window.Wayfind13={},WPI=Math.PI;
 // ---- the route: [scene, x, y, z, name]. Doors are just inside each side; stairs at the foot, the landings and the top
 const WN={
  // the quad, the car park, the track to the Athletic Building
  // the quad's own paths (its hedges keep him to them): either side of the sphere's plinth, the walks along the north and south ranges, the cloister's arches
  qPk1:['yard',-2.5,-31,0,'The car park'],qPk2:['yard',-2.5,-42.4,0,'The car park'],qPk3:['yard',-2.5,-52,0,'The car park'],   // its middle lane, clear of the parked cars
  qRN:['yard',0,2.8,0,'Round the armillary'],qRS:['yard',0,-2.8,0,'Round the armillary'],qPE:['yard',-17,0,0,'The cross walk'],
  qNN:['yard',0,18,0,'The north walk'],qNE:['yard',10,18,0,'The north walk'],qNW:['yard',-19,18,0,'The north walk'],qCE:['yard',10,21,0,'The cloister'],qCW:['yard',-19.5,21,0,'The cloister'],
  qSS:['yard',0,-17.6,0,'The south walk'],qSE:['yard',11,-17.6,0,'The south walk'],qSW:['yard',-19.3,-16.2,0,'The south walk'],
  qEN:['yard',17.6,3.6,0,'The east walk'],qEN2:['yard',16.5,17,0,'The east walk'],qES:['yard',17.6,-3.6,0,'The east walk'],qES2:['yard',16.5,-16.5,0,'The east walk'],
  qPorch:['yard',-20.3,0,0,'North Hall porch'],qGreen:['yard',-20.9,-17.6,0,'The green door'],qTower:['yard',19.0,0,0,'Tower door'],qChapel:['yard',11,22.3,0,'Chapel door'],
  qLR:['yard',-20.6,22.3,0,'Long Room door'],qCarrow:['yard',11,-18.7,0,'Carrow\u2019s door'],qArchN:['yard',0,-18.6,0,'Gatehouse arch'],qArchS:['yard',0,-29.3,0,'Car park'],
  qParkW:['yard',-13.9,-42.4,0,'West side door'],qTrack:['yard',-29.4,-42.6,0,'To the Athletic Building'],qAth:['yard',-38.9,-45,0,'Athletic Building'],qGate:['yard',0,-53.6,0,'Lodge Gate'],
  // Main: the stair hall, the tower stair, the third floor; the Great Hall; the library and its gallery
  wIn:['wing',21.8,0,.3,'Stair hall'],wMid:['wing',27.1,-1.2,.3,'Stair hall'],wFoot:['wing',22.2,-3.05,.3,'Stair hall'],wSE:['wing',27.65,-3.05,3.25,'Stairs up'],
  wNE:['wing',27.65,3.0,6.19,'Stairs up'],wTop:['wing',23.6,3.05,8.1,'Third floor'],w3Arch:['wing',23.4,5.55,8.1,'Corridor'],w3Bay:['wing',30.3,5.0,8.1,'The bay'],
  w3R12:['wing',29.06,6.05,8.1,'Room 12'],wGHo:['wing',24.7,3.0,.3,'Great Hall doors'],wGHi:['wing',24.7,5.7,.3,'Great Hall'],wLibO:['wing',27.65,-2.95,.3,'Library doors'],
  wLibI:['wing',27.65,-5.6,.3,'Library'],wLibS:['wing',24.45,-18.5,.3,'Gallery stair'],wLibS2:['wing',25.1,-19.0,.48,'Gallery stair'],wLibT:['wing',30.4,-19.0,3.9,'Gallery'],wGal:['wing',32.1,-18.7,3.9,'Gallery'],
  // the chapel and its loft stair, the loft's door into the Long Room; the Long Room's own stair from the cloister's west door
  cIn:['wing',11,24.95,0,'Chapel'],cFoot:['wing',12.9,24.62,0,'Loft stair'],cTop:['wing',20.85,24.62,4.9,'Organ loft'],cLoftE:['wing',20.85,23.35,4.9,'Organ loft'],
  cLoftW:['wing',10.4,23.35,4.9,'Organ loft'],cLoftN:['wing',10.4,27.2,4.9,'Loft door'],cLRd:['wing',9.05,27.2,4.9,'Long Room door'],lrE:['wing',7.4,27.0,5.2,'Long Room'],lrW:['wing',-15.2,24.6,4.9,'Long Room'],
  lrScr:['wing',-17.2,22.6,4.9,'Screens passage'],lrTop:['wing',-18.2,22.9,4.9,'Long Room'],lrF2:['wing',-19.6,24.3,4.9,'Stair'],lrLand:['wing',-19.6,28.9,2.45,'Landing'],
  lrF1:['wing',-20.9,28.9,2.45,'Landing'],lrIn:['wing',-20.9,24.6,0,'Long Room stair'],
  // the Athletic Building: the lobby, the gym's door
  athIn:['wing',-41.5,-45,0,'Lobby'],athGym:['wing',-43.5,-48.9,0,'Gym door'],athGymIn:['wing',-43.5,-51.4,0,'The gym'],
  // North Hall (the hall's frame): the lobby at the front doors, the stairs up to the half landing and the corridor; the back stair from the green door
  hDoor:['hall',-6.35,-11.0,-3.06,'Front doors'],hFoot:['hall',-6.35,-3.2,-3.06,'Stairs up'],hLand:['hall',-6.3,1.1,-1.53,'Half landing'],hTop:['hall',-2.1,1.5,0,'Second floor'],
  hCorr:['hall',0,3.6,0,'Corridor'],hCommon:['hall',0,25,0,'Common room'],h207:['hall',.75,32.5,0,'Room 207'],hCorrS:['hall',0,38.2,0,'Corridor'],
  hBackT:['hall',-2.7,38.2,0,'Back stair'],hBack:['hall',-8.55,38.2,-3.06,'Back stair'],
  // Room 207
  rIn:['room',4.1,4.75,0,'Room 207']};
 const WQ=['qPorch','qGreen','qTower','qChapel','qLR','qCarrow','qArchN'];                         // the quad is open ground: each of its doors sees the others
 const WQMID=new Set(['qPk1','qPk2','qPk3','qRN','qRS','qPE','qNN','qNE','qNW','qCE','qCW','qSS','qSE','qSW','qEN','qEN2','qES','qES2']);
 // each one checked against the quad's hedges, walls and trees (WF.check): no line crosses them
 const WE=[['qPorch','qPE'],['qPE','qRN'],['qPE','qRS'],['qRN','qTower'],['qRS','qTower'],['qRN','qNN'],['qNN','qNE'],['qNE','qCE'],['qCE','qChapel'],['qNN','qNW'],['qNW','qCW'],['qCW','qLR'],
  ['qRS','qSS'],['qSS','qArchN'],['qSS','qSE'],['qSE','qCarrow'],['qSS','qSW'],['qSW','qGreen'],['qTower','qEN'],['qEN','qEN2'],['qEN2','qNE'],['qTower','qES'],['qES','qES2'],['qES2','qSE']];
 WE.push(['qArchN','qArchS'],['qArchS','qPk1'],['qPk1','qPk2'],['qPk2','qParkW'],['qPk2','qPk3'],['qPk3','qGate'],['qParkW','qTrack'],['qTrack','qAth'],
  ['wIn','wFoot'],['wIn','wMid'],['wIn','wGHo'],['wMid','wGHo'],['wMid','wLibO'],['wGHo','wGHi'],['wLibO','wLibI'],['wLibI','wLibS'],['wLibS','wLibS2'],['wLibS2','wLibT'],['wLibT','wGal'],
  ['wFoot','wSE'],['wSE','wNE'],['wNE','wTop'],['wTop','w3Arch'],['w3Arch','w3R12'],['w3Arch','w3Bay'],['w3R12','w3Bay'],
  ['cIn','cFoot'],['cFoot','cTop'],['cTop','cLoftE'],['cLoftE','cLoftW'],['cLoftW','cLoftN'],['cLoftN','cLRd'],['cLRd','lrE'],['lrE','lrW'],['lrW','lrScr'],['lrScr','lrTop'],['lrTop','lrF2'],['lrF2','lrLand'],['lrLand','lrF1'],['lrF1','lrIn'],
  ['athIn','athGym'],['athGym','athGymIn'],
  ['hDoor','hFoot'],['hFoot','hLand'],['hLand','hTop'],['hTop','hCorr'],['hCorr','hCommon'],['hCommon','h207'],['h207','hCorrS'],['hCorrS','hBackT'],['hBackT','hBack']);
 // doors between scenes, each only while it is joined (the doorway exists); the green door once Theo has shown it, the Long Room's loft door is in one scene
 const WX=[['qPorch','hDoor','out'],['qTower','wIn','school-west'],['qChapel','cIn','chapel'],['qLR','lrIn','longroom'],['qAth','athIn','athletic'],['qGreen','hBack','back'],['h207','rIn','207']];
 // what the way is called, going from one point to the next (the line under the objective)
 const WAY={'qTower>wIn':'in at the tower door','wIn>qTower':'out to the quad','qChapel>cIn':'in at the chapel door','cIn>qChapel':'out to the cloister',
  'qLR>lrIn':'in at the cloister\u2019s west door','lrIn>qLR':'out to the cloister','qAth>athIn':'in at its front door','athIn>qAth':'out to the track',
  'qPorch>hDoor':'in at North Hall\u2019s porch','hDoor>qPorch':'out of the porch','qGreen>hBack':'in at the green door','hBack>qGreen':'out of the green door',
  'qArchN>qArchS':'through the gatehouse arch','qArchS>qArchN':'back through the arch to the quad','qParkW>qTrack':'out of the car park\u2019s west door','qTrack>qAth':'along the track to the Athletic Building',
  'wFoot>wSE':'up the stairs to the top','wTop>wNE':'down the stairs','w3Arch>w3Bay':'along to the bay','w3Arch>w3R12':'along the corridor','w3Bay>w3Arch':'along the corridor to the stairs',
  'wGHo>wGHi':'through the double doors','wGHi>wGHo':'out to the stair hall','wLibO>wLibI':'through the library doors','wLibI>wLibO':'out of the library','wLibS>wLibS2':'up the gallery stair','wLibT>wLibS2':'down the gallery stair',
  'cFoot>cTop':'up the loft stair','cTop>cFoot':'down the loft stair','cLoftN>cLRd':'through the loft door into the Long Room','cLRd>cLoftN':'through the door to the organ loft',
  'lrIn>lrF1':'up the stair','lrF2>lrTop':'into the Long Room','lrTop>lrF2':'down the stair','lrF1>lrIn':'down to the cloister door',
  'athIn>athGym':'through the lobby to the gym','hFoot>hLand':'up the stairs','hLand>hFoot':'down to the front doors','hTop>hLand':'down the stairs','hCorr>hCommon':'along the corridor',
  'hBack>hBackT':'up the back stair','hBackT>hBack':'down the back stair','h207>rIn':'into 207','rIn>h207':'out into the corridor'};
 const WQUAD={qPorch:'North Hall\u2019s porch',qGreen:'the green door',qTower:'the tower door',qChapel:'the chapel door',qLR:'the cloister\u2019s west door',qCarrow:'Carrow\u2019s door',qArchN:'the gatehouse arch'};
 // ---- the next thing
 const WDAY=1440,wNow=()=>((($S.time.get()%WDAY)+WDAY)%WDAY),whm=t=>{const [h,m]=String(t).split(':').map(Number);return h*60+(m||0)},wP=()=>window.Play13;
 const wFri=()=>{const P=wP(),w=P&&P.current&&P.current();return w&&w.id==='fri-afternoon'&&stp()==='hall'?w:null};
 // the classes' rooms: where on the route each ends, how it is named (UI words), and its floor (level 0 ground, 1 the floor above, 2 the third floor)
 const WPL={'class-chemistry':[{via:['w3Bay'],short:'Room 10',where:'Room 10, Main, third floor',last:'Room 10 is in the bay off the corridor'}],
  'class-art':[{via:['lrE'],short:'The easels',where:'the Long Room, over the cloister',last:'the easels are under the oriel'}],
  'class-english':[{via:['w3R12'],short:'Room 12',where:'Room 12, Main, third floor',last:'Room 12 is along the corridor'},{via:['lrW','lrE'],short:'Prep',where:'the Long Room, over the cloister',last:'prep is at the long tables'}],
  'games-dodgeball':[{via:['athGymIn'],short:'The gym',where:'the gym, the Athletic Building',last:'through the gym\u2019s door'}],
  'dinner':[{via:['wGHi'],short:'Great Hall',where:'the Great Hall, Main, ground floor',last:'Charlie has kept a place'}]};
 const R207={sc:'hall',at:[1.6,32.5,0],via:['h207'],short:'Room 207',where:'North Hall, second floor',last:'207 is down the corridor on the right'};
 const wAct=(a,i,s)=>{const x=a.slots[i],q=(WPL[a.id]||[])[i]||(WPL[a.id]||[])[0]||{},p=x.place;if(!p)return null;
  return {sc:p.scene,at:[p.at[0],p.at[1],p.z||0],r:p.r||1.3,via:q.via,short:q.short||a.title,where:q.where||a.where||'',last:q.last,title:a.title,plan:a.plan,act:a.id,slot:i,from:whm(x.from),s}};
 function wTarget(){const P=wP(),w=wFri();if(!P||!w)return null;
  if(P.ending())return Object.assign({kind:'end',title:'Room 207'},R207);
  const t=wNow(),E=window.Errands13,AF=window.Afternoon;let soon=null,on=null;
  for(const a of P.acts){if(!a.slots||!a.windows.includes(w.id))continue;a.slots.forEach((x,i)=>{if(x.extra)return;const f=whm(x.from),u=whm(x.until);
   if(t>=f&&t<u&&P.can(a,i)){if(!on||f>on.from)on=wAct(a,i,'on')}
   else if(f>t&&f-t<=15&&!$S.flag('play.done.'+a.id+'.'+w.id+'.'+i)&&(!soon||f<soon.from))soon=wAct(a,i,'soon')})}
  if(on)return Object.assign({kind:'class'},on);
  // Miss Sinclair's essay, while the story has him after it: to the library's doors; inside, afternoon.js marks the desk, the back, shelf 822
  if(AF&&AF.said&&AF.said('lib-errand')&&!$S.flag('lib.book')&&!AF.out){const p=active&&active.scene&&active.scene.player,W=at('wing'),inLib=active===scenes.wing&&p&&W&&W.LIB&&W.LIB.inLib&&W.LIB.inLib(p.x,p.y,p.z);
   if(!inLib)return {kind:'story',sc:'wing',at:[27.65,-6.2,.3],r:1.2,via:['wLibI'],short:'Library',where:'Main, ground floor',keepText:1}}
  if(soon)return Object.assign({kind:'class'},soon);
  if(E&&E.list){for(const id of ['pizza','library-phone','shirts']){if(E.state(id)!=='taken')continue;const e=E.list.find(o=>o.id===id),st=e&&e.steps[E.step(id)];if(!st)continue;
   if(st.kind==='give'&&st.who){const g=wWho(st.who,st.scene||(e.giver&&e.giver.scene));if(g)return {kind:'errand',title:e.title,sc:g.sc,at:g.at,r:1.4,short:st.label||e.title,where:st.where||'',moving:1}}
   else if(st.at){const PZ=id==='pizza'&&wP().PIZZA;return {kind:'errand',title:e.title,sc:st.scene,at:PZ?[PZ[0],PZ[1],0]:[st.at[0],st.at[1],st.z||0],r:st.r||1.3,short:st.short||st.label,where:st.where||'',via:id==='library-phone'?['wGal']:null}}}}
  if(t>=21*60+30&&!$S.flag('note.asked'))return Object.assign({kind:'note',title:'Charlie, in 207'},R207);
  return null}
 // where somebody is now (a giver who walks about): the quad's people (afternoon.js), North Hall's (Adrian)
 function wWho(who,sc){const K=String(who).toUpperCase();if(sc==='hall'){const H=at('hall'),n=H&&(H.npcs||[]).concat(H.chars||[]).find(c=>c&&!c.gone&&String(c.who||'').toUpperCase()===K);return n?{sc:'hall',at:[n.x,n.y,n.z||0]}:null}
  const Q=window.Afternoon&&Afternoon.people,n=Q&&Q[K];return n&&!n.gone?{sc:'yard',at:[n.x,n.y,0]}:null}
 // ---- the route to it: Dijkstra from the thing back over the doors and stairs that are open now
 const wPt=id=>{const n=WN[id];return [n[1],n[2],n[3]]},wD3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],(a[2]-b[2])*1.5);
 const wJoined=name=>typeof doorways!=='undefined'&&doorways.some(d=>d.name===name)&&(name!=='back'||!!$S.flag('shortcut.back'));
 let wG=null;
 function wRoute(T){const adj={};const link=(a,b,c)=>{(adj[a]=adj[a]||[]).push([b,c]);(adj[b]=adj[b]||[]).push([a,c])};
  for(const [a,b] of WE)link(a,b,wD3(wPt(a),wPt(b)));for(const [a,b,name] of WX)if(wJoined(name))link(a,b,1.5);
  // the thing hangs on its own points of the route (or the nearest two in its scene)
  let via=(T.via||[]).filter(id=>WN[id]);if(!via.length)via=Object.keys(WN).filter(id=>WN[id][0]===T.sc).sort((a,b)=>wD3(wPt(a),T.at)-wD3(wPt(b),T.at)).slice(0,T.sc==='yard'?3:2);
  for(const id of via)link('T',id,wD3(wPt(id),T.at));
  const dist={T:0},next={},open=['T'],done=new Set();
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(dist[open[i]]<dist[open[bi]])bi=i;const u=open.splice(bi,1)[0];if(done.has(u))continue;done.add(u);
   for(const [v,c] of adj[u]||[]){const d=dist[u]+c;if(dist[v]===undefined||d<dist[v]){dist[v]=d;next[v]=u;open.push(v)}}}
  return {T,dist,next,adj,at:id=>id==='T'?T.at:wPt(id),sc:id=>id==='T'?T.sc:WN[id][0]}}
 // the nearest stretch of the route to him (heights count three times), then the end of it nearer the thing
 const wSeg=(p,a,b)=>{const d=[b[0]-a[0],b[1]-a[1],(b[2]-a[2])*3],q=[p[0]-a[0],p[1]-a[1],(p[2]-a[2])*3],L=d[0]*d[0]+d[1]*d[1]+d[2]*d[2],t=L?Math.max(0,Math.min(1,(q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/L)):0;
  return Math.hypot(q[0]-d[0]*t,q[1]-d[1]*t,q[2]-d[2]*t)};
 // a straight walk from p to q stays on the floor (so the mark never skips a corner and points across a stairwell or through a wall)
function wClear(sc,p,q){const s=at(sc);if(!s||!q)return false;const n=Math.max(2,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.25));
  for(let i=1;i<n;i++){const t=i/n,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,z=p[2]+(q[2]-p[2])*t;
   if(sc==='wing'&&s.inA){if(!s.inA(x,y,z))return false}else{const A=s.AREAS||[];if(A.length&&!A.some(a=>x>=a[0]&&x<=a[2]&&y>=a[1]&&y<=a[3]))return false}}
  return true}
const wPassed=new Map();          // points he has reached on the way, so the mark doesn't swing back to one he is standing beside
function wNext(G,sc,p){let best=null,bd=1e9;const P=[p.x,p.y,p.z||0];
  for(const u in G.adj){if(G.sc(u)!==sc||G.dist[u]===undefined)continue;for(const [v] of G.adj[u]){if(G.sc(v)!==sc||G.dist[v]===undefined||u>v&&G.adj[v])continue;
   const e=wSeg(P,G.at(u),G.at(v));if(e<bd-.01||Math.abs(e-bd)<.01&&best&&Math.min(G.dist[u],G.dist[v])<best.k){bd=e;const w=G.dist[u]<=G.dist[v]?u:v;best={w,k:G.dist[w]}}}}
  if(!best)return null;let w=best.w;
  // at a point already: on to the next one, if it is in the same scene
  for(let k=0;k<3;k++){if(w==='T')break;const q=G.at(w),nx=G.next[w];if(nx===undefined||G.sc(nx)!==sc)break;const d=Math.hypot(q[0]-P[0],q[1]-P[1]),dz=Math.abs(q[2]-P[2]);if(d<.75&&dz<.9)wPassed.set(w,P.slice());
   const pp=wPassed.get(w),kept=pp&&Math.hypot(pp[0]-P[0],pp[1]-P[1])<3&&Math.abs(pp[2]-P[2])<2.5;    // reached it a moment ago, and still near: on to the next
   if(kept||d<1.25&&dz<1.1&&wClear(sc,P,nx==='T'?G.at('T'):G.at(nx)))w=nx;else break}
  const q=G.at(w);return {w,at:q,left:Math.hypot(q[0]-P[0],q[1]-P[1],q[2]-P[2])+G.dist[w],off:bd}}
 // the way in words: from this point on, the names of the doors and stairs he goes through (three at most)
 function wWords(G,w,sc){const out=[];let u=w,prev=null,guard=0;
  while(sc==='yard'&&WQMID.has(u)&&G.next[u]!==undefined&&G.next[u]!=='T')u=G.next[u];
  if(sc==='yard'&&WQUAD[u]&&G.next[u]&&G.sc(G.next[u])!=='yard'){const ph=WAY[u+'>'+G.next[u]];out.push('across the quad'+(ph?' and '+ph:' to '+WQUAD[u]));prev=u;u=G.next[u]}
  while(u!==undefined&&u!=='T'&&guard++<40){const nx=G.next[u];if(nx===undefined)break;const ph=WAY[u+'>'+nx];if(ph&&!out.includes(ph))out.push(ph);prev=u;u=nx;if(out.length>=3)break}
  if(out.length<3&&G.T.last&&!out.includes(G.T.last))out.push(G.T.last);
  if(!out.length)return '';const s=out.join(', ');return s[0].toUpperCase()+s.slice(1)}
 // the floor a point is on, as 0 ground / 1 the floor above / 2 the third floor, and as words
 const wLevel=(sc,z)=>sc==='wing'?(z>7?2:z>2?1:0):sc==='hall'?(z>-1?1:0):sc==='room'?1:0;
 const wFloorName=(sc,z)=>{const l=wLevel(sc,z);return sc==='yard'?'outside':l===2?'3rd floor':l===1?(sc==='wing'&&z>4.5&&z<6?'upstairs':'2nd floor'):'ground floor'};
 // ---- the words: the objective, and the way under it
 const wTime=m=>$S.time.label($S.time.get()-wNow()+m).replace(/ [AP]M$/,'');
 function wObjective(T){if(!T)return null;if(T.kind==='class')return (T.s==='on'?T.title+' \u00b7 on now \u00b7 '+T.where:T.title+' at '+wTime(T.from)+' \u00b7 '+T.where)+(T.plan?' \u00b7 '+T.plan:'');   // chem-heist: "Chemistry at 3:45 · Room 10, Main, third floor · Theo has a plan"
  if(T.kind==='errand')return T.title+' \u00b7 '+(T.where||T.short);if(T.kind==='note')return 'Charlie is in Room 207 for the night \u00b7 North Hall, second floor';return null}
 // ---- the state, each frame
 const WS={T:null,G:null,key:'',W:null,obj:null,words:'',t:0,step:0,early:0};WF.state=WS;
 WF.on=()=>!!(WS.T&&WS.W);WF.target=()=>WS.T;WF.next=()=>WS.W;WF.route=()=>WS.G;
 const wKey=T=>T?[T.kind,T.act||'',T.slot||0,T.sc,T.at.map(v=>Math.round(v*2)).join(','),T.title||''].join('|'):'';
 function wStep(dt,a,p){WS.step=performance.now();const T=wTarget(),k=wKey(T),joins=typeof doorways!=='undefined'?doorways.map(d=>d.name).join():'';
  WS.t-=dt;if(k!==WS.key||joins!==WS.joins||WS.t<=0||T&&T.moving){if(k!==WS.key)wPassed.clear();WS.key=k;WS.joins=joins;WS.t=1;WS.T=T;WS.G=T?wRoute(T):null}
  else WS.T=T;
  WS.W=WS.G&&a&&p?wNext(WS.G,a.name,p):null;
  WS.obj=wObjective(T);WS.words=WS.W?wWords(WS.G,WS.W.w,a.name):'';
  wWay();}
 // the objective comes through Play13.objective (afternoon.js asks it first, every frame): ours while Friday's window has a thing for him
 function wHook(){const P=wP();if(!P||P._wf)return;P._wf=1;const o0=P.objective;
  P.objective=scene=>{const r=o0(scene);if(!wFri()||!WS.T)return r;if(r)return [r[0],null,null];return WS.obj?[WS.obj,null,null]:null}}
 // the way, a line under the objective (above qa-fix's "or" line)
 function wWay(){const box=document.querySelector('.s13-obj');if(!box)return;let el=box.querySelector('.s13-way');const txt=WS.W&&!$S.busy?WS.words:'';
  if(!el){if(!txt)return;el=document.createElement('span');el.className='s13-way';el.style.cssText='display:block;margin-top:calc(var(--s13u)*.35);font-size:calc(var(--s13u)*.86);letter-spacing:.06em;font-style:italic;color:#eadfc4;opacity:.92;line-height:1.35';
   const or=box.querySelector('.s13-or');box.insertBefore(el,or||null)}
  if(el.textContent!==txt){el.textContent=txt;el.style.display=txt?'block':'none'}}
 // ---- "Wait for the bell": a class's door before its time
 function wEarly(){const I=window.Interact13,P=wP();if(WS.early||!I||!P||!P.acts)return;WS.early=1;const out=[];
  for(const a of P.acts){if(!a.slots||!a.windows.includes('fri-afternoon'))continue;a.slots.forEach((x,i)=>{if(x.extra||!x.place)return;const f=whm(x.from);
   out.push({id:'wf-early-'+a.id+'-'+i,scene:x.place.scene,at:x.place.at,z:x.place.z,r:x.place.r||1.3,label:'Wait for the bell \u00b7 '+a.title+', '+wTime(f),
    when:()=>{const w=wFri();if(!w||P.ending()||P.busy)return false;const t=wNow();return t<f&&f-t<=45&&!$S.flag('play.done.'+a.id+'.'+w.id+'.'+i)&&!P.available().some(b=>b.kind==='class'&&b.slots&&!b.slots[P.slotNow(b)].extra)},
    lines:[x.line||a.title],use:()=>setTimeout(()=>{if(!wFri()||P.busy)return;P.advance(f-wNow());P._jump=1;if(P.can(a.id,i))P.start(a.id)},700)})})}
  I.add(out)}
 HOOKS.step.push((dt,a,p)=>{try{wHook();if(!wFri()||director.home){if(WS.T||WS.W){WS.T=WS.W=WS.G=null;WS.key='';wWay()}return}wEarly();wStep(dt,a,p)}catch(x){if(!WF.err){WF.err=1;console.warn('wayfind',x)}}});

 // ---- the marks: a ring on the floor at the next point, a chevron and its name over it; off the screen, an arrow at the edge
 let ov=null,og=null,lastT=0,drew=false;const losC={t:0,ok:true};
 function wMount(){if(ov||typeof cv==='undefined'||!cv||!cv.parentNode)return !!ov;ov=document.createElement('canvas');ov.className='wf13';ov.style.cssText='position:absolute;pointer-events:none;z-index:2;left:0;top:0';cv.parentNode.insertBefore(ov,cv.nextSibling);og=ov.getContext('2d');return true}
 // null when the camera has no usable eye/at (a free-flying camera, a scene between modes): the mark is simply not drawn that frame
 const wBasis=(c,asp)=>{const ok=v=>v&&v.length>=3&&isFinite(v[0])&&isFinite(v[1])&&isFinite(v[2]);if(!c||!ok(c.eye)||!ok(c.at))return null;const e=c.eye;let f=[c.at[0]-e[0],c.at[1]-e[1],c.at[2]-e[2]];const l=Math.hypot(...f)||1;f=f.map(v=>v/l);let r=[f[1],-f[0],0];const rl=Math.hypot(r[0],r[1])||1e-6;r=[r[0]/rl,r[1]/rl,0];
  return {e,f,r,u:[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],T:1/Math.tan((c.fov||1)/2),asp}};
 const wCam=(B,p)=>{const d=[p[0]-B.e[0],p[1]-B.e[1],p[2]-B.e[2]];return [(d[0]*B.r[0]+d[1]*B.r[1]+d[2]*B.r[2])*B.T/B.asp,(d[0]*B.u[0]+d[1]*B.u[1]+d[2]*B.u[2])*B.T,d[0]*B.f[0]+d[1]*B.f[1]+d[2]*B.f[2]]};
 const wProj=(B,p,W,H)=>{const c=wCam(B,p);if(c[2]<.08)return null;return [(c[0]/c[2]*.5+.5)*W,(.5-c[1]/c[2]*.5)*H,c[2]]};
 // can the camera see the point: the air between is the scene's own camera space (inC0) all the way (as Marks13 does it)
 function wSees(s,e,q){if(typeof s.inC0!=='function')return true;const d=[q[0]-e[0],q[1]-e[1],q[2]-e[2]],L=Math.hypot(...d),n=Math.max(2,Math.ceil(L/.3));
  for(let i=1;i<n-1;i++){const k=i/n;try{if(!s.inC0(e[0]+d[0]*k,e[1]+d[1]*k,e[2]+d[2]*k))return false}catch(x){return true}}return true}
 const GOLD='201,162,74',PALE='243,217,138';
 function wText(g,txt,x,y,px,col,al,bold){g.font=(bold?'600 ':'')+Math.round(px)+'px Georgia,"Times New Roman",serif';if('letterSpacing' in g)g.letterSpacing=Math.round(px*.16)+'px';g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=Math.max(2,px*.28);g.strokeStyle='rgba(0,0,0,'+(.55*al)+')';g.strokeText(txt,x,y);g.fillStyle='rgba('+col+','+al+')';g.fillText(txt,x,y)}
 function wChevron(g,x,y,s,al,ang){g.save();g.translate(x,y);g.rotate(ang||0);g.beginPath();g.moveTo(-s,-s*.55);g.lineTo(0,s*.45);g.lineTo(s,-s*.55);g.lineTo(s*.62,-s*.55);g.lineTo(0,-.02*s);g.lineTo(-s*.62,-s*.55);g.closePath();
  g.shadowColor='rgba(0,0,0,'+(.7*al)+')';g.shadowBlur=s*.5;g.fillStyle='rgba('+PALE+','+al+')';g.fill();g.shadowBlur=0;g.lineWidth=Math.max(1,s*.08);g.strokeStyle='rgba(90,64,18,'+al+')';g.stroke();g.restore()}
 let vis=0,edgeVis=0;
 function wDraw(t){requestAnimationFrame(wDraw);try{wDraw1(t)}catch(x){if(!WF.errD){WF.errD=1;console.warn('wayfind draw',x)}}}
 function wDraw1(t){const dt=Math.min(.1,(t-lastT)/1000||0);lastT=t;if(!wMount())return;
  const c=cv,W=Math.round(c.clientWidth*Math.min(2,devicePixelRatio||1)),H=Math.round(c.clientHeight*Math.min(2,devicePixelRatio||1));if(ov.width!==W||ov.height!==H){ov.width=W;ov.height=H}
  const cs=ov.style,L=c.offsetLeft+'px',T_=c.offsetTop+'px',CW=c.clientWidth+'px',CH=c.clientHeight+'px';if(cs.left!==L)cs.left=L;if(cs.top!==T_)cs.top=T_;if(cs.width!==CW)cs.width=CW;if(cs.height!==CH)cs.height=CH;
  if(drew){og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,W,H);drew=false}
  const s=active&&active.scene,P=wP(),M=window.Mini13,stale=performance.now()-WS.step>400,w=WS.W,T=WS.T;
  const hide=!w||!T||stale||!s||!s.player||s.free||$S.busy||($S.cutscene&&$S.cutscene.active)||(P&&P.busy)||!!(M&&M.state&&M.state())||($S.phone&&$S.phone.isOpen)||director.home;
  // the quad's own marks (afternoon.js: Darius, the main doors) step aside while ours is up
  const AF=window.Afternoon,MK=AF&&AF.kit&&AF.kit.marks;if(MK&&w&&!stale)for(const m of MK)m.style.opacity=0;
  if(!hide){const gl=s.$&&s.$('goal');if(gl){const txt=(T.short||'')+' \u00b7 '+Math.round(w.left)+' m';if(gl.textContent!==txt)gl.textContent=txt}}
  const p=s&&s.player,near=!hide&&w.w==='T'&&Math.hypot(T.at[0]-p.x,T.at[1]-p.y)<(T.r||1.3)+.35&&Math.abs((p.z||0)-T.at[2])<1.2;
  let cam=null;try{cam=!hide&&eyeOf(active)}catch(x){cam=null}
  const want=hide||near||!cam?0:1;vis+=(want-vis)*(1-Math.exp(-dt*6));if(vis<.01){edgeVis=0;return}
  const B=cam?wBasis(cam,c.width/Math.max(1,c.height)):null;if(!B)return;const q=w.at,top=[q[0],q[1],q[2]+1.95+.06*Math.sin(t/420)],a=wProj(B,top,W,H),g0=[q[0],q[1],q[2]+.03];
  losC.t-=dt;if(losC.t<=0){losC.t=.12;losC.ok=wSees(s,cam.eye,[q[0],q[1],q[2]+.6])}
  const onScr=a&&a[2]>2.2&&a[0]>W*.04&&a[0]<W*.96&&a[1]>H*.06&&a[1]<H*.94,px=H*.019,lvlP=wLevel(active.name,p.z||0),lvlT=wLevel(T.sc,T.at[2]),
   arrow=lvlT>lvlP?' \u2191':lvlT<lvlP?' \u2193':'',far=Math.round(w.left)+' m',name=w.w==='T'?T.short:WN[w.w][4],
   sub=w.w==='T'?(T.kind==='class'?T.title+' \u00b7 ':'')+far:T.short+(lvlT!==lvlP||T.sc!==active.name?' \u00b7 '+wFloorName(T.sc,T.at[2])+arrow:'')+' \u00b7 '+far;
  drew=true;og.setTransform(1,0,0,1,0,0);
  if(onScr){edgeVis=Math.max(0,edgeVis-dt*4);const k=vis*(losC.ok?1:.38);
   // the ring: a circle on the floor, seen in perspective; a second one breathing out of it
   // not over him: an overlay can't go behind his body, so the ring gives way where he stands in front of it (the chevron above stays)
   const gp=wProj(B,g0,W,H),pm=wProj(B,[p.x,p.y,(p.z||0)+.9],W,H),behind=gp&&pm&&gp[2]>pm[2]-.3&&Math.abs(gp[0]-pm[0])<H*.16&&gp[1]>pm[1]-H*.42&&gp[1]<pm[1]+H*.5;
   if(losC.ok&&!behind){const ring=(R,al,lw)=>{og.beginPath();let first=true;for(let i=0;i<=40;i++){const th=i/40*2*WPI,pp=wProj(B,[g0[0]+Math.cos(th)*R,g0[1]+Math.sin(th)*R,g0[2]],W,H);if(!pp){first=true;continue}if(first){og.moveTo(pp[0],pp[1]);first=false}else og.lineTo(pp[0],pp[1])}
     og.lineWidth=lw;og.strokeStyle='rgba('+GOLD+','+al+')';og.stroke()};const ph=(t/1600)%1;
    ring(.46,.22*k,px*.55);ring(.46,.85*k,Math.max(1.5,px*.13));ring(.46+ph*.5,.5*k*(1-ph),Math.max(1,px*.1))}
   wChevron(og,a[0],a[1],px*.62,.95*k,0);
   wText(og,name.toUpperCase(),a[0],a[1]-px*2.05,px*.92,PALE,.95*k,true);wText(og,sub.toUpperCase(),a[0],a[1]-px*1.05,px*.66,'234,223,196',.85*k,false);return}
  // off the screen (or behind him): a faint arrow at the edge, pointing the way to the next point
  edgeVis=Math.min(1,edgeVis+dt*3);const cc=wCam(B,top);let dx=cc[0]/(Math.abs(cc[2])||1e-3),dy=cc[1]/(Math.abs(cc[2])||1e-3);if(cc[2]<.08){dx=cc[0]||1e-3;dy=cc[1]-.0001;if(Math.abs(dx)<.15&&dy<0)dy=-1}
  const ang=Math.atan2(-dy,dx),rx=W*.43,ry=H*.38,ex=W/2+Math.cos(ang)*rx,ey=H/2+Math.sin(ang)*ry,k=vis*edgeVis*.78;
  wChevron(og,ex,ey,px*.6,k,ang-WPI/2);
  const tx=ex-Math.cos(ang)*px*2.1,ty=ey-Math.sin(ang)*px*1.5;wText(og,(name+' \u00b7 '+far).toUpperCase(),Math.max(W*.08,Math.min(W*.92,tx)),Math.max(H*.08,Math.min(H*.92,ty)),px*.66,PALE,k,false)}
 const wStart=()=>{if(window.ready!==true||typeof cv==='undefined'||!cv){setTimeout(wStart,500);return}requestAnimationFrame(wDraw)};wStart();

 // ---- the campus plan (the phone's Map, at the school): you are here, the next thing; buildings from docs/CAMPUS.md
 const PLAN=[['North Hall',-34.5,-20,-22,20],['North-west block',-34.5,20,-22,33],['North range \u00b7 the Long Room above',-22,20,9,30.5],['Chapel',9,23.6,22,42],['Main',22,-35,34.5,35],['Tower',20.4,-3.8,28.4,3.8],
  ['South range \u00b7 Carrow',-22,-28,22,-20],['Athletic Building',-70,-66,-40,-40],['Whitcombe',-76.5,-12,-60.5,14],['Kitchens',-26,37,-6,43.8],['Lodge',6,-57,13,-51]];
 const PLAND=[['Quad',-22,-20,22,20],['Car park',-15,-57,15,-28],['Forecourt',38.5,-20,60,8],['West lawn',-60.5,-15,-38.5,29]];
 // a point of any scene on the campus plan: the quad and Main are campus already; North Hall's corridor runs north to south down its range, its lobby is by the porch
 function wCampus(sc,x,y,z){if(sc==='yard'||sc==='wing')return [x,y];if(sc==='hall')return z<-1?[-25.5,Math.max(-8,Math.min(8,x+6.35))]:[-30.5+x*.9,19.5-y];if(sc==='room')return [-28.5,-13];if(sc==='classroom')return [29,9];return null}
 const wWhere=(sc,x,y,z)=>{if(sc==='yard')return y<-24?'the student car park':y>19.6&&x>-22&&x<22?'the cloister':x<-38?'the west walk':'the quad';
  if(sc==='wing'){const W=at('wing'),inLib=W&&W.LIB&&W.LIB.inLib&&W.LIB.inLib(x,y,z);if(x<-38)return 'the Athletic Building';if(y>20&&x<9)return 'the Long Room';if(y>23&&x<22)return 'the chapel';if(inLib)return 'Main \u00b7 the library';if(x>22&&y>4.4&&y<20&&z<2)return 'Main \u00b7 the Great Hall';return 'Main \u00b7 '+wFloorName('wing',z)}
  if(sc==='hall')return 'North Hall \u00b7 '+wFloorName('hall',z);if(sc==='room')return 'Room 207 \u00b7 North Hall';return ''};
 WF.here=()=>{const s=active&&active.scene,p=s&&s.player;if(!p)return null;return {sc:active.name,x:p.x,y:p.y,z:p.z||0,c:wCampus(active.name,p.x,p.y,p.z||0),where:wWhere(active.name,p.x,p.y,p.z||0)}};
 function wPlanSVG(W,H,ext){const [x0,x1,y0,y1]=ext,sx=W/(x1-x0),sy=H/(y1-y0),X=x=>((x-x0)*sx).toFixed(1),Y=y=>((y1-y)*sy).toFixed(1);let s='';
  for(const [n,a,b,c,d] of PLAND)s+='<rect x="'+X(a)+'" y="'+Y(d)+'" width="'+((c-a)*sx).toFixed(1)+'" height="'+((d-b)*sy).toFixed(1)+'" fill="#cdbf98" stroke="none"/><text x="'+X((a+c)/2)+'" y="'+Y((b+d)/2)+'" font-size="13" fill="#7a6a48" text-anchor="middle" font-style="italic">'+n+'</text>';
  for(const [n,a,b,c,d] of PLAN)s+='<rect x="'+X(a)+'" y="'+Y(d)+'" width="'+((c-a)*sx).toFixed(1)+'" height="'+((d-b)*sy).toFixed(1)+'" fill="#8c6b4a" stroke="#3a2c1e" stroke-width="1.5"/>';
  for(const [n,a,b,c,d] of PLAN){const w=(c-a)*sx,h=(d-b)*sy,v=h>w*1.4&&w<70;s+='<text x="'+X((a+c)/2)+'" y="'+Y(n==='Main'?-16:(b+d)/2)+'" font-size="'+(n.length>14?10:12)+'" fill="#f3e9cf" text-anchor="middle" dominant-baseline="middle"'+(v?' transform="rotate(-90 '+X((a+c)/2)+' '+Y((b+d)/2)+')"':'')+'>'+n+'</text>'}
  // the doors on the route, small, and the way from him to the thing in red ink
  return {s,X,Y}}
 WF.plan=()=>{const h=WF.here(),T=WS.T;let route=[];if(WS.G&&WS.W){let u=WS.W.w,g=0;const pts=[h&&h.c];while(u!==undefined&&g++<60){const q=WS.G.at(u),c=wCampus(WS.G.sc(u),q[0],q[1],q[2]);if(c)pts.push(c);if(u==='T')break;u=WS.G.next[u]}route=pts.filter(Boolean)}
  return {here:h,target:T&&{short:T.short,title:T.title||T.short,where:T.where,c:wCampus(T.sc,T.at[0],T.at[1],T.at[2]),floor:wFloorName(T.sc,T.at[2])},route,words:WS.words,obj:WS.obj}};
 let planEl=null,planOpen=false;
 WF.openPlan=()=>{if(typeof stp!=='function'||!at('yard')||planOpen)return planOpen;const doc=document;planOpen=true;
  if(!planEl){const css=doc.createElement('style');css.textContent='.wf-plan{position:fixed;inset:0;z-index:2147480000;background:rgba(3,4,8,.62);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .3s;font-family:Georgia,serif}'+
    '.wf-plan.on{opacity:1}.wf-plan .sheet{position:relative;height:84vh;margin-right:300px;aspect-ratio:var(--ar);background:#e9dfc2;box-shadow:0 0 0 1px #6b5436,0 18px 40px rgba(0,0,0,.6)}.wf-plan svg{position:absolute;inset:0;width:100%;height:100%}'+
    '.wf-plan .key{position:absolute;left:calc(100% + 18px);top:3%;width:250px;background:#efe4c8;color:#3a2c1e;padding:14px 16px;box-shadow:0 0 0 1px #6b5436,4px 4px 0 rgba(0,0,0,.4);font:13px/1.5 Georgia,serif}'+
    '.wf-plan .key h4{margin:0 0 8px;font:bold 12px Arial,sans-serif;letter-spacing:.28em}.wf-plan .key p{margin:6px 0}.wf-plan .key b{display:block;font:bold 11px Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase}'+
    '.wf-plan .key small{display:block;margin-top:10px;font:11px Arial,sans-serif;letter-spacing:.18em;color:#6b5436;text-transform:uppercase}@keyframes wfp{0%{r:8}100%{r:20;opacity:0}}.wf-plan .pulse{animation:wfp 1.4s ease-out infinite}';
   doc.head.appendChild(css);planEl=doc.createElement('div');planEl.className='wf-plan';doc.body.appendChild(planEl)}
  const ext=[-80,62,-70,46],W=900,H=Math.round(W*(ext[3]-ext[2])/(ext[1]-ext[0])),{s,X,Y}=wPlanSVG(W,H,ext),D_=WF.plan();let svg='<svg viewBox="0 0 '+W+' '+H+'" font-family="Georgia,serif">'+s;
  if(D_.route.length>1)svg+='<polyline points="'+D_.route.map(c=>X(c[0])+','+Y(c[1])).join(' ')+'" fill="none" stroke="#b3261e" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round" opacity=".85"/>';
  if(D_.target&&D_.target.c){const [x,y]=[X(D_.target.c[0]),Y(D_.target.c[1])];svg+='<g><circle cx="'+x+'" cy="'+y+'" r="9" fill="#d9a321" stroke="#3a2c1e" stroke-width="2"/><text x="'+x+'" y="'+(+y-15)+'" font-size="15" font-weight="bold" fill="#3a2c1e" text-anchor="middle">'+D_.target.short+'</text></g>'}
  if(D_.here&&D_.here.c){const [x,y]=[X(D_.here.c[0]),Y(D_.here.c[1])];svg+='<circle class="pulse" cx="'+x+'" cy="'+y+'" r="8" fill="none" stroke="#b3261e" stroke-width="3"/><circle cx="'+x+'" cy="'+y+'" r="6" fill="#b3261e" stroke="#fff" stroke-width="2"/>'}
  svg+='<text x="'+(W-14)+'" y="24" font-size="13" text-anchor="end" fill="#6b5436" letter-spacing="3">N \u2191</text><text x="14" y="24" font-size="15" font-weight="bold" fill="#3a2c1e" letter-spacing="4">REDWOOD ACADEMY</text></svg>';
  const T=D_.target,h=D_.here,key='<div class="key"><h4>THE SCHOOL</h4>'+(h?'<p><b style="color:#b3261e">You are here</b>'+h.where+'</p>':'')+(T?'<p><b style="color:#9a7414">Next</b>'+(T.title!==T.short?T.title+' \u00b7 ':'')+T.short+(T.where?'<br>'+T.where:'')+'</p>':'<p>Nothing on now. The timetable is on the phone.</p>')+
   (D_.words?'<p><i>'+D_.words+'</i></p>':'')+'<small>R: the road map \u00b7 Esc to fold it</small></div>';
  planEl.innerHTML='<div class="sheet" style="--ar:'+W+'/'+H+';height:min(84vh,calc((100vw - 340px)*'+H+'/'+W+'))">'+svg+key+'</div>';planEl.style.display='';
  const S=$S,was=S.phone?S.phone.enabled:null;if(S.phone){if(S.phone.isOpen)S.phone.close();S.phone.enabled=false}
  const close=road=>{if(S.phone&&was!==null)setTimeout(()=>{S.phone.enabled=was},0);removeEventListener('keydown',kd,true);planEl.classList.remove('on');setTimeout(()=>{planEl.style.display='none'},320);planOpen=false;
   if(road&&window.Phone13&&Phone13.openMap)setTimeout(()=>Phone13.openMap(),340)};
  const kd=e=>{e.preventDefault();e.stopImmediatePropagation();if(e.code==='KeyR')close(true);else if(['Escape','Tab','KeyM','Backspace','KeyQ'].includes(e.code))close(false)};
  addEventListener('keydown',kd,true);planEl.onclick=()=>close(false);requestAnimationFrame(()=>planEl.classList.add('on'));return true};
 // the phone's own Map screen at the school: the plan in small, a red dot for him, a gold one for the next thing
 WF.phoneMap=L=>{if(typeof stp!=='function'||!at('yard'))return false;const {text,titleBar,softKeys,rect,COL,LW,clip}=L,g=L.g,D_=WF.plan(),ext=[-80,62,-70,46];
  titleBar('Map');const x0=4,y0=27,w=LW-8,h=Math.round(w*(ext[3]-ext[2])/(ext[1]-ext[0])),X=x=>x0+(x-ext[0])/(ext[1]-ext[0])*w,Y=y=>y0+(ext[3]-y)/(ext[3]-ext[2])*h;
  rect(x0-1,y0-1,w+2,h+2,COL.gold);rect(x0,y0,w,h,'#e9dfc2');
  for(const [n,a,b,c,d] of PLAND){g.fillStyle='#cdbf98';g.fillRect(X(a),Y(d),(c-a)/(ext[1]-ext[0])*w,(d-b)/(ext[3]-ext[2])*h)}
  for(const [n,a,b,c,d] of PLAN){g.fillStyle='#8c6b4a';g.fillRect(X(a),Y(d),(c-a)/(ext[1]-ext[0])*w,(d-b)/(ext[3]-ext[2])*h)}
  if(D_.route.length>1){g.strokeStyle='#b3261e';g.lineWidth=1;g.setLineDash([2,2]);g.beginPath();D_.route.forEach((c,i)=>i?g.lineTo(X(c[0]),Y(c[1])):g.moveTo(X(c[0]),Y(c[1])));g.stroke();g.setLineDash([])}
  if(D_.target&&D_.target.c)rect(Math.round(X(D_.target.c[0]))-2,Math.round(Y(D_.target.c[1]))-2,5,5,'#d9a321');
  if(D_.here&&D_.here.c)rect(Math.round(X(D_.here.c[0]))-1,Math.round(Y(D_.here.c[1]))-1,3,3,'#b3261e');
  const yb=y0+h+3;text(clip(D_.here?D_.here.where:'',LW-8),4,yb,COL.text);
  if(D_.target){text(clip('NEXT: '+D_.target.short,LW-8,true),4,yb+10,COL.goldHi,{bold:true});text(clip(D_.target.where||D_.target.floor,LW-8),4,yb+19,COL.text)}
  softKeys('Unfold','Back');return true};
 // the first word at 3:30 (play.js's "Free until" card): where the first class is from here
 WF.firstHint=()=>{let T=null;try{T=WS.T||wTarget()}catch(x){}const h=WF.here();if(!T||T.kind!=='class'||!h)return '';const same=T.sc===h.sc&&wLevel(T.sc,T.at[2])===wLevel(h.sc,h.z);
  return T.short+(same?(Math.hypot(T.at[0]-h.x,T.at[1]-h.y)<12?' is just along this corridor':' is on this floor'):', '+T.where)};
 // tests (headless): the route's own check, every point and every stretch walkable as the scene says (Main's floors and heights; the others' areas)
 WF.check=()=>{const out=[],W=at('wing'),walk=(sc,x,y,z)=>{const s=at(sc);if(!s)return null;if(sc==='wing'&&W.inA)return W.inA(x,y,z);const A=s.AREAS||[];if(!A.some(a=>x>=a[0]-.05&&x<=a[2]+.05&&y>=a[1]-.05&&y<=a[3]+.05))return false;return !(s.BOXES||[]).some(b=>x>b[0]+.1&&x<b[2]-.1&&y>b[1]+.1&&y<b[3]-.1&&(b.length<5||Math.abs(z-b[4])<1))};
  for(const id in WN){const [sc,x,y,z]=WN[id],ok=walk(sc,x,y,z);if(ok===false)out.push('point '+id)}
  for(const [a,b] of WE){const A=wPt(a),Bq=wPt(b),sc=WN[a][0],L=Math.hypot(Bq[0]-A[0],Bq[1]-A[1]),n=Math.max(2,Math.ceil(L/.25));let bad=0;
   for(let i=1;i<n;i++){const k=i/n,ok=walk(sc,A[0]+(Bq[0]-A[0])*k,A[1]+(Bq[1]-A[1])*k,A[2]+(Bq[2]-A[2])*k);if(ok===false)bad++}if(bad)out.push(a+'-'+b+' '+bad+'/'+(n-1))}
  return out}}
