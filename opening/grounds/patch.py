"""The landscape round the school (school-grounds, 23 Dec): what it changes in the yard scene. opening/build.py calls yard(scene) after ../outbuildings/patch.py.
land.js (the plants, logs, the avenue's redwoods, beds, urns, the field's posts, the service yard's van and herb beds, sign posts) is pasted in ahead of the car park,
as the outbuildings' yard.js is, and schoolLand() runs after their grounds(). air.js draws what the world pass can't (sun shafts, mist, steam, rooks, the flag, the
lettered signboards) from one hook at the end of scenePass. New materials: k 111 garden earth, 112 moss-backed bark, 113 sword fern frond (cut out), 114 climbing
rose (cut out, on the ivy cell), 115 a clump of flowers or herbs (cut out), 116 the laundry van's paint. The quad's lawn (k 31) gets real mowing stripes (light or
dark by which way you look along them) and a trimmed edge."""
from pathlib import Path
HERE = Path(__file__).resolve().parent


def yard(s):
    s.sub("\n{ZONE=Z_PARK;const wall=", "\n" + (HERE / 'land.js').read_text() + "\n" + (HERE / 'air.js').read_text() + "\n{ZONE=Z_PARK;const wall=")
    s.sub("grounds();\n// two of the lane's iron lamps just outside the gate", "grounds();schoolLand();\n// two of the lane's iron lamps just outside the gate")
    # the avenue's maples (outbuildings/yard.js) give way to redwoods (land.js gsAvenue): the user wants no broadleaf trees round the school. Only while that
    # loop is still there (fix-school-2 is asked to cut it, docs/polish/CROSS-EDITS.md); its unlit lamp posts stay
    old = "grMaple(x,-12.4,i*2+1);grMaple(x+4.5,.8,i*2+2);"
    if s.t.count(old) == 1:
        s.sub(old, "")
    # one hook: the grounds' air after the lamps' glow, still inside scenePass (vp, eye, view, mir in scope)
    s.sub("gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LESS)}", "GSA.draw(vp,eye,view,mir);gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LESS)}")
    # the quad's lawns: mowing stripes that are light looking one way along them and dark the other, and a darker trimmed band along the stone edging
    s.sub("float mow=step(.5,fract((w.x+w.y*.0)/2.2));float f=fbm(w.xy*1.3),b=vn(w.xy*vec2(70.,70.))*.6+vn(w.xy*31.)*.4;base=mix(vec3(.038,.070,.030),vec3(.078,.108,.046),f)*(.62+.7*b)*(.92+.16*mow);",
          "float ms=step(.5,fract(w.x/2.2))*2.-1.,mow=.5+.5*ms*clamp(V.x*1.6,-1.,1.);float f=fbm(w.xy*1.3),b=vn(w.xy*vec2(70.,70.))*.6+vn(w.xy*31.)*.4;base=mix(vec3(.038,.070,.030),vec3(.078,.108,.046),f)*(.66+.6*b)*(.80+.36*mow)*(.8+.2*smoothstep(.16,.34,lw));")
    s.sub("else if(k==57){base=vec3(.62,.59,.52)",
          # garden earth: dark loam with bark mulch
          "else if(k==111){ground=true;float g=vn(w.xy*60.)*.6+vn(w.xy*17.)*.4;base=vec3(.075,.05,.035)*(.6+.8*g);base=mix(base,vec3(.16,.10,.06),smoothstep(.62,.8,vn(w.xy*9.))*.6)*(day>.5?1.8:1.);hh=.01*g*(1.-smoothstep(.01,.05,fw));N=bump(N,hh);gloss=.05;sh=8.;}\n"
          # a fallen redwood: furrowed red-brown bark, moss thick on its back
          " else if(k==112){float m=smoothstep(.1,.55,N.z+.3*(fbm(w.xy*1.7+w.z*2.)-.5));float rg=vn(vec2(w.x*.9+w.y*.9,w.z*7.)+w.yx*2.3);vec3 bk=vec3(.20,.085,.05)*(.5+.75*rg);"
          "vec3 mo=mix(vec3(.045,.095,.022),vec3(.12,.18,.035),fbm(w.xy*3.+w.z*2.))*(.65+.6*vn(w.xy*28.+w.z*19.));base=mix(bk,mo,m)*(day>.5?1.75:1.);hh=.02*rg*(1.-m)+.008*m*vn(w.xy*40.+w.z*30.);N=bump(N,hh);gloss=.04;sh=8.;wrap=.3;}\n"
          # a sword fern's frond: a stem and the pinnae either side, cut out of the card; uv lie in the leaf sheet's branch cell (0..1 is that cell x2)
          " else if(k==113){vec2 lu=uv*2.;float x=abs(lu.x-.5)*2.,y=lu.y,L=(.32+.68*smoothstep(0.,.22,y))*(1.-.88*smoothstep(.72,1.,y)),q=y*26.-x*2.4,f=fract(q);"
          "if(x>.045*(1.-y)+.012&&(x>L||abs(f-.5)>.42*(1.-pow(x/max(L,.01),2.))+.03))discard;float tip=smoothstep(.45,1.,y);"
          "base=mix(vec3(.026,.068,.020),vec3(.070,.135,.034),.3+.4*par.x+.3*tip)*(.72+.4*vn(vec2(floor(q),par.x*40.)))*(1.-.25*smoothstep(.6,1.,x/max(L,.01)))*(day>.5?1.55:1.);trans=.45;wrap=.45;gloss=.16;sh=12.;}\n"
          # climbing roses: the ivy cell's leaves, darker, with blooms
          " else if(k==114){if(lf.a<.42)discard;base=lf.rgb*vec3(.42,.62,.40);vec2 c=wall*6.5+par.x*31.,i=floor(c),f=fract(c)-.5;float bl=step(.55,h(i+par.x*7.))*smoothstep(.38,.2,length(f+.22*(vec2(h(i+1.),h(i+2.))-.5)));"
          "vec3 rc=mix(vec3(.60,.05,.08),vec3(.86,.44,.50),step(.5,fract(par.x*3.7)));base=mix(base,rc*(.7+.4*h(i+3.)),bl);gloss=.18;sh=14.;wrap=.3;}\n"
          # a clump of garden plants on crossed cards (uv in the leaf sheet's grass cell): par.x the kind, par.y its own seed
          " else if(k==115){vec2 lu=(uv-vec2(.5,0.))/vec2(.5,.25);float x=lu.x,y=1.-lu.y,p=par.x,sd=par.y*57.;bool spk=p<.1||(p>.75&&p<.85);float n=vn(vec2(x*26.+sd,y*3.)),cx=fract(x*5.+sd);"
          "float H=spk?(.3+.7*smoothstep(.5,0.,abs(cx-.5)))*(.75+.35*vn(vec2(floor(x*5.+sd),2.))):(.5+.5*sqrt(max(0.,1.-pow(2.*x-1.,2.))))*(.8+.32*n),e=H-y;if(e<0.)discard;"
          "if(spk&&abs(cx-.5)>.12+.3*(1.-y))discard;if(!spk&&e<.14&&vn(vec2(x*46.+sd,y*46.))<.55-e*3.5)discard;"
          "vec3 g=mix(vec3(.028,.058,.020),vec3(.080,.130,.042),n)*(.5+.65*y);if(p>.85&&p<.95)g=mix(vec3(.09,.11,.07),vec3(.19,.21,.14),n)*(.55+.55*y);"
          "vec2 c=vec2(x*(spk?11.:7.),y*(spk?14.:6.))+sd,i=floor(c),f=fract(c)-.5;float fl=step(spk?.3:.45,h(i))*smoothstep(.44,.2,length(f))*smoothstep(H*(spk?.3:.5),H*(spk?.5:.78),y);"
          "vec3 fc=p<.1?vec3(.34,.22,.60):p<.3?mix(vec3(.62,.05,.08),vec3(.88,.46,.53),step(.5,h(i+5.))):p<.5?vec3(.86,.85,.80):p<.7?mix(vec3(.92,.40,.05),vec3(.95,.72,.10),h(i+3.)):p<.85?vec3(.70,.30,.56):vec3(0.);"
          "if(p>.85)fl=0.;base=mix(g,fc*(.75+.35*h(i+7.)),fl)*(day>.5?1.5:1.);trans=.3;wrap=.4;gloss=.08;sh=10.;}\n"
          # the laundry van: cream over bottle green
          " else if(k==116){base=(w.z>1.3?vec3(.60,.56,.46):vec3(.05,.13,.09))*(.85+.2*vn(w.xy*3.+w.z));if(abs(w.z-1.3)<.05)base=vec3(.45,.33,.12);gloss=.5;sh=40.;}\n"
          # redwood sorrel: trefoils of heart-shaped leaflets in a loose mat, cut out (uv in the fallen-leaf cell)
          " else if(k==117){vec2 lu=(uv-vec2(.5,.25))/vec2(.5,.25),pc=lu-.5;float rr=length(pc)+.18*(vn(lu*5.+par.x*9.)-.5);if(rr>.46)discard;vec2 c=lu*9.+par.x*7.,i=floor(c),f=fract(c)-.5;f+=.25*(vec2(h(i),h(i+3.))-.5);"
          "float an=h(i+5.)*6.283,best=9.;for(int j=0;j<3;j++){float a=an+float(j)*2.094;vec2 d=vec2(cos(a),sin(a)),q=vec2(dot(f,d),dot(f,vec2(-d.y,d.x)));q.x-=.17;best=min(best,length(vec2(q.x*1.1,abs(q.y)*1.5-.03*(1.-q.x*4.))));}"
          "if(best>.15)discard;base=mix(vec3(.040,.090,.026),vec3(.085,.165,.045),h(i+9.))*(.75+.4*smoothstep(.15,0.,best))*(day>.5?1.6:1.);ground=true;N=G=vec3(0.,0.,1.);gloss=.1;sh=10.;}\n"
          " else if(k==57){base=vec3(.62,.59,.52)")
    return s
