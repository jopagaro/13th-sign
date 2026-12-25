(()=>{const out={rear:[],side:[]};const h=1/120,W={rail:4.61,in:4.6,soft:4.18,push:4.64};
 for(const c of [1,2,4,6,8,10,12,14]){
  // nose to tail, the one behind 2 cm into the one in front, in a straight line
  let q=fresh();q.time=5;const o=q.o[0],o2=q.o[1];
  Object.assign(q,{s:1000,x:0,v:30+c,vel:0,yaw:0,damage:0});Object.assign(o,{s:1000+reach(ME,o.k)[0]-.02,x:.2,v:30,lx:.2,y:0});
  touchPlayer(q,o,h,W);const P=[+q.v.toFixed(2),+o.v.toFixed(2)];
  q=fresh();q.time=5;const a=q.o[0],b=q.o[1];a.ai=a.ai||{};b.ai=b.ai||{};
  Object.assign(a,{s:1000,x:0,v:30+c,lx:0,y:0});Object.assign(b,{s:1000+reach(a.k,b.k)[0]-.02,x:.2,v:30,lx:.2,y:0});
  touchPair(a,b,h,false);out.rear.push([c,P,[+a.v.toFixed(2),+b.v.toFixed(2)]]);
  // side by side, the left one comes across at c/2 m/s
  const u=c/2;q=fresh();q.time=5;const p1=q.o[0];
  Object.assign(q,{s:1000,x:-(reach(ME,p1.k)[1]-.05),v:35,vel:u,yaw:0,damage:0});Object.assign(p1,{s:1000,x:0,v:35,lx:0,y:0});
  const xb=[q.x,p1.x];touchPlayer(q,p1,h,W);const S1=[+(q.v).toFixed(2),+(p1.v).toFixed(2),+(q.x-xb[0]).toFixed(3),+(p1.x-xb[1]).toFixed(3)];
  q=fresh();q.time=5;const s1=q.o[0],s2=q.o[1];s1.ai=s1.ai||{};s2.ai=s2.ai||{};
  Object.assign(s1,{s:1000,x:-(reach(s1.k,s2.k)[1]-.05),v:35,lx:-(reach(s1.k,s2.k)[1]-.05)-u*h,y:0});Object.assign(s2,{s:1000,x:0,v:35,lx:0,y:0});
  const xa=[s1.x,s2.x];touchPair(s1,s2,h,false);out.side.push([u,S1,[+s1.v.toFixed(2),+s2.v.toFixed(2),+(s1.x-xa[0]).toFixed(3),+(s2.x-xa[1]).toFixed(3)]]);
 }return out})()
