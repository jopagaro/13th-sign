// ---------- outside the front doors: the porch, the steps, the awning and Beaumont Street at night ----------
// What the open doors show, so that going out is going somewhere: the porch with its hanging lantern, the landing and the four steps, the columns and the
// two lanterns on their standards, the awning out to the kerb with its red runner, the Porsche and the guests' cars at the kerb, the wet street, the
// lamps, the painted row houses opposite (Harbour Heights, ../routes/shared/heights.js) with their bay windows and lit rooms, and the fog. It is
// ../routes/libra/street.js's number 13 and its street, in this page's frame (x west, y into the house, which is south, z up from the hall floor; the
// front wall is y = 0, the street is north of it). The race page's metres turn into these as x = A.house - s (A.house = 6976), y = x_road - 9.6,
// z = z_road - 0.82: the pavement is 0.68 below the hall floor, the road 0.82, the near kerb at y = -4.6, the far one
// at -14.6, the fronts opposite at -18.2. The cars stand where that page parks them (people.js CARS, steps.js parkMe): the 911 under the awning, Tripp's
// M6 and Bianca's Maserati west of it, the headmaster's Jaguar east. libra-build (24 Dec): Eli parks the 911 himself on the drive to dinner, facing the
// way he came up Beaumont Street from the Belvedere (nose toward the Jaguar, +x here); where it stopped is kept (the flags libra.park.s/x/a: metres from
// A.kerb, metres from the middle of the road, its heading against the road) and the 911 stands there, so the street out of the door is the one he left. Drawn only while a front door is open, and only from rooms that see the hall.
// Its own small shader: lamps of the street (no shadows), wet stone and asphalt that shine where a lamp is behind them, fog, and its own grade.
const OUT=(()=>{
 const V=[],L=[],G=[];          // V: 10 floats a vertex (position, normal, colour, kind); L: lamps {p,c,r}; G: halos
 // kinds: 0 stone and paint, 1 wet ground, 2 lit (colour is light), 3 metal, 4 cloth, 5 sky, 6 glass in a window frame
 const tri=(a,b,c,col,k)=>{const n=norm(cross(sub(b,a),sub(c,a)));for(const p of [a,b,c])V.push(p[0],p[1],p[2],n[0],n[1],n[2],col[0],col[1],col[2],k)};
 const Q=(a,b,c,d,col,k=0)=>{tri(a,b,c,col,k);tri(a,c,d,col,k)};
 const B=(x0,y0,z0,x1,y1,z1,col,k=0,top=1)=>{const p=(x,y,z)=>[x,y,z];
  Q(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),col,k);Q(p(x1,y1,z0),p(x0,y1,z0),p(x0,y1,z1),p(x1,y1,z1),col,k);
  Q(p(x0,y1,z0),p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),col,k);Q(p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),p(x1,y0,z1),col,k);if(top)Q(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),col,k)};
 const C=(x,y,z0,z1,r0,r1,col,k=0,n=10)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;Q([x+cos(a)*r0,y+sin(a)*r0,z0],[x+cos(b)*r0,y+sin(b)*r0,z0],[x+cos(b)*r1,y+sin(b)*r1,z1],[x+cos(a)*r1,y+sin(a)*r1,z1],col,k)}};
 const lampAt=(p,c,r)=>L.push({p,c,r}),halo=(p,r,c)=>G.push({p,r,c});
 const mul=(c,k)=>c.map(v=>v*k),PALE=[.74,.71,.64],STONE=[[.66,.63,.57],[.62,.58,.5],[.6,.57,.53],[.64,.6,.55],[.56,.53,.48],[.66,.61,.52]];
 const PV=[.30,.295,.28],KB=[.42,.41,.39],IRON=[.03,.032,.035],BRASS=[.62,.44,.16],LQ=[.05,.046,.042],WARMG=[1.6,1.12,.56];
 const ZP=-.68,ZR=-.82,K0=-4.6,K1=-14.6,F1=-18.2;
 let sd=1313;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 // ----- number 13: the porch, the landing and steps, the columns, the lanterns, its front either side -----
 const c=PALE,hw=1.45,D=1.0,zt=4.1;
 for(const s of [-1,1])Q([s*hw,0,0],[s*hw,-D,0],[s*hw,-D,zt],[s*hw,0,zt],mul(c,s<0?.7:.78));                  // the porch's sides
 Q([-hw,0,zt],[hw,0,zt],[hw,-D,zt],[-hw,-D,zt],mul(c,.55));for(const u of [-.75,0,.75])B(u-.05,-D,zt-.12,u+.05,0,zt,mul(c,.7));   // its coffered ceiling
 // the wall round the door, outside (the hall draws the door's own lacquer frame): the fanlight with the hall's light in it, the wall over it
 Q([-hw,-.012,0],[-1.06,-.012,0],[-1.06,-.012,zt],[-hw,-.012,zt],mul(c,.8));Q([1.06,-.012,0],[hw,-.012,0],[hw,-.012,zt],[1.06,-.012,zt],mul(c,.8));Q([-1.06,-.012,3.45],[1.06,-.012,3.45],[1.06,-.012,zt],[-1.06,-.012,zt],mul(c,.8));
 B(-1.06,-.07,3.36,1.06,-.012,3.45,LQ);for(const u of [-1.06,1.06])B(u-.06,-.07,2.62,u+.06,-.012,3.4,LQ);
 Q([-.9,-.03,2.62],[.9,-.03,2.62],[.9,-.03,3.36],[-.9,-.03,3.36],[1.25,.85,.42],2);for(let k=1;k<6;k++){const a=k/6*PI;B(-cos(a)*.43-.012,-.045,2.64+sin(a)*.33-.012,-cos(a)*.43+.012,-.035,2.64+sin(a)*.33+.012,LQ)}
 // the hanging lantern in the porch
 B(-.012,-.512,3.3,.012,-.488,zt,IRON,3);B(-.13,-.63,2.88,.13,-.37,3.3,WARMG,2);B(-.16,-.66,2.84,.16,-.34,2.88,[.4,.3,.12],3);B(-.15,-.65,3.3,.15,-.35,3.36,IRON,3);
 lampAt([0,-.5,2.95],[1,.68,.36].map(v=>v*1.1),5.5);halo([0,-.5,3.07],.9,[1,.7,.36]);
 // the landing, out of the porch, and the four steps down to the pavement (the top one level with the landing)
 B(-1.62,-1.67,ZP,1.62,0,0,mul(c,.95),0);
 for(let k=1;k<=3;k++){const y0=-1.67-.32*k,z1=-.17*k;B(-1.62,y0,ZP,1.62,y0+.32,z1,mul(c,.99-k*.03),0)}
 // the front either side of the porch: rusticated stone, the ground floor's tall lit windows, the first floor's over them
 // the front either side of the porch: rusticated stone, the ground floor's tall lit windows, the first floor's over them
 const FY=-D,wall=(x0,x1,z0,z1,col=mul(c,.86))=>Q([x0,FY,z0],[x1,FY,z0],[x1,FY,z1],[x0,FY,z1],col);
 // a window let into the front: its reveals, its sill and head, the glass (lit or dark) with glazing bars, a little way in
 const win=(m,z0,z1,w,lit)=>{Q([m-w/2,FY,z0],[m+w/2,FY,z0],[m+w/2,FY+.2,z0],[m-w/2,FY+.2,z0],mul(c,.85));for(const s of [-1,1])Q([m+s*w/2,FY,z0],[m+s*w/2,FY+.2,z0],[m+s*w/2,FY+.2,z1],[m+s*w/2,FY,z1],mul(c,.65));Q([m-w/2,FY,z1],[m+w/2,FY,z1],[m+w/2,FY+.2,z1],[m-w/2,FY+.2,z1],mul(c,.5));
  Q([m-w/2,FY+.2,z0],[m+w/2,FY+.2,z0],[m+w/2,FY+.2,z1],[m-w/2,FY+.2,z1],lit?[1.25,.86,.46]:[.05,.06,.08],lit?2:6);for(const u of [-w/6,w/6])B(m+u-.02,FY+.17,z0,m+u+.02,FY+.19,z1,mul(c,.4));for(let z=z0+(z1-z0)/4;z<z1-.1;z+=(z1-z0)/4)B(m-w/2,FY+.17,z-.02,m+w/2,FY+.19,z+.02,mul(c,.4));
  B(m-w/2-.1,FY-.1,z0-.12,m+w/2+.1,FY,z0,mul(c,1.05))};
 // a storey of the front from x0 to x1 (x0 < x1), with windows centred at ms, w wide, from wz0 to wz1
 const storey=(x0,x1,z0,z1,ms,w,wz0,wz1,col)=>{let x=x0;for(const m of ms){wall(x,m-w/2,z0,z1,col);wall(m-w/2,m+w/2,z0,wz0,col);wall(m-w/2,m+w/2,wz1,z1,col);win(m,wz0,wz1,w,1);x=m+w/2}wall(x,x1,z0,z1,col)};
 const zg=4.32;
 for(const s of [-1,1]){const ms=[3.3,6.6,9.9].map(m=>s*m).sort((a,b)=>a-b),a=s<0?-14:hw,b=s<0?-hw:14;storey(a,b,ZP,zg,ms,1.36,.32,3.32,mul(c,.86));storey(a,b,zg,9.2,ms,1.36,zg+.6,zg+3.1,c)}
 wall(-hw,hw,zt,zg);storey(-hw,hw,zg,9.2,[0],1.36,zg+.6,zg+3.1,c);
 B(-14,FY,ZP,14,FY+.08,ZP+.5,mul(c,.7));B(-14,FY-.14,zg-.22,14,FY,zg,mul(c,1.08));
 for(const s of [-1,1]){const u=s*1.98;
  B(u-.3,-1.62,ZP,u+.3,-1,ZP+1.0,mul(c,1.02));B(u-.34,-1.66,ZP+1.0,u+.34,-.96,ZP+1.1,mul(c,1.12));                // pedestal
  C(u,-1.3,ZP+1.1,ZP+1.28,.27,.25,mul(c,1.15),0,14);C(u,-1.3,ZP+1.28,zg+.55-.82+.82,.22,.19,mul(c,1.2),0,16);C(u,-1.3,zg+.55,zg+.77,.2,.28,mul(c,1.2),0,14);   // the column
  // the lantern on its iron standard at the foot of the steps
  B(u-.24,-3.2,ZP,u+.24,-2.7,ZP+.72,mul(c,1.0));C(u,-2.95,ZP+.72,1.73,.035,.028,IRON,3,6);C(u,-2.95,1.73,1.8,.05,.14,IRON,3,6);
  B(u-.12,-3.07,1.8,u+.12,-2.83,2.18,WARMG,2);B(u-.17,-3.12,2.18,u+.17,-2.78,2.3,IRON,3);C(u,-2.95,2.3,2.4,.12,.02,IRON,3,6);
  lampAt([u,-2.95,1.95],[1,.66,.34].map(v=>v*1.25),7.5);halo([u,-2.95,2.0],1.05,[1,.7,.36]);
  // a clipped bay in a black planter against the front
  B(s*3.1-.3,-1.72,ZP,s*3.1+.3,-1.12,ZP+.58,[.05,.05,.05]);C(s*3.1,-1.42,ZP+.58,ZP+1.45,.36,.22,[.05,.085,.05],4,8)}
 B(-2.45,-1.72,zg+.77-.82+.82,2.45,-1,zg+1.25,mul(c,1.1));B(-2.55,-1.86,zg+1.25,2.55,-1,zg+1.42,mul(c,1.2));        // the entablature over the columns
 // uplights at the foot of the front, so the stone shows by night
 for(const u of [-9.9,-6.6,6.6,9.9]){lampAt([u,-1.6,1.2],[1,.72,.42].map(v=>v*.35),4.5);halo([u,-1.25,ZP+.1],.25,[1,.75,.45])}
 lampAt([0,.8,1.7],[1,.74,.42].map(v=>v*1.0),6.5);   // (kept last but the fronts': found by its y below)                                                          // the hall's own light, out of the doors (scaled by how far open: see draw)
 // ----- the awning: over the pavement from the kerb to the steps, dark green canvas on brass poles, small lights under it, the runner -----
 {const aw=1.38,x0=K0+.25,x1=-1.05,z0=ZP+2.62,z1=ZP+3.55,CV=[.05,.16,.1],P=(u,y)=>{const t=(y-x0)/(x1-x0);return [u,y,mix(z0,z1,t)+.22*(1-(u/aw)**2)]},Vv=(u,y,d)=>{const p=P(u,y);return [p[0],p[1],p[2]-d]};
  for(let i=0;i<8;i++){const a=-aw+2*aw*i/8,b=-aw+2*aw*(i+1)/8;for(let j=0;j<6;j++){const ya=mix(x0,x1,j/6),yb=mix(x0,x1,(j+1)/6);Q(P(a,ya),P(b,ya),P(b,yb),P(a,yb),CV,4)}
   Q(Vv(a,x0,0),Vv(b,x0,0),Vv(b,x0,.3),Vv(a,x0,.3),mul(CV,.9),4)}
  Q(Vv(.22,x0-.012,.03),Vv(-.22,x0-.012,.03),Vv(-.22,x0-.012,.27),Vv(.22,x0-.012,.27),[.8,.75,.6],0);                              // the cream panel with the number
  for(const s of [-1,1]){for(let j=0;j<6;j++){const ya=mix(x0,x1,j/6),yb=mix(x0,x1,(j+1)/6);Q(Vv(s*aw,ya,0),Vv(s*aw,yb,0),Vv(s*aw,yb,.3),Vv(s*aw,ya,.3),mul(CV,.8),4)}
   const t=Vv(s*aw,x0+.05,-.02);C(s*aw,x0+.05,ZP,t[2],.032,.028,BRASS,3,8);C(s*aw,x0+.05,ZP,ZP+.05,.06,.06,BRASS,3,8);
   for(let j=0;j<4;j++){const p=P(s*(aw-.12),mix(x0+.3,x1-.3,j/3));B(p[0]-.025,p[1]-.025,p[2]-.1,p[0]+.025,p[1]+.025,p[2]-.06,[1.6,1.2,.7],2);halo([p[0],p[1],p[2]-.08],.16,[1,.76,.45]);if(j%2)lampAt([p[0],p[1],p[2]-.35],[1,.72,.42].map(v=>v*.3),4)}}
  Q([-.62,K0+.05,ZP+.008],[.62,K0+.05,ZP+.008],[.62,-2.63,ZP+.008],[-.62,-2.63,ZP+.008],[.2,.025,.03],4)}
 // ----- the pavements, the kerbs, the road; the street's lamps -----
 Q([-60,-1,ZP],[60,-1,ZP],[60,K0,ZP],[-60,K0,ZP],PV,1);Q([-60,K0,ZP],[60,K0,ZP],[60,K0-.02,ZR-.02],[-60,K0-.02,ZR-.02],KB,0);Q([-60,K0+.3,ZP+.003],[60,K0+.3,ZP+.003],[60,K0,ZP+.003],[-60,K0,ZP+.003],mul(KB,1.05),1);
 Q([-60,K0,ZR],[60,K0,ZR],[60,K1,ZR],[-60,K1,ZR],[.075,.075,.08],1);
 Q([-60,K1,ZR-.02],[60,K1,ZR-.02],[60,K1,ZP],[-60,K1,ZP],KB,0);Q([-60,K1,ZP],[60,K1,ZP],[60,F1,ZP],[-60,F1,ZP],PV,1);Q([-60,K1-.3,ZP+.003],[60,K1-.3,ZP+.003],[60,K1,ZP+.003],[-60,K1,ZP+.003],mul(KB,1.05),1);
 const standard=(x,y)=>{const dk=[.07,.085,.08],h=ZR+3.9;C(x,y,ZR,ZR+.35+.14,.2,.15,dk,3,8);C(x,y,ZR+.49,h,.07,.05,dk,3,7);C(x,y,h,h+.1,.2,.2,dk,3,6);C(x,y,h+.1,h+.55,.13,.2,[1.35,1.02,.6],2,6);C(x,y,h+.55,h+.85,.28,.02,dk,3,6);
  lampAt([x,y,h+.2],[1,.66,.32].map(v=>v*1.6),15);halo([x,y,h+.34],1.5,[1,.72,.42])};
 for(const [x,y] of [[10,K1-.55],[-24,K1-.55],[44,K1-.55],[27,K0+.55],[-41,K0+.55]])standard(x,y);
 // ----- the houses opposite: Harbour Heights' painted wooden fronts, a bay window on each, bracketed cornices, lit windows -----
   // (their inside is toward -y: everything let into a front goes that way, everything standing out of it comes +y, into the street)
 {const front=(u0,u1,seed,tint)=>{sd=seed;const n=max(3,Math.round((u1-u0)/3.2)),bw=(u1-u0)/n,g=4.4+rnd()*.5,fh=[3.6+rnd()*.3,3.3,3.0],zf=[ZP,ZP+g];for(const h of fh)zf.push(zf[zf.length-1]+h);const zc=zf[zf.length-1],y=F1;
   const W=(a,b,z0,z1,col=tint)=>Q([b,y,z0],[a,y,z0],[a,y,z1],[b,y,z1],col);
   for(let f=0;f<zf.length-1;f++){const z0=zf[f],z1=zf[f+1],gr=f===0;
    for(let i=0;i<n;i++){const m=u0+bw*(i+.5),w=gr?1.4:1.2,door=gr&&i===(seed%n),a=m-w/2,b=m+w/2,wz0=door?z0:z0+(gr?1.0:.55),wz1=z1-(gr?.9:.7),lit=rnd()<(gr?.55:.45),warm=rnd()<.75;
     W(u0+bw*i,a,z0,z1,gr?mul(tint,.86):tint);W(b,u0+bw*(i+1),z0,z1,gr?mul(tint,.86):tint);W(a,b,wz1,z1,gr?mul(tint,.86):tint);if(wz0>z0)W(a,b,z0,wz0,gr?mul(tint,.86):tint);
     const gl_=door?[.03,.035,.04]:lit?(warm?[1.15,.5,.15]:[1.05,.7,.36]).map(v=>v*(.45+.4*rnd())):[.04,.05,.07];   // lamplight behind curtains: amber, some paler, none coloured
     Q([b,y-.2,wz0],[a,y-.2,wz0],[a,y-.2,wz1],[b,y-.2,wz1],gl_,door?0:lit?2:6);for(const s of [a,b])Q([s,y,wz0],[s,y-.2,wz0],[s,y-.2,wz1],[s,y,wz1],mul(tint,.6));Q([a,y,wz1],[b,y,wz1],[b,y-.2,wz1],[a,y-.2,wz1],mul(tint,.5));Q([a,y-.2,wz0],[b,y-.2,wz0],[b,y,wz0],[a,y,wz0],mul(tint,.8));
     if(!door)for(let z=wz0+(wz1-wz0)/3;z<wz1-.1;z+=(wz1-wz0)/3)B(a,y-.15,z-.02,b,y-.18,z+.02,mul(tint,.35));if(!door)B(m-.02,y-.15,wz0,m+.02,y-.18,wz1,mul(tint,.35));
     B(a-.1,y+.1,wz1,b+.1,y,wz1+.16,mul(tint,1.08));
     if(f===1||f===2&&i%2===0){const bz=z0+.02;B(a-.15,y+.6,bz,b+.15,y,bz+.12,mul(tint,.9));B(a-.15,y+.6,bz+.95,b+.15,y+.56,bz+1.0,IRON,3);for(let u=a-.15;u<=b+.16;u+=.13)B(u-.01,y+.59,bz+.12,u+.01,y+.57,bz+.95,IRON,3)}}
    B(u0,y+.14,z1-.2,u1,y,z1,mul(tint,1.08))}
   const TR=[.88,.85,.76];B(u0,y+.5,zc-.45,u1,y,zc,TR);for(let u=u0+.3;u<u1-.2;u+=.78)B(u-.07,y+.45,zc-1.0,u+.07,y,zc-.45,TR);B(u0,y+.06,zc,u1,y,zc+1.1,tint);B(u0-.05,y+.28,zc+1.1,u1+.05,y-.1,zc+1.3,TR);
   // the bay: three sides out over the pavement, a lit window in each storey of its front
   {const m=seed%2?u0+bw*.5:u1-bw*.5,z0=zf[1],z1=zc-.2;B(m-1.45,y+.95,z0,m+1.45,y,z1,tint,0,0);B(m-1.55,y+1.05,z1,m+1.55,y,z1+.12,TR);B(m-1.5,y+1.0,z0-.15,m+1.5,y,z0,TR);
    for(let f=1;f<zf.length-1;f++){const a=zf[f]+.55,b2=zf[f+1]-.7,lit=rnd()<.6;Q([m+.85,y+.97,a],[m-.85,y+.97,a],[m-.85,y+.97,b2],[m+.85,y+.97,b2],lit?[1.1,.62,.26].map(v=>v*(.55+.35*rnd())):[.04,.05,.07],lit?2:6);B(m-.95,y+1.02,a-.1,m+.95,y+.95,a,TR)}}};
  const PAINT=[[.5,.57,.47],[.72,.64,.48],[.42,.51,.62],[.55,.27,.24],[.62,.62,.64],[.68,.54,.28],[.52,.45,.6],[.78,.75,.68],[.3,.42,.36],[.64,.42,.34]];
  let u=-62,i=0;while(u<62){const w=7.2+rnd()*1.6;front(u,u+w,31+i*7,PAINT[(i*7)%PAINT.length]);i++;u+=w}
  for(const x of [-33,-15,-3,13,30])lampAt([x,F1+1.4,ZP+2.6],[1,.66,.34].map(v=>v*.9),9);
  // the side wall between two houses: a little set back, so the line of fronts is not one flat wall
  for(const x of [-40,-20,1,25,44])Q([x,F1,ZP],[x,F1-.12,ZP],[x,F1-.12,ZP+15],[x,F1,ZP+15],mul(STONE[2],.7))}
 // the sky over the roofs, and the far ends of the street in fog
 Q([-90,-60,ZR-1],[90,-60,ZR-1],[90,-60,60],[-90,-60,60],[0,0,0],5);for(const s of [-1,1])Q([s*62,F1,ZR-1],[s*62,0,ZR-1],[s*62,0,40],[s*62,F1,40],[0,0,0],5);
 // ----- the program -----
 const NLT=24;if(L.length>NLT)L.length=NLT;
 const pr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec3 c;layout(location=3) in float d;uniform mat4 vp;out vec3 w,n,cl;flat out int k;
void main(){w=a;n=b;cl=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}`,`in vec3 w,n,cl;flat in int k;uniform vec3 eye;uniform vec4 clip,LP[${NLT}],LC[${NLT}];uniform int nl;uniform float door;out vec4 frag;
const vec3 FOG=vec3(.040,.052,.090),SKYH=vec3(.075,.07,.085),SKYZ=vec3(.008,.011,.024);
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 sky(vec3 r){float t=clamp(r.z*2.2,0.,1.);return mix(SKYH,SKYZ,sqrt(t))+vec3(.05,.03,.02)*exp(-abs(r.z)*14.);}
void main(){if(dot(vec4(w,1.),clip)<0.)discard;vec3 V=normalize(eye-w),N=normalize(n);if(dot(N,V)<0.)N=-N;float dist=length(eye-w);
 if(k==5){vec3 r=-V;frag=vec4(1.-exp(-mix(sky(r),FOG,.55)*1.5),1.);return;}
 vec3 base=cl,col;float sh=24.,gl=.04,wet=0.;
 if(k==1){float g=hs(floor(w.xy*7.)),pud=smoothstep(.55,.8,hs(floor(w.xy*.9+3.)));base*=.82+.3*g;wet=.45+.45*pud;sh=mix(60.,400.,pud);gl=mix(.5,1.4,pud);}
 if(k==0&&abs(N.z)<.3&&dist<40.){float cz=w.z/.42,j=step(fract(cz),.07),h=abs(N.x)>.5?w.y:w.x,jv=step(fract(h/.95+.5*floor(cz)),.035);base*=(1.-.45*max(j,jv))*(.93+.14*hs(vec2(floor(cz),floor(h/.95+.5*floor(cz)))));}
 if(k==3){sh=60.;gl=.7;}if(k==4){base*=.95+.1*hs(floor(w.xz*40.));gl=.02;}
 vec3 dif=vec3(.05,.058,.08)*(.6+.4*N.z)+vec3(.02,.016,.012),spc=vec3(0.);
 for(int i=0;i<${NLT};i++){if(i>=nl)break;vec3 l=LP[i].xyz-w;float r2=dot(l,l),R=LP[i].w;if(r2>R*R*4.)continue;float x=clamp(1.-r2/(R*R),0.,1.),a=x*x/(1.+r2*.35);vec3 Ld=l*inversesqrt(r2),H=normalize(Ld+V);
  vec3 lc=LC[i].rgb*(LC[i].w>.5?door:1.);dif+=lc*a*max(dot(N,Ld),0.)*2.2;
  // a wet street mirrors a lamp far beyond its own light: the streak below it reaches across the road
  float aw=(k==1)?min(1.,6./(1.+r2*.02)):a;spc+=lc*aw*pow(max(dot(N,H),0.),sh)*gl;}
 if(k==2)col=base*(1.+.25*hs(floor(w.xz*1.3)));   // a lit window: a little uneven, and the fog takes less of it than of the stone (below)else if(k==6){vec3 r=reflect(-V,N);col=base*dif+sky(r)*.25*(.04+.96*pow(1.-max(dot(N,V),0.),5.))+spc*.8;}
 else{col=base*dif+spc;if(k==1){vec3 r=reflect(-V,N);col+=sky(r)*wet*.35*(.05+.95*pow(1.-max(dot(N,V),0.),5.));}}
 col=mix(col,FOG,(1.-exp(-dist*.030))*(k==2?.45:1.));
 col=1.-exp(-col*1.5);col=pow(col,vec3(1.03,1.0,.97));frag=vec4(col,1.);}`);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
 [[0,3,0],[1,3,12],[2,3,24],[3,1,36]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)});gl.bindVertexArray(null);const NV=V.length/10;V.length=0;
 const LPv=new Float32Array(NLT*4),LCv=new Float32Array(NLT*4);L.forEach((l,i)=>{LPv.set([...l.p,l.r],i*4);LCv.set([...l.c,i===L.length-1?0:0],i*4)});
 // the hall's light (the one at y 0.8) goes with the doors
 {const h=L.findIndex(l=>l.p[1]>.5);if(h>=0)LCv[h*4+3]=1}
 // ----- the cars at the kerb: the courtyard's meshes (../courtyard/media, packed by build.py as DATA.street) -----
 const carPr=program(`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 c;uniform mat4 vp,model;out vec3 w,n,cl,o;flat out int k;
void main(){o=a*(32767./9000.);vec4 W=model*vec4(o,1.);w=W.xyz;n=mat3(model)*b;cl=c.rgb;k=int(c.a*255.+.5);gl_Position=vp*W;}`,`in vec3 w,n,cl,o;flat in int k;uniform vec3 eye,paint;uniform float own;uniform vec4 clip,LP[${NLT}],LC[${NLT}];uniform int nl;uniform float door;out vec4 frag;
const vec3 FOG=vec3(.040,.052,.090),SKYH=vec3(.075,.07,.085),SKYZ=vec3(.008,.011,.024);
vec3 env(vec3 r){float t=clamp(r.z*2.2,0.,1.);vec3 s=mix(SKYH,SKYZ,sqrt(t))+vec3(.05,.03,.02)*exp(-abs(r.z)*14.);return r.z<0.?mix(s,vec3(.02,.02,.024),smoothstep(0.,-.2,r.z)):s;}
// cars-shade: the one car material (racekit/carmat.js), lit by this street's own lamps, sky and ambient
#define CMG 2.6
#define CM_NL ${NLT}
vec3 cEnv(vec3 R,float r){return env(R)*1.6;}
vec3 cIrr(vec3 N){return (vec3(.028,.034,.05)*(.6+.4*N.z)+vec3(.01))*CMG;}
vec3 cKey(int i,vec3 w,vec3 N,out vec3 L){vec3 l=LP[i].xyz-w;float r2=max(dot(l,l),1e-6),R=LP[i].w;L=l*inversesqrt(r2);if(i>=nl||r2>R*R)return vec3(0.);float x=clamp(1.-r2/(R*R),0.,1.);return LC[i].rgb*(LC[i].w>.5?door:1.)*x*x/(1.+r2*.35)*2.2*CMG;}
${CARMAT_CORE}
void main(){if(dot(vec4(w,1.),clip)<0.)discard;vec3 V=normalize(eye-w),N=normalize(n);if(dot(V,N)<0.)N=-N;vec3 base=cl,emit=vec3(0.);
 int m=k==1&&dot(cl,vec3(.33))>.35?4:k;float al=1.;vec3 col=cmSurface(m,m==4&&own<.5?paint:cl,N,V,w,o,own>.5&&k==4?1.:0.,0.,0.,m==5?1.:cmAO(o,N.z,own>.5?vec4(1.106,-1.165,.318,.7):vec4(1.2,-1.28,.33,.76),m),al);   // cars-shade
 col=mix(col,FOG,1.-exp(-length(eye-w)*.030));col=1.-exp(-col*1.5);col=pow(col,vec3(1.03,1.,.97));frag=vec4(col,1.);}`);
 const mesh={},S=DATA.street||{},I=DATA.streetInfo||{};
 for(const name in I){const d=S[name],m=I[name];if(!d||!d.length)continue;const n=m.verts,v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d.subarray(0,n*14),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,true,14,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,14,6);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,14,10);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(d.slice(n*14).buffer),gl.STATIC_DRAW);gl.bindVertexArray(null);mesh[name]={v,n:m.opaque[1]+m.glass[1]};S[name]=null}
 // a car facing a (radians against the road's metres, as on the race page): its forward (the model's +y) is (-cos a, sin a) here (road metres run -x,
 // across the road +y), its right side (+x) is (sin a, cos a); a = 0 is nose west, the guests' cars
 const pose=(x,y,a)=>new Float32Array([sin(a),cos(a),0,0,-cos(a),sin(a),0,0,0,0,1,0,x,y,ZR,1]);
 const car=(name,x,y,paint,own=0,a=0)=>({name,paint,own,M:pose(x,y,a)});
 // the 911 where he stopped it (1.5 m short of the house's middle and 3.92 m out, nose east, when there are no flags)
 const parked=()=>{const G=window.Sign13,f=k=>G&&G.flag?G.flag('libra.park.'+k):undefined,ds=f('s'),x=f('x'),a=f('a');
  return typeof ds==='number'&&typeof x==='number'&&typeof a==='number'?[1.5-ds,x-9.6,a]:[1.5,-5.68,PI]};
 const CARS=[car('porsche',...parked().slice(0,2),[0,0,0],1,parked()[2]),car('v10',-5.9,-5.65,[.5,.5,.52]),car('tourer',-12.4,-5.65,[.022,.042,.135]),car('tourer',12.5,-5.65,[.03,.11,.06])];
 for(const h of G)glows.push({...h,out:1});
 const isOpen=()=>DOORS[0].a>.01||DOORS[1].a>.01;
 return {open:isOpen,lamps:L,
  draw(vp,eye,clip){if(!isOpen())return;const dr=clamp(max(DOORS[0].a,DOORS[1].a)/1.2,0,1);
   gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.vp,false,vp);gl.uniform3fv(pr.u.eye,eye);gl.uniform4fv(pr.u.clip,clip);gl.uniform4fv(pr.u.LP,LPv);gl.uniform4fv(pr.u.LC,LCv);gl.uniform1i(pr.u.nl,L.length);gl.uniform1f(pr.u.door,dr);
   gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,NV);
   gl.useProgram(carPr.p);gl.uniformMatrix4fv(carPr.u.vp,false,vp);gl.uniform3fv(carPr.u.eye,eye);gl.uniform4fv(carPr.u.clip,clip);gl.uniform4fv(carPr.u.LP,LPv);gl.uniform4fv(carPr.u.LC,LCv);gl.uniform1i(carPr.u.nl,L.length);gl.uniform1f(carPr.u.door,dr);
   for(const k of CARS){const m=mesh[k.name];if(!m)continue;gl.uniformMatrix4fv(carPr.u.model,false,k.M);gl.uniform3fv(carPr.u.paint,k.paint);gl.uniform1f(carPr.u.own,k.own);gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
   gl.bindVertexArray(null)}}})();
