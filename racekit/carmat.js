// ---------- cars-shade (polish, 23 Dec 2026): THE car material, one text for every page that draws a car ----------
// Every vehicle surface is shaded here, in linear light: the race pages (racekit/engine.js, packed first by racekit/pack.py) and the walked pages
// (courtyard, Altair Street, Elysium, the Observatory, Beaumont: their build.py puts this file in). The same 911 is the same burgundy, the same
// lacquer, glass, chrome and lamps everywhere; only the light differs, and each page supplies that light itself, before CARMAT_CORE:
//   vec3 cEnv(vec3 R,float rough)          what a surface mirrors (the sky and tree line by day, the city or the woods at night, the room inside)
//   vec3 cIrr(vec3 N)                      the light from all round, as it falls on a surface facing N
//   vec3 cKey(int i,vec3 w,vec3 N,out vec3 L)   light i (its colour times its shadow and fall-off; L towards it), for i < CM_NL
//   #define CM_NL n                        how many lights cKey knows (a constant or a uniform int)
//   #define CM_FLAKE                       (optional) the page has paintFlake(b,N,V,L,C) and finish.x (racekit's paint finish)
// and then calls
//   vec3 cmSurface(int k,vec3 base,vec3 N,vec3 V,vec3 w,vec3 lp,float me,float lit,float brk,float ao,inout float alpha)
// k: 0 rubber and black trim, 1 satin (the V10's body, satin trims), 2 chrome and brightwork, 3 alloy, 4 paint, 5 glass, 6 tail lamp, 7 head lamp;
// base: the vertex (or paint) colour as stored (sRGB); lp: the point in the part's own metres (lamp ribs and flutes); me: 1 on the 911's own
// vertex-coloured burgundy body; lit: head and tail lamps burning (0..1); brk: brake (0..1); ao: carAO() or the page's own; alpha: glass (in/out).
// The result is linear radiance: a page tone-maps it as it does everything else (dyTone by day, pow 1/2.2 by night on a race road, the
// walked pages' own exposure curve).
//   float cmAO(vec3 q,float nz,vec4 A,int k)   the car's own shade from where a point lies on the car: q in the car's frame (x right, y forward,
//                                              z up from the road), nz the normal's up component, A = front axle y, rear axle y, wheel radius, half track
const CARMAT_PAINT={me:[.47,1.45,.9],axles911:[1.106,-1.165,.318,.7]};   // the 911's vertex colour (118,20,41) deepened to a wine red (~#6e2a34) in linear light
const CARMAT_CORE=`
float cmDirt=0.;   // r-cars: road grime on this pixel (0 clean .. 1), set by a page before cmSurface (racekit's carSurface); it dulls the lacquer
vec3 cmLin(vec3 c){return pow(max(c,0.),vec3(2.2));}
float cmBlinn(float nh,float n){return (n+8.)*.0398*pow(nh,n);}
float cmAO(vec3 q,float nz,vec4 A,int k){
 if(A.z<=0.)return 1.;
 float r=A.z,lo=smoothstep(.04,.5,q.z),down=clamp(-nz,0.,1.),ao=mix(1.,mix(.3,1.,lo),.2+.8*down);   // the road shades the underside and the sills
 for(int i=0;i<2;i++){vec2 d=vec2(q.y-(i==0?A.x:A.y),q.z-r);float dd=length(d);
  float inner=smoothstep(A.w+.17,A.w-.12,abs(q.x)),up=smoothstep(-.4*r,.55*r,d.y),near=1.-smoothstep(r+.05,r+.32,dd);
  ao*=1.-near*up*mix(.3,.78,inner)*(k==4?.45:1.);}   // under the arch: the top of the tyre, the inner rim, the well
 return clamp(ao,.1,1.);}
#ifndef CM_KS
#define CM_KS 1.
#endif
vec3 cmSurface(int m,vec3 base,vec3 N,vec3 V,vec3 w,vec3 lp,float me,float lit,float brk,float ao,inout float alpha){
 float nv=clamp(dot(N,V),0.,1.),F5=pow(1.-nv,5.),so=mix(1.,ao,.75);
 vec3 R=reflect(-V,N),b=cmLin(base),o=vec3(0.),L,C;
 if(m==4&&me>.5)b*=vec3(${CARMAT_PAINT.me.join(',')});   // the 911: burgundy
 if(m==4||m==1){   // paint: a base coat with a metallic sheen under a clear coat (Schlick, F0 .04); satin: a thinner, rougher coat
  float coat=(m==4?1.:.5)*(1.-.85*cmDirt),F0=m==4?.07:.04,F=F0+(1.-F0)*F5,ro=m==4?.02+.4*cmDirt:.22;   // a deep waxed lacquer: a little more than glass's .04, so a roof or bonnet seen from above still carries the sky
  vec3 dif=cIrr(N)*ao;
  o+=cEnv(R,ro)*F*coat*so;
  for(int i=0;i<CM_NL;i++){C=cKey(i,w,N,L);float nl=max(dot(N,L),0.);if(nl<=0.)continue;vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),Fh=.04+.96*pow(1.-max(dot(V,H),0.),5.);
   dif+=C*nl;o+=C*nl*(Fh*coat*CM_KS*(cmBlinn(nh,m==4?1600.:140.)+.35*cmBlinn(nh,90.))+mix(b,vec3(dot(b,vec3(.3333))),.5)*.2*cmBlinn(nh,28.)*(m==4?1.:.4));   // the base coat's own sheen: small and greyed, so a panel facing the light shows the lamp or the sky, not a blot of its own colour
#ifdef CM_FLAKE
   if(m==4&&finish.x>0.)o+=paintFlake(b,N,V,L,C*.5);
#endif
  }
  o+=b*dif*(1.-F*coat);
 }else if(m==2){   // chrome and brightwork: a mirror tinted by the metal
  float l=max(max(b.r,b.g),max(b.b,.002));vec3 F0=mix(vec3(.5),b/l*.5,.25);
  o=F0*(cEnv(R,.06)*so+cIrr(N)*.06*ao);
  for(int i=0;i<CM_NL;i++){C=cKey(i,w,N,L);float nl=max(dot(N,L),0.);vec3 H=normalize(L+V);o+=F0*C*nl*cmBlinn(max(dot(N,H),0.),500.);}
 }else if(m==3){   // alloy: a dull mirror that keeps its own silver
  vec3 F0=clamp(b*1.15,0.,.9)*(1.-.6*cmDirt);o=F0*(cEnv(R,.32+.5*cmDirt)*.8*so+cIrr(N)*.25*ao)+b*cIrr(N)*.3*cmDirt*ao;   // r-cars: brake dust dulls an alloy wheel
  for(int i=0;i<CM_NL;i++){C=cKey(i,w,N,L);float nl=max(dot(N,L),0.);vec3 H=normalize(L+V);o+=F0*C*nl*(.25+cmBlinn(max(dot(N,H),0.),60.));}
 }else if(m==5){   // glass: tinted, a reflection by Fresnel laid over what is seen through it (the page blends it with alpha)
  float F=.07+.93*F5;vec3 rf=cEnv(R,0.)*F*1.3*so;
  for(int i=0;i<CM_NL;i++){C=cKey(i,w,N,L);float nl=max(dot(N,L),0.);vec3 H=normalize(L+V);rf+=C*nl*F*CM_KS*cmBlinn(max(dot(N,H),0.),2400.);}
  o=b*cIrr(N)*.6+rf/max(alpha,.05);
 }else if(m==6){   // tail lamp: a ribbed red lens; lit, it glows, brighter on the brake
  float rib=.78+.22*smoothstep(.2,.8,abs(fract(lp.z*70.)-.5)*2.)*(1.-smoothstep(.4,1.,fwidth(lp.z*70.)));
  vec3 F=vec3(.04+.96*F5);o=b*.55*(cIrr(N)*ao)+cEnv(R,.03)*F*so+b*rib*(1.3*lit+3.2*brk)+vec3(.9,.03,.01)*brk*.6;
  for(int i=0;i<CM_NL;i++){C=cKey(i,w,N,L);float nl=max(dot(N,L),0.);vec3 H=normalize(L+V);o+=C*nl*(b*.4+F*cmBlinn(max(dot(N,H),0.),900.));}
 }else if(m==7){   // head lamp: a fluted glass lens over a chrome reflector; lit, a hot core where it looks at you
  bool amber=base.r>base.b*1.8;float fl=1.-smoothstep(.35,1.,fwidth(lp.x*160.)),flute=.82+.18*fl*abs(sin(lp.x*502.)),F=.04+.96*F5;
  vec3 refl=cEnv(reflect(-V,normalize(N+vec3(sin(lp.x*502.)*.18*fl,0.,0.))),.05)*(amber?b*1.5:vec3(.55))*flute;
  o=refl*so+cEnv(R,0.)*F*so+b*cIrr(N)*.25*ao;
  for(int i=0;i<CM_NL;i++){C=cKey(i,w,N,L);float nl=max(dot(N,L),0.);vec3 H=normalize(L+V);o+=C*nl*(b*.2+(F+.3)*cmBlinn(max(dot(N,H),0.),700.));}
  o+=b*lit*(amber?.3:1.)*flute*(1.1+4.*pow(nv,2.5));
 }else{   // rubber and black trim: a soft broad sheen, never a lacquer
  float F=.04+.96*F5;o=b*cIrr(N)*ao+cEnv(R,.7)*F*.45*so;
  for(int i=0;i<CM_NL;i++){C=cKey(i,w,N,L);float nl=max(dot(N,L),0.);vec3 H=normalize(L+V);o+=C*nl*(b+F*.35*cmBlinn(max(dot(N,H),0.),14.));}
 }
 return o;}
`;
