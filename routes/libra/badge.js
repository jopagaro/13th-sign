// ---------- Bianca's Maserati: its badge ----------
// Bianca's car carries a badge and the other tourer does not: a small chrome trident (three barbed tines on a staff with a bowed crossbar, in an oval on
// the grille, by itself on the boot; drawn here, not copied from any maker's mark). It is one more part of the tourer's own mesh, riding on its sprung
// chassis, so it goes wherever her car is drawn: at the kerb, in the race, at Orpheus. The headmaster's Jaguar is the same kit car without it:
// CARMESH.jaguar, the tourer's parts as they were before the badge went on (people.js gives it to the headmaster's car). ../scorpio has this file too.
function trident(){const V=[],X=[],C=[200,201,207,2];
 const vert=(p,n)=>{V.push([p,n]);return V.length-1};
 // a flat convex piece in the badge's plane (u across, v up), raised th off the paint toward N: its face and its edges, drawn from both sides
 const piece=(o,U,W,N,pts,th)=>{const P=(q,h)=>[0,1,2].map(i=>o[i]+U[i]*q[0]+W[i]*q[1]+N[i]*h),n=pts.length,f=pts.map(q=>vert(P(q,th),N)),b=pts.map(q=>vert(P(q,0),N));
  for(let i=1;i<n-1;i++)X.push(f[0],f[i],f[i+1],f[0],f[i+1],f[i]);
  for(let i=0;i<n;i++){const j=(i+1)%n,e=[pts[j][0]-pts[i][0],pts[j][1]-pts[i][1]],l=hypot(...e)||1,sn=[0,1,2].map(k=>U[k]*e[1]/l-W[k]*e[0]/l),a=vert(P(pts[i],th),sn),c=vert(P(pts[j],th),sn),d=vert(P(pts[j],0),sn),g=vert(P(pts[i],0),sn);X.push(a,c,d,a,d,g,a,d,c,a,g,d)}};
 const R=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
 const mark=(o,U,W,N,k,ring)=>{const s=q=>q.map(([u,v])=>[u*k,v*k]),pc=q=>piece(o,U,W,N,s(q),.0045);
  pc(R(-.0042,-.046,.0042,.024));                                                        // the staff
  for(let i=0;i<6;i++){const a=-.031+.062*i/6,b=-.031+.062*(i+1)/6,lo=u=>.011+8*u*u;pc([[a,lo(a)],[b,lo(b)],[b,lo(b)+.0075],[a,lo(a)+.0075]])}   // the bowed crossbar
  pc(R(-.0036,.02,.0036,.05));pc([[-.0105,.046],[.0105,.046],[0,.069]]);pc([[-.0105,.046],[-.0036,.046],[-.0075,.039]]);pc([[.0036,.046],[.0105,.046],[.0075,.039]]);   // the middle tine, barbed
  for(const e of [-1,1]){const m=e*.0275;pc(R(m-.0034,.024,m+.0034,.047).map(([u,v])=>[u,v]));pc([[m-.0095,.044],[m+.0095,.044],[m+e*.003,.062]]);pc([[m-.0095,.044],[m-.0034,.044],[m-.0068,.038]]);pc([[m+.0034,.044],[m+.0095,.044],[m+.0068,.038]])}
  pc([[0,-.041],[.0075,-.05],[0,-.059],[-.0075,-.05]]);                                  // a knop at its foot
  if(ring)for(let i=0;i<32;i++){const a=i/32*2*PI,b=(i+1)/32*2*PI,E=(t,r)=>[cos(t)*(.046+r),.004+sin(t)*(.07+r)];pc([E(a,0),E(b,0),E(b,.0055),E(a,.0055)])}};
 // on the grille, in front of its bars, facing ahead; on the boot lid where it slopes down to the chrome strip, facing back and up
 mark([0,2.399,.388],[1,0,0],[0,0,1],[0,1,0],.95,1);
 const q=Math.SQRT1_2;mark([0,-2.2875,.709],[-1,0,0],[0,q,q],[0,-q,q],.85,0);
 const b=new Uint8Array(V.length*18),dv=new DataView(b.buffer);
 V.forEach(([p,n],i)=>{const o=i*18;for(let k=0;k<3;k++){dv.setInt16(o+k*2,Math.round(p[k]*9000),true);dv.setInt8(o+6+k,Math.round(n[k]*127))}for(let k=0;k<4;k++)b[o+14+k]=C[k]});
 return {vao:meshVao(b,0,V.length,new Uint16Array(X)),t:X.length}}
{const k0=kitCars;kitCars=function(){k0();const T=CARMESH.tourer;if(!T||!T.parts||T.badged)return;CARMESH.jaguar=Object.assign({},T,{parts:T.parts.slice()});T.parts=T.parts.concat([{p:1,m:I,s:trident()}]);T.badged=1}}
