"""The grounds round the ring (fix-school-2, 23 Dec): the north service quarter (the Kitchen Court, the kitchens, the north-west block, the service lane and yard),
the west lawn and Whitcombe House, the forecourt before Main's east front and the redwood avenue toward the Front Gates. What it changes in the yard scene:
opening/build.py calls yard(scene) after ../athletic/patch.py. The geometry is yard.js (pasted in after the Athletic Building); this file calls it, drops the
forest trees that stood on the new ground (as the Athletic Building's patch does, without moving any other), lets him walk it, and adds three materials:
k 100 the lawn, 101 gravel."""
from pathlib import Path
HERE = Path(__file__).resolve().parent


def yard(s):
    s.sub("{ZONE=Z_PARK;const wall=", (HERE / 'yard.js').read_text() + "\n{ZONE=Z_PARK;const wall=")   # defined ahead of the forest, which asks grClear
    s.sub("athBuilding();\n// two of the lane's iron lamps just outside the gate", "athBuilding();grounds();\n// two of the lane's iron lamps just outside the gate")
    # the forest: what stands on the new ground is dropped again (trees, ferns, fallen limbs), after it is made, so nothing else moves
    s.sub("if(athClear(x,y)){G.length=g0;GC.length=c0}", "if(athClear(x,y)||grClear(x,y)){G.length=g0;GC.length=c0}")
    s.sub("if(athClear(x,y))GC.length=f0", "if(athClear(x,y)||grClear(x,y))GC.length=f0")
    s.sub("if(athClear(x,y)||athClear(x+cos(a)*L,y+sin(a)*L))G.length=g0", "if(athClear(x,y)||athClear(x+cos(a)*L,y+sin(a)*L)||grClear(x,y)||grClear(x+cos(a)*L,y+sin(a)*L))G.length=g0")
    # where he may walk and the camera may go
    s.sub("[-CX+.4,GY+.45,CX-.4,SB-.35],...ATH_AREAS", "[-CX+.4,GY+.45,CX-.4,SB-.35],...ATH_AREAS,...GR_AREAS")
    s.sub("[-CX+.35,GY+.35,CX-.35,SB-.4],...ATH_CAM", "[-CX+.35,GY+.35,CX-.35,SB-.4],...ATH_CAM,...GR_CAM")
    # the lawn (mown in stripes, a trodden line where everyone cuts the corner, dry patches), gravel (warm, raked, pale)
    s.sub("else if(k==57){base=vec3(.62,.59,.52)",
          "else if(k==100){ground=true;float f=fbm(w.xy*1.3),b=vn(w.xy*70.)*.6+vn(w.xy*31.)*.4,mow=step(.5,fract(w.y/2.4)),dk=day>.5?2.1:1.;"
          "base=mix(vec3(.038,.070,.030),vec3(.078,.108,.046),f)*(.62+.7*b)*(.92+.16*mow);base=mix(base,vec3(.11,.085,.045),smoothstep(.62,.8,fbm(w.xy*.7+9.))*.6);"
          "float tr=abs(w.x+w.y*.55+43.-2.*(fbm(w.xy*.9)-.5));base=mix(base,vec3(.115,.085,.055)*(.6+.7*fbm(w.xy*7.)),smoothstep(.7,.1,tr)*smoothstep(.25,.6,fbm(w.xy*1.9)+.25)*step(w.x,-38.)*.7);"
          "base*=dk;hh=.02*b*(1.-smoothstep(.01,.05,fw));N=bump(N,hh);gloss=.1;sh=9.;wet=0.;}\n"
          " else if(k==101){ground=true;float g=vn(w.xy*120.)*.55+vn(w.xy*47.)*.45,f=fbm(w.xy*.5);base=vec3(.42,.37,.29)*(.62+.6*g)*(.85+.3*f)*(day>.5?1.35:1.);"
          "base=mix(base,base*.72,smoothstep(.55,.75,fbm(w.xy*.25+3.)));hh=.012*g*(1.-smoothstep(.01,.05,fw));N=bump(N,hh);gloss=.06;sh=8.;wet=.3;rough=2.;}\n"
          " else if(k==57){base=vec3(.62,.59,.52)")
    return s
