// shader text for the character program (fragment): declare W_DECL with the other uniforms, put W_MAT before the light call and W_SPEC after it
const W_DECL='in vec4 vk;uniform float fem,blink;uniform float halfRed;uniform vec2 gaze;uniform vec3 fskin,shoe,metal;const vec2 CO=vec2(.779297,.541992),CS=vec2(.046875,.09375);',
W_MAT=`vec3 spt=vec3(1.);if(fem>3.5){vec3 q=texture(atlas,uv).rgb;N=normalize(n);if(dot(N,V)<0.)N=-N;                          // the cast of castkit/forge.py (kind 4): the picture has every colour; vk.y shade, vk.z gloss, vk.w 1 hair, 2 metal
  base=pow(q,vec3(1.75))*(vk.w*255.>.5&&vk.w*255.<1.5?hair:k==1?sweater:k==3?trousers:k==9?shoe:vec3(1.));if(k==5)base*=mix(vec3(1.),skin,smoothstep(.2,.45,1.-base.b/max(base.r,.01)));base=mix(vec3(dot(base,vec3(.35,.45,.2))),base,.74)*(1.-vk.y);float pt=vk.w*255.;gloss=vk.z*.22;sh=10.+30.*vk.z;if(pt>.5&&pt<1.5){gloss=.10;sh=12.;spt=base/max(max(base.r,base.g),max(base.b,.02));}else if(pt>1.5){gloss=1.1;sh=40.;spt=base/max(max(base.r,base.g),max(base.b,.02))*1.2;}}
 else if(fem>1.5){float g=vk.z,pt=vk.w;if(fem<2.5||k>4)N=normalize(n);if(fem<2.5||k>4){float nv=dot(N,V);if(nv<.04)N=normalize(N+V*(.04-nv));}                          // men: cloth comes from detail maps (red = folds, green = trousers, blue = third colour)
  if(k==6||k==8||k==5||k==9){vec3 q=k==5&&pt>.5?vec3(.5,0.,0.):texture(atlas,uv).rgb;float f=q.r*2.,hx=dFdx(f),hy=dFdy(f);vec3 a=dFdx(w),b=dFdy(w),r1=cross(b,N),r2=cross(N,a);float dt=dot(a,r1),far=length(a)+length(b);
   vec3 gr=sign(dt)*(hx*r1+hy*r2)*.0034*smoothstep(.012,.002,far);N=normalize(abs(dt)*N-gr);f=pow(f,1.25);
   if(k==5){base=fskin*skin*mix(1.,f,.8)*(1.-vk.y);if(fem<2.5)base*=base*.35+.72;gloss=.06;sh=13.;}
   else if(k==9){base=shoe*f;gloss=.30;sh=26.;}
   else {vec3 c=pt>.5?metal:mix(mix(sweater,trousers,q.g),shirt,q.b);base=c*f+.0035*f;float fz=1.-max(dot(N,V),0.);base*=1.+(fem>2.5&&k==6?1.5:.7)*fz*fz;gloss=g*.30*f;sh=7.+26.*g;spt=mix(vec3(1.),c*3.+.15,.5);}}
  else if(k==1&&fem>2.5){base=mix(base,fskin*skin,pt);float ld=smoothstep(.12,.5,vk.y)*smoothstep(.05,.6,blink);base=mix(base,fskin*skin*vec3(.86,.78,.72),ld)*(1.-.7*smoothstep(.90,.99,vk.y)*blink);N=normalize(mix(N,V,ld*.55));}   // Eli (kind 3): head, hair, eyes and crest are drawn as the hero's always were
  else if(k==1){vec3 q=texture(atlas,uv).rgb;base=mix(q,fskin,pt)*skin;base*=(base*.35+.72)*(1.-vk.y);gloss=.06;sh=13.;}
  else if(k==2&&fem<2.5){if(vk.w>.02){float c=uv.x*1900.,a=fract(sin(floor(c)*91.7)*437.6),b2=fract(sin(floor(c+1.)*91.7)*437.6);if(vk.w*1.05>mix(a,b2,fract(c))*.75+.25)discard;}vec3 Nh=normalize(n);float dv=dot(Nh,V),sd=1.-vk.y,l=base.g/max(hair.g,.02);if(dv<0.){Nh=-Nh;dv=-dv;}if(dv<.38)Nh=normalize(Nh+V*(.38-dv));N=Nh;base*=2.*(.28+.72*sd);base*=mix(vec3(.94,.80,.62),vec3(1.),smoothstep(.10,.50,l*sd));gloss=.20*sd*smoothstep(.25,.75,l);sh=11.;spt=hair/max(max(hair.r,hair.g),hair.b)*(.35+1.1*hair.g);}   // school hair: a grey strand sheet times the look's colour, browner in the depth
  else if(k==14){vec2 q=uv*12.,gx=dFdx(q),gy=dFdy(q);float kd=min(floor(vk.w*4.+.02),3.),cv=min((vk.w-.25*kd)*4.2,1.),c=textureGrad(atlas,CO+fract(q*.23+.37)*CS,gx*.23*CS,gy*.23*CS).r;vec2 hh=textureGrad(atlas,CO+fract(q)*CS,gx*CS,gy*CS).rg;float h=kd==1.?hh.g:hh.r,H=kd==1.?h*.92+c*.12:h*.78+c*.30;   // coiled hair: thin layers cut out by a picture of small coils (coils.py); vk.z = height of the layer, vk.w = cover, in thirds: coils, cropped straight hair, waves
   if(kd>2.5){vec2 p=q*.5;H=h*.22+.82*textureGrad(atlas,CO+fract(p)*CS,gx*.5*CS,gy*.5*CS).b;}
   else if(kd>1.5){float r=acos(clamp(dot(normalize(rest-vec3(1.25,.022,1.335)),vec3(.0998,.5188,.8480)),-1.,1.))*.085;H=h*.38+(.5+.5*sin(r*900.+(c-.5)*6.))*.62;}
   if(H<vk.z*.95||h<.85-cv)discard;N=normalize(n);if(dot(N,V)<0.)N=-N;vec3 a=dFdx(w),b=dFdy(w),r1=cross(b,N),r2=cross(N,a);float dt=dot(a,r1),far=length(a)+length(b);N=normalize(abs(dt)*N-sign(dt)*(dFdx(H)*r1+dFdy(H)*r2)*.0011*smoothstep(.006,.0008,far)+1e-12*N);
   float nv=max(dot(N,V),0.);if(nv<.15)N=normalize(N+V*(.15-nv));base=hair*(.22+1.15*H*H)*(1.-vk.y)*1.25+hair*.35*pow(1.-nv,3.);gloss=.035;sh=6.;spt=hair/max(max(hair.r,hair.g),hair.b);}
  else if(k==13){vec4 q=texture(atlas,uv);if(q.a<.45)discard;base=q.rgb*q.rgb*1.1;gloss=g*.5;sh=12.+30.*g;spt=q.rgb;}                                                                  // crest, tie, buttons, wire, lashes: colours of their own
  else if(k==11){float tz=rest.z*2600.;base=pt>.5?metal:metal*mix(.62,.38+.62*step(0.,sin(tz)),smoothstep(1.6,.6,fwidth(tz)));gloss=.5;sh=30.;}      // zip teeth; pt 1: the pull
  else if(k==3&&fem<2.5){float x=g*4.-2.,lid=mix(.75-.5*.17,.29,blink)-.045*x*x;vec3 ey=texture(atlas,uv-gaze).rgb;base=ey*ey*(1.6-.75*ey)*(1.-.45*smoothstep(lid-.16,lid,pt));gloss=.38;sh=80.;   // lids: resting a little lower than the mesh has them, closing with blink
   if(pt>lid){base=fskin*skin*vec3(.86,.76,.72);base*=base*.35+.72;gloss=.06;sh=13.;}base=mix(base,vec3(.016,.011,.010),.9*smoothstep(lid-.05,lid-.015,pt)*smoothstep(lid+.07,lid+.03,pt));}
  else if(k==12){float nv=1.-abs(dot(N,V)),fl=smoothstep(.69,.71,g);base=pt>.5?vec3(.42,.19,.04):mix(mix(vec3(.34,.145,.028),vec3(.10,.11,.125),fl),vec3(.32,.34,.38),pow(nv,3.)+.35*smoothstep(.95,.99,g)+.3*smoothstep(.10,.05,g));gloss=1.5;sh=70.;}}   // tumbler: amber drink to two thirds, clear above it
 else if(fem>.5){float sd=1.-vk.y,g=vk.z;gloss=g*.45;sh=mix(9.,30.,g);
  if(k==5){base=fskin*skin*pow(vec3(sd),vec3(.55,.85,.95));gloss=.07;sh=14.;}
  else if(k==1){vec4 q=texture(atlas,uv);float m=clamp(q.a*2.-1.,0.,1.),wet=max(0.,g-.14);base=mix(vec3(.050,.034,.026)*hair,q.rgb*skin,m);gloss=min(.07,g*.7)*m+wet*.42;sh=14.+50.*wet;}
  else if(k==2){vec3 Nh=normalize(n);float dv=dot(Nh,V),lum=base.g/max(hair.g,.05);base*=(.30+.70*sd)*(dv<0.?.62:1.);if(dv<.38)Nh=normalize(Nh+V*(.38-dv));N=Nh;
   gloss=.13*sd*smoothstep(.02,.12,lum)*(dv<0.?.3:1.);sh=9.;spt=hair/max(max(hair.r,hair.g),hair.b)*(.45+.14*min(hair.g,3.));}
  else if(k==3){gloss=.45;sh=90.;vec2 e=fract(uv*vec2(6.,4.));float x=e.x*2.-1.,lid=mix(.24,.665-.09*x*x,blink);if(blink>.02&&(e.y<lid||blink>.9)){base=fskin*skin*vec3(.60,.44,.39)*(1.-.3*smoothstep(.40,.24,e.y));base=mix(base,vec3(.014,.010,.011),smoothstep(lid-.05,lid-.02,e.y));gloss=.08;sh=14.;}}
  else if(k==8&&vk.w>0.){float nv=1.-max(dot(N,V),0.);base=vk.w*255.<1.5?mix(fskin*skin*.20+.004,vec3(.010),.35+.6*nv):fskin*skin*mix(vec3(.62,.56,.52),vec3(.34,.28,.25),nv);base*=.55+.45*sd;gloss=.10;sh=16.;}   // stockings: part 1 sheer black, part 2 tan
  else if(k==6||k==8){vec3 c=k==6?(vk.w>0.?shirt:sweater):trousers;float sat=smoothstep(.2,.5,g);base=c*(.45+.55*sd);gloss=mix(.05,.75,sat)*(.3+.7*sd);sh=mix(7.,20.,sat);spt=mix(vec3(1.),c*1.9+.06,sat*.85+.1);}
  else if(k==9){base=shoe*sd;gloss=.55;sh=34.;}
  else if(k==11){base=metal*.55;gloss=1.3;sh=44.;spt=metal*1.3;}
  else if(k==12){base=vk.w*255.>.5?vec3(.62,.42,.16):vec3(.16,.17,.19);gloss=1.5;sh=70.;}}
 // exactly half of his face red, a straight line down the middle (Charlie, Saturday evening: k.halfRed): the face's skin on one side of the head's middle (rest x 1.25), from the jaw up,
 // the face only: the head's skin mesh goes on round the back of the neck under the hair (+y), and that half-collar of red showed from behind as a bright patch
 if(halfRed>.5&&k==5&&rest.z>1.17&&abs(rest.x-1.25)<.2){float r=smoothstep(-.0015,.0015,rest.x-1.25)*smoothstep(.028,.004,rest.y);base=mix(base,vec3(dot(base,vec3(.35,.45,.2)))*vec3(2.5,.30,.24)+vec3(.03,0.,0.),r*.92);}`,
W_SPEC='sp*=spt;';

// vertex shader: W_VDECL with the other inputs, W_VPOS at the start of main (a is the position attribute; use ap in its place)
const W_VDECL='layout(location=6) in vec4 s0;layout(location=7) in vec4 s1;layout(location=8) in vec4 s2;layout(location=9) in vec4 s3;uniform vec4 mv;',
W_VPOS='vec3 ap=a+s0.xyz*mv.x+s1.xyz*mv.y+s2.xyz*mv.z+s3.xyz*mv.w;';
