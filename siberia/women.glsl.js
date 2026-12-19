// shader text for the character program (fragment): declare W_DECL with the other uniforms, put W_MAT before the light call and W_SPEC after it
const W_DECL='in vec4 vk;uniform float fem,blink;uniform vec3 fskin,shoe,metal;',
W_MAT=`vec3 spt=vec3(1.);if(fem>.5){float sd=1.-vk.y,g=vk.z;gloss=g*.45;sh=mix(9.,30.,g);
  if(k==5){base=fskin*skin*pow(vec3(sd),vec3(.55,.85,.95));gloss=.07;sh=14.;}
  else if(k==1){vec4 q=texture(atlas,uv);float m=clamp(q.a*2.-1.,0.,1.),wet=max(0.,g-.14);base=mix(vec3(.050,.034,.026)*hair,q.rgb*skin,m);gloss=.07*m+wet*.42;sh=14.+50.*wet;}
  else if(k==2){vec3 Nh=normalize(n);float dv=dot(Nh,V),lum=base.g/max(hair.g,.05);base*=(.30+.70*sd)*(dv<0.?.62:1.);if(dv<.38)Nh=normalize(Nh+V*(.38-dv));N=Nh;
   gloss=.13*sd*smoothstep(.02,.12,lum)*(dv<0.?.3:1.);sh=9.;spt=hair/max(max(hair.r,hair.g),hair.b)*(.45+.14*min(hair.g,3.));}
  else if(k==3){gloss=.45;sh=90.;vec2 e=fract(uv*vec2(6.,4.));float x=e.x*2.-1.,lid=mix(.24,.665-.09*x*x,blink);if(blink>.02&&(e.y<lid||blink>.9)){base=fskin*skin*vec3(.60,.44,.39)*(1.-.3*smoothstep(.40,.24,e.y));base=mix(base,vec3(.014,.010,.011),smoothstep(lid-.05,lid-.02,e.y));gloss=.08;sh=14.;}}
  else if(k==6||k==8){vec3 c=k==6?sweater:trousers;float sat=smoothstep(.2,.5,g);base=c*(.45+.55*sd);gloss=mix(.05,.75,sat)*(.3+.7*sd);sh=mix(7.,20.,sat);spt=mix(vec3(1.),c*1.9+.06,sat*.85+.1);}
  else if(k==9){base=shoe*sd;gloss=.55;sh=34.;}
  else if(k==11){base=metal*.55;gloss=1.3;sh=44.;spt=metal*1.3;}
  else if(k==12){base=vk.w*255.>.5?vec3(.62,.42,.16):vec3(.16,.17,.19);gloss=1.5;sh=70.;}}`,
W_SPEC='sp*=spt;';
