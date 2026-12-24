(()=>{if(window.__inst2)return 1;window.__inst2=1;const real=cam0;
cam0=(p,l,f,b,n)=>{const g=window.__tgt;if(!g)return real(p,l,f,b,n);const T=posOf(g.p);T[2]+=g.z??1.0;let dx=p[0]-T[0],dy=p[1]-T[1];const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;
 const c=Math.cos(g.th||0),s=Math.sin(g.th||0),ex=dx*c-dy*s,ey=dx*s+dy*c,D=g.d||2.4;return real([T[0]+ex*D,T[1]+ey*D,T[2]+(g.h??.2)],[T[0],T[1],T[2]-.1],g.f||40,0,.1)};return 1})()
