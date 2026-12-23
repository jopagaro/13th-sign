(()=>{if(window.__inst)return 1;window.__inst=1;const real=cam0;cam0=(p,l,f,b,n)=>window.__cam?real(__cam.pos,__cam.look,__cam.f,0,.1):real(p,l,f,b,n);
window.__track=(p,th,d,h,f,lz)=>{if(!p)return 0;const P=q=>posOf(Object.assign({},p,q)),o=P({}),a=p.a,F=P({s:p.s+Math.cos(a)*.1,x:p.x+Math.sin(a)*.1}).map((v,i)=>(v-o[i])*10),R=P({s:p.s-Math.sin(a)*.1,x:p.x+Math.cos(a)*.1}).map((v,i)=>(v-o[i])*10);
 const e=[0,1,2].map(i=>o[i]+F[i]*d*Math.cos(th)+R[i]*d*Math.sin(th)+(i==2?h:0));window.__cam={pos:e,look:[o[0],o[1],o[2]+(lz??.9)],f:f||40};return 1};
window.__fix=(p,th,d,h,f,lz)=>{__track(p,th,d,h,f,lz);const c=window.__cam;window.__cam={pos:c.pos.slice(),look:c.look.slice(),f:c.f};window.__hold=window.__cam;return 1};
window.__ps=()=>PEOPLE_ON.filter(p=>!p.hide).map(p=>[p.model,+p.s.toFixed(2),+p.x.toFixed(2),+p.a.toFixed(2),+p.v.toFixed(2),p.go?p.go.pts.length:0,p.want,p.talk?1:0]);
return 1})()
