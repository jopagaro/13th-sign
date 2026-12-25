"""Whitcombe House, the girls' house, inside (visual-places, 24 Dec 2026; docs/design/WEEKEND-PLAY.md 6.4): North Hall's rooms re-dressed, as Carrow House is
(../carrow/patch.py, which runs first). opening/build.py calls hall(scene) after ../carrow/patch.py has made Carrow. ENV.house('Whitcombe House') turns it on, and
ENV.house('North Hall') turns it off. The pieces, colours and pictures are house.js; this file wires them in:
  - the house: WHIT (0/1) beside CARROW (0/1); the shaders get one number, carrow = 1 Carrow, -1 Whitcombe, 0 North Hall;
  - North Hall's boys' things (marked +100) go in Whitcombe as in Carrow; Whitcombe's own (marked +200) show only in Whitcombe; North Hall's colours (NH) only in North Hall;
  - the windows look out from Whitcombe's place on the lawn (outside(), moved as Carrow's are), and see North Hall across it;
  - the door plates and pictures (whitArt), two lamps of its own (Sloane's, the television), its furniture's boxes for people (WH_BOX), ENV.whitSpots for mischief."""
from pathlib import Path
import re
HERE = Path(__file__).resolve().parent


def hall(s):
    # the house: Carrow only when it is Carrow, Whitcombe when it is Whitcombe; lamps, pictures and shadows follow either change
    s.sub("const was=CARROW;CARROW=n==='North Hall'?0:1;carrowLight();",
          "const was=CARROW+2*WHIT;CARROW=n==='Carrow House'?1:0;WHIT=n==='Whitcombe House'?1:0;carrowLight();whitLight();")
    s.sub("if(was!==CARROW&&shTex.made)bakeShadows()", "if(was!==CARROW+2*WHIT&&shTex.made)bakeShadows()")
    s.sub("if(HOUSE!=='North Hall')carrowArt(x);", "if(HOUSE==='Carrow House')carrowArt(x);if(HOUSE==='Whitcombe House')whitArt(x);")
    s.sub("x.fillText(HOUSE==='North Hall'?'Rooms 201 – 210':'Rooms 1 – 10',512,470)",
          "x.fillText(HOUSE==='North Hall'?'Rooms 201 – 210':HOUSE==='Whitcombe House'?'Rooms 1 – 12':'Rooms 1 – 10',512,470)")
    # the pieces, the colours and the pictures, after Carrow's
    s.sub("const MOv=new Float32Array(moons.flatMap(m=>m.o))", (HERE / 'house.js').read_text() + "\nconst MOv=new Float32Array(moons.flatMap(m=>m.o))")
    s.sub("NL=41,", "NL=43,")
    s.sub("const k=ENV.lampK(l.up?0:i,c.eye)*(1+", "const k=ENV.lampK(l.up?0:l.low?LOW0:i,c.eye)*(1+")
    # one number for the shaders (every place Carrow's patch hands CARROW to a program)
    n = s.t.count(".u.carrow,CARROW)")
    assert n >= 5, 'whitcombe: carrow uniforms found %d times' % n
    s.t = s.t.replace(".u.carrow,CARROW)", ".u.carrow,CARROW?1:WHIT?(WHFIRE?-2:-1):0)")      # -2: Whitcombe with the fire-escape window open (mischief, join.js)
    # what each house draws: +100 North Hall's own (and the cords Carrow has not got), +200 Whitcombe's own
    s.sub("int kk=int(d+.5);k=kk>=100?kk-100:kk;gl_Position=kk>=100&&carrow>.5?vec4(0.,0.,-2.,1.):vp*vec4(a,1.);",
          "int kk=int(d+.5);k=kk>=200?kk-200:kk>=100?kk-100:kk;gl_Position=(kk>=200?carrow>-.5:kk>=100&&abs(carrow)>.5)?vec4(0.,0.,-2.,1.):vp*vec4(a,1.);")
    s.sub("void main(){gl_Position=int(d+.5)>=100&&carrow>.5?vec4(0.,0.,-2.,1.):vp*vec4(a,1.);}",
          "void main(){int kk=int(d+.5);gl_Position=(kk>=200?carrow>-.5:kk>=100&&abs(carrow)>.5)?vec4(0.,0.,-2.,1.):vp*vec4(a,1.);}")
    s.sub("NH_ON='carrow<.5';", "NH_ON='abs(carrow)<.5';")
    # Whitcombe's colours after Carrow's, its paper and chintz ahead of outside(); its windows look out from the lawn, and see North Hall
    s.sub("${CARROW_GLSL}", "${CARROW_GLSL}${WHIT_GLSL}")
    s.sub("vec3 outside(vec3 ro,vec3 rd){", "${WHIT_FN}\nvec3 outside(vec3 ro,vec3 rd){")
    s.sub("rd=vec3(rd.y,-rd.x,rd.z);}rd+=vec3(1e-5);", "rd=vec3(rd.y,-rd.x,rd.z);}else if(carrow<-.5){ro=vec3(35.5-ro.x,44.-ro.y,ro.z);rd=vec3(-rd.x,-rd.y,rd.z);}rd+=vec3(1e-5);")
    s.sub("if(carrow>.5){vec3 t0=(vec3(-8.5,-4.,GR)-ro)/rd", "if(abs(carrow)>.5){vec3 t0=(vec3(-8.5,-4.,GR)-ro)/rd")
    # people keep out of Whitcombe's furniture, not North Hall's
    s.sub("carrowNow()?BOXES:BOXES.concat(NH_BOX)", "carrowNow()?BOXES:WHIT?BOXES.concat(WH_BOX):BOXES.concat(NH_BOX)")
    # where things are, for mischief
    s.sub("decorTex=tex(art(im));ENV.house=", "decorTex=tex(art(im));ENV.whitSpots=WH_SPOTS;ENV.whitcombe=()=>!!WHIT;ENV.whitFire=v=>{WHFIRE=v?1:0};ENV.house=")
    return s


# ---------- the lawn side (mischief, 24 Dec 2026): Whitcombe's three ways in, from the yard (yard.js; the joins are join.js) ----------
def yard(s):
    s.sub("function grRail(a,b,h=1.0){", (HERE / 'yard.js').read_text() + "\nfunction grRail(a,b,h=1.0){")
    # the north gable: the back door, the fire escape and its open window
    s.sub("range('y',y1,1,x0,x1,H,{strings:[3.7],bays:[-72,-65],floors:fl,noparapet:1});", "whGable(x0,x1,y1,H,fl);")
    # the front door in the porch: an opening with two leaves in it (swing.whitfront) where a painted door was
    s.sub("range('x',x1,1,y0,y1,H,{strings:[3.7],bays,floors:fl,noparapet:1});", "range('x',x1,1,y0,y1,H,{strings:[3.7],bays,floors:fl,noparapet:1,door:{c:1,W:1.4,zs:1.95,th:.3},gaps:[[.2,1.8]]});")
    s.sub("mdoor('x',x1,1,1,1.4,1.95);", "archRing('x',x1,1,1,1.4,0,1.95,.2,.14,32);doorLeaves('whitfront','x',x1,1,1,1.4,0,1.95,1.95+rise(1.4),-.14);")
    s.sub("const swing={", "const swing={whitfront:0,whitback:0,whitfire:0,")
    # the stair's treads and the landing are floor
    s.sub("const floorAt=(x,y)=>doorOpen&&", "const floorAt=(x,y)=>{const w=whFloorAt(x,y);return w!==null?w:floorAt0(x,y)},floorAt0=(x,y)=>doorOpen&&")
    return s
