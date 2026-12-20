// made by tools/port_wing.py from assets/places/wing/world.frag -- edit the generator, not this file
shader_type spatial;
render_mode blend_mix,cull_disabled,depth_draw_opaque,diffuse_burley,specular_schlick_ggx;
uniform mat4 place_inv = mat4(1.0);
uniform mat4 place_m = mat4(1.0);
varying vec3 v_w;varying vec3 v_n;varying flat int v_k;
uniform vec3 eye;uniform vec3 sunD=vec3(-.845,-.226,.485);
uniform sampler2D decor:filter_linear_mipmap,repeat_enable;
uniform sampler2D still:filter_linear;uniform mat4 stillM;uniform float stillK=0.;
// how bright the views through the glass are, and a lift for the web's display-space colours once made linear
uniform float winE=1.0;uniform float baseK=1.0;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.1)+.125*vn(p*4.3)+.0625*vn(p*8.7);}
vec3 wood(vec2 p,vec3 c){float g=fbm(vec2(p.x*2.,p.y*36.));return c*(.6+.55*g+.09*sin(p.y*95.+g*9.));}
float panel(vec2 q,vec2 s){vec2 d=min(q-.075,s-.075-q);float e=min(d.x,d.y),bev=smoothstep(0.,.045,e);
 float tilt=d.x<d.y?(q.x<s.x*.5?.9:-.9):(q.y<s.y*.5?-1.:1.);return (1.-.55*smoothstep(.011,0.,abs(e)))*(1.+.17*step(0.,e)*(1.-bev)*tilt+.05*bev);}

const vec3 PAL[16]=vec3[16](vec3(.04,.06,.14),vec3(.33,.05,.07),vec3(.05,.17,.11),vec3(.085,.085,.095),vec3(.58,.43,.24),vec3(.84,.79,.66),vec3(.9,.89,.85),vec3(.66,.07,.05),
 vec3(.72,.54,.17),vec3(.66,.64,.57),vec3(.40,.23,.11),vec3(.025,.025,.03),vec3(.22,.32,.46),vec3(.27,.29,.15),vec3(.95,.95,.9),vec3(.22,.08,.055));

float trees(vec2 p,float sp,float H,float Hv,float sd){float m=0.,i0=floor(p.x/sp);for(float j=-1.;j<=1.;j+=1.){float i=i0+j,top=H+Hv*h(vec2(i,sd)),xc=(i+.25+.5*h(vec2(i,sd+3.)))*sp,dz=top-p.y;
  if(dz>0.){float tier=fract(dz*.62+h(vec2(i,sd+5.))),wd=(dz*.17+.1)*(.6+.4*tier)+.3*vn(vec2(p.y*3.1+i*7.,sd))-.15;m=max(m,1.-smoothstep(wd-.16,wd,abs(p.x-xc)));}}return m;}


vec3 outW(vec3 e,vec3 r){float t=(-22.-e.x)/min(r.x,-.02);if(r.z<0.)t=min(t,-e.z/r.z);vec4 p=stillM*vec4(e+r*t,1.);vec2 u=p.xy/p.w*.5+.5;float sd=max(dot(r,sunD),0.);
 vec3 sky=mix(vec3(.86,.83,.74),vec3(.45,.6,.82),smoothstep(-.02,.5,r.z));vec3 c=p.w>0.&&stillK>0.?texture(still,clamp(u,vec2(.002),vec2(.998))).rgb:mix(vec3(.4,.45,.3),sky,smoothstep(-.05,.02,r.z));
 return c*1.08+vec3(.06,.05,.03)+vec3(.9,.7,.4)*pow(sd,20.)+vec3(1.)*pow(sd,420.);}
vec3 outE(vec3 e,vec3 r){float ox=max(r.x,.03),ty=r.y/ox,tz=r.z/ox;vec3 c=mix(vec3(.95,.98,1.),vec3(.36,.56,.95),smoothstep(-.02,.6,tz));
 vec2 p=vec2(e.y+ty*600.,e.z+tz*600.);float rid=20.+50.*fbm(vec2(p.x*.003,3.));c=mix(c,vec3(.50,.58,.62),.9*(1.-smoothstep(rid-3.,rid+3.,p.y)));
 p=vec2(e.y+ty*110.,e.z+tz*110.);c=mix(c,vec3(.23,.30,.20)*(.8+.5*vn(p*1.2)),trees(p,4.6,4.,13.,1.));
 p=vec2(e.y+ty*52.,e.z+tz*52.);float m=smoothstep(.2,.5,fbm(p*.5+3.))*smoothstep(9.5,6.5,p.y+2.*vn(p*.7))*step(.0,p.y);c=mix(c,mix(vec3(.62,.26,.07),vec3(.72,.46,.10),vn(p*.9))*(.6+.7*vn(p*4.)),m*.95);
 if(r.z<0.){float t=-e.z/r.z;vec2 g=e.xy+r.xy*t;float path=smoothstep(3.6,3.2,abs(g.y-.5));vec3 q=mix(vec3(.27,.36,.13)*(.8+.4*vn(g*.6)),vec3(.62,.56,.44),path);c=mix(q,c,smoothstep(120.,420.,t));}return c;}
vec3 ashlar(vec2 q,vec3 c){float r=floor(q.y/.34);q.x+=.5*.62*mod(r,2.)+.1*h(vec2(r,4.));float i=floor(q.x/.62);vec2 f=vec2(fract(q.x/.62)*.62,fract(q.y/.34)*.34);float e=min(min(f.x,.62-f.x),min(f.y,.34-f.y));
 return c*(.86+.2*h(vec2(i,r)))*(.9+.16*fbm(q*5.))*(.62+.38*smoothstep(.002,.011,e));}

void surface(vec3 w,vec3 N,vec3 V,vec2 uv,int k,inout vec3 o_base,inout vec3 o_emit,inout float o_gloss,inout float o_sh,inout float o_rf){
 if(k==37){vec3 r=-V;vec2 g=w.yz;r=normalize(r+vec3(0.,(vec2(vn(g*7.),vn(g*7.+7.))-.5)*.012));vec3 c=w.x<27.?outW(eye,r):outE(eye,r);c=mix(c,vec3(.8,.78,.7),.10+.10*fbm(g*3.));
  
  if(w.x<21.5){vec2 q=mat2(vec2(.7071,.7071),vec2(-.7071,.7071))*g/.19;vec2 f=abs(fract(q)-.5);c*=1.-.72*smoothstep(.455,.485,max(f.x,f.y));}
  o_base=vec3(0.);o_emit=c;o_gloss=1.;o_sh=400.;o_rf=1.;return;}
 float fz=w.z>7.6?8.1:.3,hz=w.z-fz,al=abs(N.x)>.5?w.y:w.x;bool up=w.y>3.82||w.x>29.2;vec3 base=vec3(.5);float gloss=0.,sh=24.,rf=0.,rr=.03;vec3 emit=vec3(0.);
 if(k==5){base=vec3(.62,.44,.16);gloss=1.1;sh=30.;}
 else if(k==7){base=vec3(.80,.77,.70)*(.95+.07*fbm(w.xy*2.));}
 else if(k==8){base=texture(decor,uv).rgb;gloss=.08;}
 else if(k==10){base=vec3(.15,.13,.11)*(.6+.4*smoothstep(.2,.5,abs(fract(w.x/.05)-.5)*2.))*(.8+.4*vn(w.xy*60.));}
 else if(k==13){base=wood(abs(N.z)>.5?w.xy:vec2(w.z,al),vec3(.33,.17,.085));gloss=.22;sh=40.;rf=.12;rr=.06;}
 else if(k==16){base=vec3(.82,.79,.72);}
 else if(k==17||k==18){vec2 g=abs(fract(vec2(uv.x*3.,uv.y))-.5);float bar=step(.45,g.x);emit=mix(k==18?vec3(.72,.70,.60)*(.8+.3*vn(uv*vec2(5.,2.))):vec3(.10,.11,.12),vec3(.05,.03,.02),bar);base=vec3(0.);gloss=.4;}
 else if(k==29){base=vec3(.025,.02,.02);gloss=.3;}
 else if(k==31){float x=mod(al,.64);base=wood(vec2(w.z,al),vec3(.30,.15,.07))*(hz<.16?1.:hz<1.06?panel(vec2(x,hz-.16),vec2(.64,.9)):panel(vec2(x,hz-1.06),vec2(.64,.44)));gloss=.25;sh=40.;rf=.1;rr=.07;}
 else if(k==32){base=vec3(.80,.75,.62)*(.9+.15*fbm(vec2(al,w.z)*1.7));}
 else if(k==34){vec2 q=abs(N.z)>.5?w.xy:vec2(al,w.z);base=PAL[int(uv.x*16.)]*(.82+.3*vn(q*vec2(260.,180.))*vn(q*40.)+.1*fbm(q*7.));gloss=.05;}
 else if(k==45){float f=sin(al*52.+2.6*sin(w.z*2.1+al*3.));base=PAL[int(uv.x*16.)]*(.6+.4*f*f)*(.9+.2*vn(vec2(al,w.z)*130.));gloss=.05;}
 else if(k==35){base=PAL[int(uv.x*16.)];}
 else if(k==36){base=PAL[int(uv.x*16.)];gloss=.9;sh=50.;rf=.25;rr=.08;}
 else if(k==44){vec2 s=vec2(.46,.693),q=mod(vec2(uv.x*.92,(1.-uv.y)*2.08),s);base=wood(vec2(w.z,al),vec3(.36,.19,.09))*panel(q,s);gloss=.3;sh=50.;}
 
 else if(k==50){base=ashlar(vec2(al,w.z),vec3(.64,.57,.45));gloss=.05;}
 else if(k==57){base=vec3(.72,.66,.54)*(.86+.24*fbm(vec2(al,w.z)*5.+w.xy*3.));gloss=.08;}
 else if(k==56){base=vec3(.60,.56,.49)*(.86+.24*fbm(w.xy*5.))*(abs(N.z)>.5?1.:.8);gloss=.3;sh=40.;rf=.25;rr=.05;}
 
 else if(k==51||k==55){float S=k==51?.42:.62;vec2 q=w.xy/S,f=fract(q)-.5,g=abs(f);vec2 i=floor(q);float d=1.-g.x-g.y,dk=smoothstep(.17,.155,d),e=min(min(.5-g.x,.5-g.y),abs(d-.16)*.7)*S;
  base=vec3(.66,.61,.51)*(.82+.26*h(i))*(.9+.18*fbm(w.xy*3.));base=mix(base,vec3(.13,.13,.14)*(.8+.5*vn(w.xy*9.)),dk);base*=.62+.38*smoothstep(.0015,.006,e);
  if(k==51){float b=1e3;if(w.y>3.9){b=min(w.y-4.6,6.8-w.y);if(w.x>29.2)b=min(6.8-w.y,w.y-.4);b=min(b,w.x-22.45);if(w.x>28.)b=min(b,33.8-w.x);if(w.x>29.2&&w.y<4.6)b=min(b,w.x-29.2);if(w.x>22.7&&w.x<24.1)b=max(b,w.y-4.2);}else if(w.x>29.2)b=min(min(w.y-.4,w.x-29.2),33.8-w.x);float bd=smoothstep(.24,.232,b)*smoothstep(.10,.108,b);base=mix(base,vec3(.15,.15,.16)*(.8+.4*vn(w.xy*8.)),bd);}
  else{vec2 c=w.xy-vec2(24.2,0.);float r=length(c),an=atan(c.y,c.x)*13./6.28318,t=abs(fract(an)-.5)*2.,R=mix(.46,1.16,t);float ring=smoothstep(1.46,1.45,r);
   if(ring>0.){vec3 m=vec3(.15,.15,.17);m=mix(m,(fract(an)<.5?vec3(.72,.64,.47):vec3(.50,.36,.18)),smoothstep(R+.006,R-.006,r));m=mix(m,vec3(.40,.07,.06),smoothstep(.27,.262,r));m=mix(m,vec3(.72,.64,.47),smoothstep(1.46,1.455,r)*smoothstep(1.36,1.365,r));base=mix(base,m*(.86+.2*fbm(w.xy*6.)),ring);}
   float b=min(min(w.x-20.9,28.4-w.x),3.8-abs(w.y));base=mix(base,vec3(.15,.15,.16)*(.8+.4*vn(w.xy*8.)),smoothstep(.42,.41,b)*smoothstep(.2,.21,b));}
  gloss=.5;sh=90.;rf=.7;rr=.02;}
 
 else if(k==58){base=vec3(.05,.12,.085)*(.8+.4*vn(vec2(al,w.z)*140.));}
 else if(k==59){base=vec3(.52,.52,.53);gloss=1.4;sh=34.;emit=vec3(.10,.10,.11)*(1.+.6*N.z);}
 else if(k==60){float pl=fract(uv.x/.16),e=min(pl,1.-pl)*.16;base=wood(vec2(uv.y,uv.x),vec3(.30,.155,.075))*(.45+.55*smoothstep(0.,.008,e));for(float i=0.;i<3.;i+=1.){float z=.55+i*1.15,s=smoothstep(.05,.046,abs(uv.y-z));base=mix(base,vec3(.05,.05,.055)*(1.+smoothstep(.03,.02,length(vec2(fract(uv.x/.16)*.16-.08,uv.y-z)))),s);}gloss=.2;}
 
 o_base=base;o_emit=emit;o_gloss=gloss;o_sh=sh;o_rf=rf;}
vec3 lin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
void vertex(){vec3 p=((place_inv*MODEL_MATRIX)*vec4(VERTEX,1.)).xyz;v_w=vec3(p.x,-p.z,p.y);vec3 q=((place_inv*MODEL_MATRIX)*vec4(NORMAL,0.)).xyz;v_n=vec3(q.x,-q.z,q.y);v_k=int(floor(UV2.x+.5));}
void fragment(){
 vec3 c=(place_inv*vec4(CAMERA_POSITION_WORLD,1.)).xyz;vec3 ew=vec3(c.x,-c.z,c.y);
 vec3 V=normalize(ew-v_w);vec3 N=normalize(v_n);if(dot(V,N)<0.)N=-N;
 vec3 base=vec3(.5),emit=vec3(0.);float gloss=0.,sh=24.,rf=0.;
 surface(v_w,N,V,UV,v_k,base,emit,gloss,sh,rf);
 ALBEDO=clamp(lin(base)*baseK,0.,1.);
 if(v_k==37){EMISSION=lin(emit)*winE;ROUGHNESS=.05;SPECULAR=.5;}
 else{EMISSION=lin(emit);
  float r=gloss>0.05?sqrt(2./(sh+2.)):.9;r=mix(.9,r,clamp(gloss*1.6,0.,1.));
  ROUGHNESS=clamp(r,.08,1.);SPECULAR=.25+.35*clamp(rf+gloss*.3,0.,1.);}
}
