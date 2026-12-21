// shader text for the character program (fragment): declare W_DECL with the other uniforms, put W_MAT before the light call and W_SPEC after it
const W_DECL='in vec4 vk;uniform float fem,blink;uniform vec3 fskin,shoe,metal;',
W_MAT=`vec3 spt=vec3(1.);float see=1.;if(fem>1.5){float g=vk.z,pt=vk.w;N=normalize(n);{float nv=dot(N,V);if(nv<.04)N=normalize(N+V*(.04-nv));}                          // men: cloth comes from detail maps (red = folds, green = trousers, blue = third colour)
  if(k==6||k==8||k==5||k==9){vec3 q=k==5&&pt>.5?vec3(.5,0.,0.):texture(atlas,uv).rgb;float f=q.r*2.,hx=dFdx(f),hy=dFdy(f);vec3 a=dFdx(w),b=dFdy(w),r1=cross(b,N),r2=cross(N,a);float dt=dot(a,r1),far=length(a)+length(b);
   vec3 gr=sign(dt)*(hx*r1+hy*r2)*.0034*smoothstep(.012,.002,far);N=normalize(abs(dt)*N-gr);f=pow(f,1.25);
   if(k==5){base=fskin*skin*mix(1.,f,.8);base*=(base*.35+.72)*(1.-vk.y);gloss=.06;sh=13.;}
   else if(k==9){base=shoe*f;gloss=.30;sh=26.;}
   else {vec3 c=pt>.5?metal:mix(mix(sweater,trousers,q.g),shirt,q.b);base=c*f+.0035*f;float fz=1.-max(dot(N,V),0.);base*=1.+.7*fz*fz;gloss=g*.30*f;sh=7.+26.*g;spt=mix(vec3(1.),c*3.+.15,.5);}}
  else if(k==1){vec3 q=texture(atlas,uv).rgb;base=mix(q,fskin,pt)*skin;base*=(base*.35+.72)*(1.-vk.y);gloss=.06;sh=13.;}
  else if(k==3){float x=g*4.-2.,lid=mix(.75-.5*.17,.29,blink)-.045*x*x;base=texture(atlas,uv).rgb*.66*(1.-.45*smoothstep(lid-.16,lid,pt));gloss=.38;sh=80.;   // lids: resting a little lower than the mesh has them, closing with blink
   if(pt>lid){base=fskin*skin*vec3(.86,.76,.72);base*=base*.35+.72;gloss=.06;sh=13.;}base=mix(base,vec3(.016,.011,.010),.9*smoothstep(lid-.05,lid-.015,pt)*smoothstep(lid+.07,lid+.03,pt));}
  else if(k==12){float nv=1.-abs(dot(N,V)),fl=smoothstep(.69,.71,g);base=pt>.5?vec3(.42,.19,.04):mix(mix(vec3(.34,.145,.028),vec3(.10,.11,.125),fl),vec3(.32,.34,.38),pow(nv,3.)+.35*smoothstep(.95,.99,g)+.3*smoothstep(.10,.05,g));see=pt>.5?.72:mix(mix(.62,.10,fl),1.,.8*pow(nv,3.)+.3*smoothstep(.95,.99,g));gloss=1.5;sh=70.;}}   // tumbler: amber drink to two thirds, clear above it; see: how much it hides
 else if(fem>.5){float sd=1.-vk.y,g=vk.z;gloss=g*.45;sh=mix(9.,30.,g);
  if(k==5){base=fskin*skin*pow(vec3(sd),vec3(.55,.85,.95));gloss=.07;sh=14.;}
  else if(k==1){vec4 q=texture(atlas,uv);float m=clamp(q.a*2.-1.,0.,1.),wet=max(0.,g-.14);base=mix(vec3(.050,.034,.026)*hair,q.rgb*skin,m);gloss=.07*m+wet*.42;sh=14.+50.*wet;}
  else if(k==2){vec3 Nh=normalize(n);float dv=dot(Nh,V),lum=base.g/max(hair.g,.05);base*=(.30+.70*sd)*(dv<0.?.62:1.);if(dv<.38)Nh=normalize(Nh+V*(.38-dv));N=Nh;
   gloss=.13*sd*smoothstep(.02,.12,lum)*(dv<0.?.3:1.);sh=9.;spt=hair/max(max(hair.r,hair.g),hair.b)*(.45+.14*min(hair.g,3.));}
  else if(k==3){gloss=.45;sh=90.;vec2 e=fract(uv*vec2(6.,4.));float x=e.x*2.-1.,lid=mix(.24,.665-.09*x*x,blink);if(blink>.02&&(e.y<lid||blink>.9)){base=fskin*skin*vec3(.60,.44,.39)*(1.-.3*smoothstep(.40,.24,e.y));base=mix(base,vec3(.014,.010,.011),smoothstep(lid-.05,lid-.02,e.y));gloss=.08;sh=14.;}}
  else if(k==6||k==8){vec3 c=k==6?sweater:trousers;float sat=smoothstep(.2,.5,g);base=c*(.45+.55*sd);gloss=mix(.05,.75,sat)*(.3+.7*sd);sh=mix(7.,20.,sat);spt=mix(vec3(1.),c*1.9+.06,sat*.85+.1);}
  else if(k==9){base=shoe*sd;gloss=.55;sh=34.;}
  else if(k==11){base=metal*.55;gloss=1.3;sh=44.;spt=metal*1.3;}
  else if(k==12){float nv=1.-abs(dot(N,V)),in_=step(.5,vk.w*255.);base=mix(vec3(.30,.33,.38),vec3(.80,.60,.27),in_);see=mix(.07+.55*pow(nv,2.5),.34+.30*nv,in_);gloss=1.5;sh=90.;}}`,
W_SPEC='sp*=spt;';
