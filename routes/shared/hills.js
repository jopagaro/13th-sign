// ---------- THE INTERIOR HILLS: one look for the gold hills of the valley and the mountain (w4-vineyard, 23 Dec) ----------
// Napa / Sonoma in October: straw-gold grass bleached on the tops and deeper on the slopes, dark live-oak and valley-oak woodland clumped in the folds
// and on the faces turned north, chaparral (chamise, manzanita) on the steep faces turned to the sun, sandstone breaking out on the ridges and the
// steepest ground, cattle trails along the contours. Two halves that agree with each other:
//
//  JS   HILLS.cover(H, x, y)  -> [wood, chap, rock, tone], each 0..1, read from the land's own shape (H(x, y) = its height in metres):
//         wood  north faces and hollows (the folds), broken into stands by a slow noise
//         chap  steep faces turned to the afternoon sun
//         rock  convex ridges and the steepest ground
//         tone  a slow brightness drift (bleached / deeper patches)
//       A page puts it in the terrain's vertex colour (co = [wood, chap, rock, tone]) and may raise it where it knows better (a mountain's flanks),
//       and places its tree models / cards with HILLS.wooded(cover) so the trees stand where the shader paints woodland.
//  GLSL HILLS.glsl declares  vec3 hlSurf(vec3 w, inout vec3 N, vec4 co, float d, vec3 sunD)  -> the albedo (linear, the day kits' scale),
//       and bends N with the gullies and lumps of the slope. Self-contained (its own hash and noise, no textures), so any day kit can use it:
//       include ${HILLS.glsl} in the fragment shader and in the surface's branch write  al=hlSurf(w,N,co,d,dySunD);  (Taurus k 15).
//       HILLS.glslLight(c, al, N, nl) is an optional extra for the same surface: the shadow side of a hill goes olive and blue-grey.
// Taurus (routes/taurus) uses all of it; Capricorn / the observatory's hills can take the same two lines (w3-mountain: see CROSS-EDITS.md).
const HILLS=(()=>{
 // the land's shape round a point: slope, which way it faces, and whether it is a hollow or a crest
 function shape(H,x,y,e=18){const h=H(x,y),hx=(H(x+e,y)-H(x-e,y))/(2*e),hy=(H(x,y+e)-H(x,y-e))/(2*e),sl=Math.hypot(hx,hy),
  lap=(H(x+2*e,y)+H(x-2*e,y)+H(x,y+2*e)+H(x,y-2*e))/4-h;return {h,hx,hy,sl,lap}}
 // which way the afternoon sun comes from (the page's SUND if it has one: x east, y north)
 const sunXY=()=>{const s=typeof SUND!=='undefined'?SUND:[-.5,-.7,.5],l=Math.hypot(s[0],s[1])||1;return [s[0]/l,s[1]/l]};
 const n2=(x,y)=>typeof vn==='function'?vn(x,y):.5+.5*Math.sin(x*1.7+Math.cos(y*1.3)*2)*Math.cos(y*1.1);
 function cover(H,x,y){const {hx,hy,sl,lap}=shape(H,x,y),S=sunXY(),cl=v=>v<0?0:v>1?1:v;
  // the slope's own facing, weighted by how steep it is (a flat valley floor faces nowhere)
  const st=cl(sl*5),north=cl(-hy/(sl+1e-4))*st,sunny=cl(-(hx*S[0]+hy*S[1])/(sl+1e-4))*st;   // downhill = -grad; facing the sun when it points at it
  const n=n2(x*.0042+4,y*.0042+9),m=n2(x*.016+1,y*.016+2);
  const hollow=cl(lap*.20),crest=cl(-lap*.22);
  let wood=cl(-.10+.95*north+.85*hollow+.55*(n-.45)+.18*(m-.5)-.35*crest)*(1-cl((sl-.9)*3));
  let chap=cl((sunny*.9+cl((sl-.22)*3)*.6)*(.55+.7*m)-.25-.6*wood);
  let rock=cl(cl((sl-.62)*2.2)*.75+crest*.5*st+.25*(m-.5)-.22);
  const tone=cl(.5+.5*(n2(x*.0021+7,y*.0021+3)-.5)*1.8);
  return [wood,chap,rock,tone]}
 // a deterministic "is there a tree here" for placing models where the shader paints woodland
 const wooded=(c,r)=>r<Math.pow(c[0],1.3)*.95+.03;
 const glsl=`
float hlh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hlh(i),hlh(i+vec2(1.,0.)),f.x),mix(hlh(i+vec2(0.,1.)),hlh(i+1.),f.x),f.y);}
float hlf(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*hln(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(3.1,1.7);a*=.5;}return s/.9375;}
// the surface of a hillside at world point w, its normal N (bent here), cover co = [wood, chaparral, rock, tone], seen from d metres
vec3 hlSurf(vec3 w,inout vec3 N,vec4 co,float d,vec3 sd){
 vec2 p=w.xy;float px=max(length(fwidth(p)),.02);                 // metres per pixel: detail finer than ~2 px fades to its average
 float n1=hlf(p*.0035),n2=hln(p*.021),n3=hln(p*.13),n4=hln(p*.55),slope=clamp(1.-N.z,0.,1.);
 float fn=smoothstep(3.,.6,px),fm=smoothstep(14.,3.,px);
 // straw-gold grass: bleached on the tops and the flats, deeper gold to tawny on the slopes, darker where it is grazed short
 vec3 straw=mix(vec3(.205,.118,.040),vec3(.345,.215,.074),clamp(n1*.75+co.a*.45-.15,0.,1.));
 straw*=mix(1.,.88+.26*n2,fm);straw=mix(straw,straw*vec3(.86,.80,.70),slope*.6);
 straw=mix(straw,vec3(.17,.13,.065),smoothstep(.62,.88,hln(p*.0075+5.))*.30);
 straw*=mix(1.,.82+.36*n3,fn);
 // cattle trails: thin lines along the contours of the slopes, close by only
 // (w3-mountain: sparse, broken into lengths, faint, and gone by ~40 m from the eye; they read as contour stripes over every hill)
 float trl=smoothstep(.93,.99,sin(w.z*2.4+n2*7.+n3*1.5))*smoothstep(.05,.25,slope)*smoothstep(1.4,.35,px)*smoothstep(.58,.74,hln(p*.045+vec2(w.z*.11,3.)))*smoothstep(.45,.65,hln(p*.006+11.))*smoothstep(40.,14.,d);straw=mix(straw,vec3(.30,.22,.13),trl*.30);
 // chaparral: dusky olive and grey-brown, mottled with the bare ground between the bushes
 float cm=smoothstep(.36,.60,co.g+(hlf(p*.028+9.)-.5)*.75);
 vec3 chp=mix(vec3(.050,.055,.032),vec3(.120,.108,.066),mix(.5,n3,fm))*mix(1.,.75+.5*n4,fn);chp=mix(chp,straw*.8,smoothstep(.55,.85,n4)*.35*fn);
 // sandstone outcrops: grey-tan, bedded, cracked dark
 float rk=smoothstep(.46,.64,co.b+(hlf(p*.021+4.)-.5)*.65+n3*.12);
 vec3 rkc=mix(vec3(.21,.19,.16),vec3(.36,.33,.27),hln(vec2((p.x+p.y)*.06,w.z*.7)))*mix(1.,.72+.5*n4,fm);
 rkc*=1.-.42*smoothstep(.82,.97,sin(w.z*1.8+n3*3.))*fm;rkc*=1.-.35*smoothstep(.72,.9,hln(p*.31))*fn;
 // oak woodland: round crowns on a grid of 10 m cells (as many as the cover asks for), each casting its shadow away from the sun;
 // where the crowns get smaller than a few pixels they turn into the woodland's own dark, mottled canopy
 float dens=clamp(co.r*1.2+(n2-.5)*.45,0.,1.),tr=0.,lit=0.,sh=0.;vec2 g=p/10.,i0=floor(g),sv=-normalize(sd.xy+1e-4)*.40,sx=normalize(sd.xy+1e-4);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 c=i0+vec2(float(i),float(j));if(hlh(c+31.7)>dens*.92)continue;vec2 o=vec2(hlh(c),hlh(c+17.3))*.6+.2;float rr=.26+.24*hlh(c+5.1);vec2 q=g-c-o;float l=length(q);
  float k=smoothstep(rr,rr*.62,l+(hln((g+c)*7.)-.5)*.08);if(k>tr){tr=k;lit=dot(q,sx)/rr;}sh=max(sh,smoothstep(rr*1.2,rr*.45,length(q-sv)));}
 float fade=smoothstep(.07,.30,px/10.);
 vec3 crown=mix(vec3(.040,.050,.024),vec3(.125,.130,.058),clamp(.45+.55*lit,0.,1.))*(.8+.4*hlh(i0+3.));
 vec3 grd=mix(straw,chp,cm);
 vec3 nearC=mix(grd*(1.-.62*sh*(1.-tr)),crown,tr);
 float cov=clamp(dens*.95,0.,1.);vec3 canopy=vec3(.058,.066,.031)*(.78+.44*n3)*(.85+.3*n2);
 vec3 farC=mix(grd*(1.-.45*cov),canopy,smoothstep(.05,.9,cov));
 vec3 al=mix(nearC,farC,fade);
 al=mix(al,rkc,rk*(1.-tr*(1.-fade))*(1.-.6*smoothstep(.3,.8,co.r)));
 // the slope's own relief: gullies and lumps a few tens of metres across, so the light finds them
 float e=6.,a0=hlf(p*.011),ax=hlf((p+vec2(e,0.))*.011),ay=hlf((p+vec2(0.,e))*.011),b0=hln(p*.045),bx=hln((p+vec2(e,0.))*.045),by=hln((p+vec2(0.,e))*.045);
 vec2 gr=vec2(ax-a0,ay-a0)*3.2+vec2(bx-b0,by-b0)*1.4*fm;
 N=normalize(N+vec3(-gr,0.)*(.35+.9*slope)+vec3(-(vec2(hln(p*.5+1.),hln(p*.5+7.))-.5)*.25*fn,0.)*(1.-cov));
 return al;}
`;
 // the light on that surface: the side away from the sun goes olive and blue-grey instead of only darker (c: lit colour so far)
 const glslLight=`vec3 hlLight(vec3 c,vec3 al,vec3 N,float nl){float sh=1.-smoothstep(.0,.45,nl);return mix(c,c*vec3(.90,.97,1.10)+al*vec3(.006,.010,.018),sh*.45);}`;
 return {cover,wooded,shape,glsl:glsl+glslLight}})();
