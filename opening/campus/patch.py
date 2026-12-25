"""campus-look (24 Dec 2026): the newer outdoor spaces (the forecourt and Main's east front, the avenue, the Kitchen Court and service lane, the west lawn,
Whitcombe's yard) brought up to the quad. opening/build.py calls yard(scene) right after ../grounds/patch.py. Look only: nothing that stands or is walked moves.
  - the far sun shadow: the yard's sun (and moon) shadow map covers 56 m round the quad, so the avenue, the west lawn and Whitcombe, the service lane and
    the forecourt's far side had no shadow at all (not of the redwoods, not of a bench). A second, wider map (SM2, 4096, 360 m across) is baked with the
    first whenever the hour changes, and read where the first one ends (blended over its last 3%). No cost a frame beyond one lookup out there.
  - gravel (k 101, the west walk, Whitcombe's walk): darker and warmer, in pebbles, so it no longer glares beside the duff and the lawn;
  - the forecourt (k 130, new): raked gravel with the ruts round the founder, lawn panels in the corners behind a stone kerb, a flagged walk from Main's
    porch to the circle, flags under the benches (one quad; the old gravel quad is given this material);
  - look.js: the bed along Main's east front, roses on its pilasters, and the night's pools of lamp light and lit doorways (CLA.draw)."""
from pathlib import Path
HERE = Path(__file__).resolve().parent

FAR = "const SMAP2=4096,sMap2=shadowMap(SMAP2),farCam=()=>mmul(ortho(180,1,560),look([70+MOON[0]*250,-20+MOON[1]*250,MOON[2]*250],[70,-20,0]));let SM2;\n"

# the far map's lookup, where the near one ends (and blended over the near one's last 3%)
FARFN = ("float farlit(vec3 w,vec3 N){vec3 p=w+N*.14+MOON*.12;vec4 a=sm2*vec4(p,1.);vec3 q=a.xyz*.5+.5;if(any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.))))return 1.;"
         "float s=0.;for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))-.5;s+=texture(smap2,vec3(q.xy+o*1.4/4096.,q.z-.0004));}return s*.25;}\n"
         "float moonlit(vec3 w,vec3 N){")

FORECOURT = (
    # the forecourt: one ground, worked out from where it is. c the founder's circle, r how far out
    "else if(k==130){ground=true;vec2 p=w.xy,c=p-vec2(49.,-5.8);float r=length(c),fwk=1.-smoothstep(.01,.05,fw);"
    # raked gravel, in pebbles; ruts where the wheels go round the circle, along the drive and in from the avenue
    "float g=vn(p*120.)*.5+vn(p*47.)*.3+.2*h(floor(p*34.)),f=fbm(p*.5);vec3 gv=vec3(.285,.262,.222)*(.62+.6*g)*(.84+.32*f);"
    "float rk=.5+.5*sin(dot(p,vec2(.0,1.))*9.+fbm(p*2.)*3.);gv*=.94+.06*rk;"
    "float rut=smoothstep(.42,.08,abs(r-7.9))+smoothstep(.42,.08,abs(r-9.5));if(r>10.6){rut=p.x>49.4&&p.x<56.4?smoothstep(.42,.08,abs(p.x-51.3))+smoothstep(.42,.08,abs(p.x-54.6)):"
    "p.x>55.?smoothstep(.42,.08,abs(p.y+4.3))+smoothstep(.42,.08,abs(p.y+7.4)):0.;}rut*=.55+.45*smoothstep(.3,.7,fbm(p*.8+4.));gv=mix(gv,gv*vec3(.80,.78,.76),rut);"
    # the lawn panels: the corners outside the circle's carriage way, off the drive and the avenue's mouth; the walk to the porch and the bench pads are flags
    "float pd=min(r-11.4,p.x<53.?48.4-p.x:p.x-56.4);if(p.x>53.)pd=min(pd,abs(p.y+5.8)-5.6);"
    "float fl=max(max(38.4-p.x,p.x-42.7),abs(p.y)-2.7);for(int i=0;i<2;i++){vec2 b=p-vec2(44.,i==0?-17.5:5.9);fl=min(fl,max(abs(b.x)-1.35,abs(b.y)-.85));}"
    "vec3 lw=mix(vec3(.038,.070,.030),vec3(.078,.108,.046),fbm(p*1.3))*(.66+.6*(vn(p*70.)*.6+vn(p*31.)*.4))*(.82+.3*step(.5,fract(p.y/2.2)))*(day>.5?2.0:1.);"
    "vec2 fq=vec2(p.x/.62+.5*mod(floor(p.y/.46),2.),p.y/.46),fi=floor(fq),ff=fract(fq);float fe=min(min(ff.x,1.-ff.x)*.62,min(ff.y,1.-ff.y)*.46);"
    "vec3 fs=vec3(.40,.385,.35)*(.8+.3*h(fi))*(.85+.25*fbm(p*3.+h(fi)*9.));fs=mix(fs,vec3(.10,.12,.07)*(.7+.6*vn(p*40.)),smoothstep(.022,.0,fe)*.85);"
    "vec3 kb=vec3(.42,.40,.36)*(.8+.3*fbm(p*6.));"
    "if(fl<0.){base=fs;hh=.006*smoothstep(.0,.03,fe)*fwk;gloss=.12;sh=14.;wet=.25;}"
    "else if(pd>.22){base=lw;hh=.02*vn(p*70.)*fwk;gloss=.1;sh=9.;wet=0.;}"
    "else if(pd>0.){base=kb;hh=.01*fwk;gloss=.15;sh=16.;wet=.2;}"
    "else{base=gv*mix(.74,1.,smoothstep(0.,.5,-pd))*(day>.5?1.22:1.);hh=.012*g*fwk;gloss=.06;sh=8.;wet=.3;rough=2.;}"
    "N=bump(N,hh);}\n"
    " else if(k==57){base=vec3(.62,.59,.52)")


def yard(s):
    s.sub("\n{ZONE=Z_PARK;const wall=", "\n" + (HERE / 'look.js').read_text() + "\n{ZONE=Z_PARK;const wall=")
    s.sub("grounds();schoolLand();", "grounds();schoolLand();campusLook();")
    s.sub("GSA.draw(vp,eye,view,mir);", "GSA.draw(vp,eye,view,mir);CLA.draw(vp,eye,mir);")
    # ---- the far sun shadow ----
    s.sub("const sunCam=(x,y,s,n,f)=>", FAR + "const sunCam=(x,y,s,n,f)=>")
    s.sub("SM=sunCam(0,-16,56,1,190);if(baked)staticShadows()", "SM=sunCam(0,-16,56,1,190);SM2=farCam();if(baked)staticShadows()")
    s.sub("function staticShadows(){", "function staticShadows(){if(!SM2)SM2=farCam();staticShadows0(SM,sMap,SMAP);staticShadows0(SM2,sMap2,SMAP2)}\nfunction staticShadows0(SM,sMap,SMAP){")
    s.sub("pu(pr,'smap','uniform1i',4);", "pu(pr,'smap','uniform1i',4);pu(pr,'smap2','uniform1i',12);pu(pr,'sm2','uniformMatrix4fv',false,SM2||SM);")
    s.sub("bindTex(4,sMap.t);", "bindTex(4,sMap.t);bindTex(12,sMap2.t);", 2)
    s.sub("uniform sampler2DShadow smap,dmap;", "uniform sampler2DShadow smap,dmap,smap2;")
    s.sub("uniform mat4 sm,dm;", "uniform mat4 sm,dm,sm2;")
    s.sub("float moonlit(vec3 w,vec3 N){", FARFN)
    s.sub("s+=texture(smap,vec3(q.xy+o*1.3/4096.,q.z-.0006));}s*=.25;}else s=1.;",
          "s+=texture(smap,vec3(q.xy+o*1.3/4096.,q.z-.0006));}s*=.25;float e=min(min(q.x,q.y),min(1.-q.x,1.-q.y));if(e<.03)s=mix(farlit(w,N),s,e/.03);}else s=farlit(w,N);")
    # ---- gravel: darker, warmer, in pebbles ----
    s.sub("base=vec3(.42,.37,.29)*(.62+.6*g)*(.85+.3*f)*(day>.5?1.35:1.);",
          "base=vec3(.305,.278,.232)*(.6+.62*g)*(.84+.32*f)*(.86+.28*h(floor(w.xy*34.)))*(day>.5?1.2:1.);")
    # ---- the forecourt's ground ----
    s.sub("pz(.004,38.5,-20,60,8,101);", "pz(.004,38.5,-20,60,8,130);")
    s.sub("else if(k==57){base=vec3(.62,.59,.52)", FORECOURT)
    # ---- the service lane and yard's tarmac (k 34 north of the ring only): patched, oil-stained, a wheel track down the lane, moss and grit at the walls' feet ----
    s.sub("base=vec3(.205,.20,.20)*(.6+.7*g)*(.75+.5*fbm(w.xy*.6));",
          "base=vec3(.205,.20,.20)*(.6+.7*g)*(.75+.5*fbm(w.xy*.6));if(w.y>28.5&&(w.y>46.4||w.x<-34.)){vec2 p=w.xy;"
          "vec2 pc=floor(p/vec2(3.1,2.3)+vec2(h(floor(p.yy/2.3))*.7,0.));float pt=step(.78,h(pc+3.));base*=mix(1.,.82+.3*h(pc),pt);"
          "base*=1.-.35*smoothstep(.62,.8,fbm(p*.9+11.))*smoothstep(.5,.7,vn(p*2.3));"
          "if(w.y>46.4){float tk=smoothstep(.5,.1,abs(abs(p.y-50.)-.85));base*=1.-.12*tk*smoothstep(.3,.6,fbm(p*.6));"
          "float ed=min(p.y-46.5,53.5-p.y);base=mix(base,vec3(.06,.075,.04)*(.7+.6*vn(p*19.)),smoothstep(.55,.05,ed)*.75*smoothstep(.35,.6,fbm(p*.7+2.)));}"
          "else{float ed=min(min(p.y-29.,46.5-p.y),min(p.x+66.,-34.5-p.x));base=mix(base,vec3(.06,.075,.04)*(.7+.6*vn(p*19.)),smoothstep(.5,.05,ed)*.6);}}"
          # the avenue: redwood needles drifted against both kerbs, a paler worn line where the wheels run
          "if(w.x>60.&&w.y>-9.4&&w.y<-2.2){vec2 p=w.xy;float ed=min(p.y+9.3,-2.3-p.y),dr=smoothstep(.9,.05,ed+.5*(fbm(p*vec2(.35,2.))-.5));"
          "base=mix(base,vec3(.15,.075,.04)*(.6+.7*vn(p*vec2(9.,30.))),dr*.85);base*=1.+.08*smoothstep(.6,.1,abs(abs(p.y+5.8)-1.05))*(1.-dr);}")
    # the walk across the west lawn to Whitcombe's door lay 2 mm over the lawn: lifted off it, so it can't flicker from across the lawn
    s.sub("pz(.006,-60.5,.1,-43,1.9,101)", "pz(.014,-60.5,.1,-43,1.9,101)")
    # ---- the founder: old bronze, dark, green where the rain runs, rubbed bright where hands reach (k 131; his plaque and figure only, not the sundial or the armillary) ----
    a, b = "box(cx-.42,cy-.32,2.3,cx+.42,cy+.32,2.38,50);", "box(cx+.72,cy-.36,1.1,cx+.735,cy+.36,1.52,50);"
    i = s.t.index(a); j = s.t.index(b, i) + len(b); assert s.t.count(a) == 1 and j - i < 2000
    s.t = s.t[:i] + s.t[i:j].replace(",50)", ",131)") + s.t[j:]
    s.sub("else if(k==130){", "else if(k==131){float st=fbm(vec2(dot(w.xy,vec2(.7,.7))*9.,w.z*1.6)),up=smoothstep(.2,.8,N.z);"
          "base=vec3(.105,.075,.042)*(.75+.5*vn(w.xy*13.+w.z*7.));base=mix(base,vec3(.13,.25,.19)*(.7+.5*vn(w.xy*7.+w.z*3.)),smoothstep(.42,.7,st)*(1.-.6*up)*.85);"
          "base=mix(base,vec3(.40,.28,.12),up*.35*smoothstep(.5,.8,vn(w.xy*5.+w.z*4.)));gloss=.4;sh=26.;}\n else if(k==130){")
    # the avenue's redwoods: where each one stands, for its contact shadow (look.js)
    s.sub("const r=.16+h*.0155;block(x-r,y-r,x+r,y+r,.2,0)}seed=sv;", "const r=.16+h*.0155;block(x-r,y-r,x+r,y+r,.2,0);(grounds.T||(grounds.T=[])).push([x,y,r])}seed=sv;")
    # the other gravel walks lay 2 mm over the ground under them: lifted clear, as the Whitcombe walk is
    for a in ("pz(.006,-43,-40.4,-38.6,29,101)", "pz(.006,-40,-44.4,-38.6,-40.4,101)", "pz(.006,-43,28.8,-39.6,29.4,101)", "pz(.006,-38.7,.1,-37.9,1.9,101)"):
        s.sub(a, a.replace("pz(.006", "pz(.014"))
    return s
