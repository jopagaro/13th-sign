"""Sunday morning on the school page (../sunday.js): what it changes in two scenes. opening/build.py calls yard(scene) after ../carrow/patch.py, and
office(scene) on a second copy of Room 207's code, which is Pembroke's office.

The office opens off the cloister, by the door at x -6.6 that was always drawn there (docs/CAMPUS.md: "the cloister doors at (-6.6, 23.6) into the north
range"), and has a second, smaller door 1.35 m along to the west: the side door Elliot leaves on the latch. On Sunday (ENV.sunday) both are real openings
with a leaf that swings into the office; the bench by them is the one for five that seven boys sit on. Every other day the quad is drawn as it was."""
from pathlib import Path
HERE = Path(__file__).resolve().parent

# the two doors, in the quad's frame: middle of the opening, half its width, its height. The office's own frame is Room 207's turned half round (../sunday.js DOORS)
MAIN = (-6.6, .46, 2.1)
SIDE = (-7.95, .40, 1.95)
WALL = 23.6          # the cloister's back wall, facing the quad (courtyard/scene.js: QY+D)
TH = .16             # its thickness at the doors: the office's linings are as deep


def yard(s):
    m, sd = MAIN, SIDE
    # the back wall in pieces round the two openings, a stone lining in each, a square-headed stone surround and hood, and one oak leaf
    s.sub("pz(4.4,-QX,QY+.5,QX,QY+D,52);panel('y',QY+D,-1,0,-QX,QX,0,4.6,55,[0,4.6,44,0]);",
          "pz(4.4,-QX,QY+.5,QX,QY+D,52);if(ENV.sunday)sundayWall();else panel('y',QY+D,-1,0,-QX,QX,0,4.6,55,[0,4.6,44,0]);")
    s.sub("for(const x of [-11,4.4,17.6])bench('y',QY+D,-1,x,1.8);for(const x of [-6.6,11])mdoor('y',QY+D,-1,x);",
          "for(const x of [-11,4.4,17.6])bench('y',QY+D,-1,x,ENV.sunday&&x===-11?2.5:1.8);for(const x of ENV.sunday?[11]:[-6.6,11])mdoor('y',QY+D,-1,x);")
    wall = """
// ---------- Sunday: the doors of Pembroke's office in the cloister's back wall (../opening/sunday/patch.py) ----------
function sundayWall(){const y=%(w)g,D=[[%(mc)g,%(mh)g,%(mt)g,'office'],[%(sc)g,%(sh)g,%(st)g,'side']].sort((a,b)=>a[0]-b[0]),seg=(a,b,z0,z1)=>panel('y',y,-1,0,a,b,z0,z1,55,[a+22,z1,b+22,z0]);
 let x0=-QX;for(const [c,h,t] of D){seg(x0,c-h,0,4.6);seg(c-h,c+h,t,4.6);x0=c+h}seg(x0,QX,0,4.6);
 for(const [c,h,t,name] of D){const P=(x,d,z)=>[x,y+d,z];
  // the lining: two sides and the head, as deep as the office's (%(th)g)
  quad(P(c-h,0,0),P(c-h,%(th)g,0),P(c-h,%(th)g,t),P(c-h,0,t),32,0,[1,0,0]);quad(P(c+h,%(th)g,0),P(c+h,0,0),P(c+h,0,t),P(c+h,%(th)g,t),32,0,[-1,0,0]);quad(P(c-h,0,t),P(c+h,0,t),P(c+h,%(th)g,t),P(c-h,%(th)g,t),32,0,[0,0,-1]);
  // the surround: jambs and lintel of dressed stone, a hood over it, a step
  const B=onWall('y',y,-1,c);for(const s of [-1,1])B(0,.07,s*h,s*(h+.2),0,t+.22,32);B(0,.07,-h-.2,h+.2,t,t+.22,32);B(0,.13,-h-.3,h+.3,t+.22,t+.3,32);B(0,.26,-h-.12,h+.12,0,.03,32);
  // one oak leaf hinged at its west side, swinging in (into the office): the quad's own door material, its head square
  const keep=TG,V=[];TG=V;PAR=[2*h,t,0];const d=%(th)g*.55,a=c-h,b=c+h;quad(P(b,d,0),P(a,d,0),P(a,d,t),P(b,d,t),49,[h,t,-h,0]);quad(P(a,d+.05,0),P(b,d+.05,0),P(b,d+.05,t),P(a,d+.05,t),49,[-h,t,h,0]);PAR=[0,0,0];
  box(b-.11,y+d-.06,.98,b-.07,y+d-.005,1.04,44);TG=keep;LEAVES.push({name,V,hinge:[a,y+d+.025],turn:1.62})}}
""" % dict(w=WALL, mc=m[0], mh=m[1], mt=m[2], sc=sd[0], sh=sd[1], st=sd[2], th=TH)
    s.sub("// ---------- north: the cloister, with the chapel gable over its east end ----------", wall + "// ---------- north: the cloister, with the chapel gable over its east end ----------")
    # the leaves turn with swing.office and swing.side (../sunday.js sets them from the doorway's own angle)
    assert s.t.count("const swing={") == 1
    s.t = s.t.replace("const swing={", "const swing={office:0,side:0,")
    # through an open office door the yard's pixels are cleared (as for Carrow's door, ../wing/yard-portal.js), and seen from inside, everything north of the wall is cut away
    s.sub("  if(doorway.carrow){",
          "  if(doorway.quad){const [c,y,half,cap]=doorway.quad,q=[c-half,y,0,c+half,y,0,c+half,y,cap,c-half,y,0,c+half,y,cap,c-half,y,cap];"
          "gl.useProgram(yardPortalPr.p);gl.uniformMatrix4fv(yardPortalPr.u.vp,false,vp);gl.bindVertexArray(yardPortalVao);gl.bindBuffer(gl.ARRAY_BUFFER,yardPortalBuffer);"
          "gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.DYNAMIC_DRAW);gl.colorMask(false,false,false,true);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);gl.colorMask(true,true,true,true);return}\n"
          "  if(doorway.carrow){")
    s.sub("ENV.open[0]?.name==='school-west'?[-1,0,0,20.46]:[1,0,0,21.93]",
          "ENV.open[0]?.name==='school-west'?[-1,0,0,20.46]:ENV.open[0]?.quad?[0,-1,0,ENV.open[0].quad[1]-.01]:[1,0,0,21.93]")
    return s


def office(s):
    """Room 207's code, made into the office: the same engine, light and people, its own shell and furniture (office.js) in place of 207's"""
    a = "// ---------- the shell ----------"
    b = "const NS=lamps.filter(l=>l.cast).length"
    i = s.t.index(a); j = s.t.index(b, i)
    body = s.t[i:j]
    hoist = "const WX0=1.35,WX1=2.85,WZ0=.8,WZ1=2.55,WY=-.13;"
    assert body.count(hoist) == 1
    body = body.replace(hoist, "")
    s.t = s.t[:i] + "const OFFICE=ENV.name==='office',WX0=OFFICE?2.0:1.35,WX1=OFFICE?3.4:2.85,WZ0=.8,WZ1=2.55,WY=-.13,OFFB=[];\nif(!OFFICE){" + body + "}else{\n" + (HERE / 'office.js').read_text() + "\n}\n" + s.t[j:]
    s.sub("const OX=2,RW=4.2,RD=5.5,DX=2.1,", "const OX=2,RW=ENV.name==='office'?5.4:4.2,RD=ENV.name==='office'?6.4:5.5,DX=ENV.name==='office'?2.7:2.1,")
    s.sub("const BOXES=[RB(", "const BOXES=OFFICE?OFFB:[RB(")
    s.sub("const CAM=[RB(.3,.3,2.6,4.72),", "const CAM=OFFICE?[RB(.3,.3,RW-.3,RD-.3)]:[RB(.3,.3,2.6,4.72),")
    # the office's own pictures, painted into the same sheet (office.js OFFICE_ART), in a part of it Room 207 does not use
    s.sub("felt:[1152,1152,256,128]};", "felt:[1152,1152,256,128],o_photo:[1360,1320,320,240],o_baro:[1700,1320,192,192],o_oil:[1360,1580,256,320],o_rug:[0,1736,640,240]};")
    s.sub("\n return c}\nconst tex=(im,rep)", "\n if(OFFICE)officeArt(x,on,fill);\n return c}\nconst tex=(im,rep)")
    s.sub("function art(heroImg){", (HERE / 'officeart.js').read_text() + "\nfunction art(heroImg){")
    return s
