// ---------- SATURDAY'S DAYLIGHT: one source for the four day roads (the Regents, Cancer, Taurus, Sagittarius) ----------
// Polish round, 23 Dec 2026. The daylight kit was copied into four folders and the copies drifted apart. Each page's day.js still keeps its own
// geometry kit, surfaces (its k numbers) and frame, but the light they share is written here once: the sun and its shadows, the sky,
// the air (haze and aerial perspective), the grade, and the fade that takes small things out into the haze instead of popping them.
// A page says only what hour and what weather it is (P below) and loads this file before its own day.js (files.txt: ../shared/day day).
//
// Northern California in October: a warm low sun, cool blue shadows, a pale warm-grey horizon (the marine layer lying on the sea, dust over
// the valley), the far hills going blue and soft before they go into the haze, and the sky's bottom the same colour as the haze, so the
// edge of the world melts into the air instead of standing as a line.
//
// P (every field has a default):
//  sunC   the sun's colour and strength          sky, gnd   the light from the sky above and the ground below (the shadows' colour)
//  zen, hor  the sky's zenith and its colour low down; zk how fast it deepens
//  glow   the colour round the sun                hazeA, hazeS  the air away from and towards the sun (also the sky's lowest band)
//  sat    saturation of the grade                 cool, warm  how blue the shadows and how gold the highlights go in the grade
//  aerial how strongly far things go blue-grey before the haze      mid  extra haze from ~250 m (hides the edge where detail ends)
//  marine the fog bank on the sea's horizon (0 none)                 band  the warm band along the horizon
//  clouds [cover, darkColour, litColour, amount]   disc  the sun's disc colour   sea  1: declare dySea (the Regents' sea as it leaves the Cove)
//  skyCol GLSL to replace the body of dySkyCol(d) (Sagittarius' sunset)            skyExtra GLSL run in the sky after the gradient (c, d, z, g)
const dyV3=a=>'vec3('+a.map(x=>(+x).toFixed(4)).join(',')+')';
function dayLight(P){
 P={sunC:[3.35,2.74,2.02],sky:[.36,.55,1.02],gnd:[.42,.33,.21],zen:[.030,.110,.40],hor:[.40,.58,.88],zk:3.4,glow:[1.,.74,.44],
    hazeA:[.56,.64,.78],hazeS:[1.18,.92,.66],sat:1.06,cool:.10,warm:.07,aerial:.55,mid:.42,sea:0,...P};
 const sky=P.skyCol||`vec3 c=mix(${dyV3(P.hor)},${dyV3(P.zen)},1.-exp(-z*${(+P.zk).toFixed(3)}));
 return c*1.05+${dyV3(P.glow)}*(.42*pow(g,5.)+.75*pow(g,42.))*(1.-.45*z);`;
 return `
uniform highp sampler2DShadow dyNear,dyFar;uniform highp mat4 dyM1,dyM2;uniform vec4 dyAir,dyWood${P.sea?',dySea':''};
const vec3 dySunD=vec3(${SUND.map(v=>v.toFixed(5))}),dySunC=${dyV3(P.sunC)},dySky=${dyV3(P.sky)},dyGnd=${dyV3(P.gnd)};
float dyTap(highp sampler2DShadow m,vec3 p,float r){return (texture(m,p+vec3(-r,-.4*r,0.))+texture(m,p+vec3(.4*r,-r,0.))+texture(m,p+vec3(r,.4*r,0.))+texture(m,p+vec3(-.4*r,r,0.))+texture(m,p))*.2;}
// how much sun reaches a point: sharp close to the car, soft further on, an average of the wood beyond the maps
float dySun(vec3 w,vec3 n,float nl){
 vec3 o=w+n*(.035+.05*(1.-nl)),a=(dyM1*vec4(o,1.)).xyz,b=(dyM2*vec4(w+n*(.12+.10*(1.-nl)),1.)).xyz;
 vec2 e=abs(a.xy-.5),f=abs(b.xy-.5);float i=smoothstep(.498,.44,max(e.x,e.y))*step(a.z,.995),j=smoothstep(.498,.42,max(f.x,f.y))*step(b.z,.995),v=dyWood.y;   // a point past a map's far end is not in it
 if(j>0.)v=mix(v,dyTap(dyFar,b,.0007),j);if(i>0.)v=mix(v,dyTap(dyNear,a,.0007),i);return v;}
// the light in the shade: blue from the sky above, warm bounce from the sunlit ground below
vec3 dyAmb(vec3 n){float z=n.z*.5+.5;return mix(dyGnd,dySky,z*z*(3.-2.*z))*dyWood.z;}
vec3 dySkyCol(vec3 d){float z=max(d.z,0.),g=max(dot(d,dySunD),0.);
 ${sky}}
// the colour of the air looking along v: pale and cool away from the sun, warm towards it. The sky's lowest band is the same colour,
// so a hill fading into the haze fades into the sky behind it
vec3 dyHorizon(vec3 v){float g=max(dot(normalize(v),dySunD),0.);return mix(${dyV3(P.hazeA)},${dyV3(P.hazeS)},.06+.80*pow(g,3.));}
// what a polished surface sees: sky above, the dark edge of the trees at the side, ground below
vec3 dyEnv(vec3 r){float edge=dyWood.x*(.50+.10*sin(atan(r.x,r.y)*23.)+.05*sin(atan(r.x,r.y)*61.));
 vec3 c=dySkyCol(r),t=vec3(.030,.044,.020)+.035*dyWood.y;c=mix(t,c,smoothstep(edge-.03,edge+.07,r.z+.06));return mix(c,vec3(.085,.072,.05),smoothstep(.02,-.05,r.z));}
// the air between the eye and a point. dyAir: x thickness, y brightness, z the most it can hide, w exposure.
// Three parts: aerial perspective (far things lose contrast and go blue-grey first), the haze itself, and a little more of it from
// about 250 m (the detail of the roadside ends near there; this takes it into the air instead of leaving an edge)
vec3 dyHaze(vec3 c,vec3 w,vec3 e){vec3 v=w-e;float d=length(v);v/=d;vec3 h=dyHorizon(v)*dyAir.y;
 float ap=(1.-exp(-d*dyAir.x*1.6))*${(+P.aerial).toFixed(3)};float l=dot(c,vec3(.3,.59,.11));c=mix(c,mix(vec3(l),c,.55)*vec3(.80,.90,1.10)+h*.10,ap);
 float k=1.-exp(-pow(d*dyAir.x,1.25)),m=(1.-exp(-max(d-250.,0.)*dyAir.x*1.1))*${(+P.mid).toFixed(3)};k=1.-(1.-k)*(1.-m);
 return mix(c,h,k*dyAir.z);}
// the grade: a filmic curve, then cool shadows and gold highlights, like late October light
vec3 dyTone(vec3 c){c*=.80*max(dyAir.w,1.);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));float l=dot(c,vec3(.3,.59,.11));
 c=mix(vec3(l),c,${(+P.sat).toFixed(3)});c=mix(c,c*c*(3.-2.*c),.22);c=mix(c,c*vec3(.86,.95,1.14)+vec3(.004,.008,.018),clamp((1.-l)*(1.-l)*${(+P.cool).toFixed(3)}*5.,0.,1.));c*=mix(vec3(1.),vec3(1.08,1.00,.86),clamp(smoothstep(.30,1.,l)*${(+P.warm).toFixed(3)}*7.,0.,1.));
 return clamp(c,0.,1.);}
`}

// the sky, drawn first: the gradient, the warm haze along the horizon (the same colour as dyHorizon), the marine layer, high cloud, the sun
function daySkyPr(GL,P){
 P={band:9.,marine:0,clouds:[.515,[.46,.56,.72],[1.55,1.42,1.24],.82],disc:[4.,3.4,2.5],skyExtra:'',...P};const [cv,cd,cl,ca]=P.clouds;
 return program(full,`in vec2 uv;uniform sampler2D road;uniform vec3 f,r,t;uniform float time;out vec4 frag;
${GL}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.63,12.93)))*3864.71);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return s;}
void main(){vec2 k=uv*2.-1.;vec3 d=normalize(f+r*k.x+t*k.y);vec3 c=dySkyCol(d);float g=max(dot(d,dySunD),0.),z=max(d.z,0.);
 c=mix(c,dyHorizon(d)*dyAir.y,exp(-z*${(+P.band).toFixed(2)})*.85);
 ${P.skyExtra}
 ${P.marine?`// the marine layer: a low bank of fog lying out on the sea, its top uneven, brightest towards the sun
 {float az=atan(d.x,d.y),top=.008+.012*vn(vec2(az*5.,1.))+.006*vn(vec2(az*21.,3.)),fg=smoothstep(top+.008,top-.004,d.z),sd=max(dot(normalize(d.xy+1e-4),normalize(dySunD.xy)),0.);
  c=mix(c,dyHorizon(d)*1.08+vec3(.22,.16,.08)*pow(sd,6.),fg*(.45+.35*sd)*${(+P.marine).toFixed(3)});}`:''}
 if(d.z>.015){vec2 p=d.xy/(z+.14)*.95+vec2(time*.0025,0.);float n=fb(p*vec2(1.15,1.5)),m=fb(p*vec2(1.15,1.5)+dySunD.xy*.22),cl=smoothstep(${(+cv).toFixed(3)},${(+cv+.185).toFixed(3)},n+.10*(vn(p*.33+5.)-.5))*smoothstep(.02,.12,d.z),lit=clamp(.62+(n-m)*3.4,0.,1.);
  c=mix(c,mix(${dyV3(cd)},${dyV3(cl)},lit)*(1.+.6*pow(g,12.)),cl*${(+ca).toFixed(3)});}
 c+=${dyV3(P.disc)}*smoothstep(.99955,.99985,g)+${dyV3(P.glow||[1.,.78,.5])}*(.8*pow(g,600.)+.25*pow(g,90.));frag=vec4(dyTone(c/max(dyAir.w,1.)),1.);}`)}

// Small things (verges, fences, shrubs, near trees) are kept only within their group's far:. Instead of popping out at that distance they now
// dissolve over its last third with a screen-door dither, so they go into the haze. The environment shader includes DAYCUT and calls dyCut(d)
// first; the frame calls dayFade(u,c) before each chunk. Only groups with far <= 760 fade (terrain and buildings, far 900 and up, never do:
// a terrain chunk dissolving would open holes onto the sky). A group may set fade:[from,to] itself, or fade:0 to never fade.
const DAYCUT=`uniform vec2 dyFade;
void dyCut(float d){if(d>dyFade.x){float t=clamp((d-dyFade.x)/max(dyFade.y-dyFade.x,1.),0.,1.);if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<t*t*(3.-2.*t))discard;}}`;
function dayFade(u,c){if(!u.dyFade)return;const f=c.fade!==undefined?c.fade:c.far<=760?[c.far*.66,c.far]:0;if(f)gl.uniform2f(u.dyFade,f[0],f[1]);else gl.uniform2f(u.dyFade,1e9,1e9)}
