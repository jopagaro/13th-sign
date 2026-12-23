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


COURT = r"""vec3 courtView(vec2 p,vec3 sky,vec3 hc){float lit=clamp(dot(hc,vec3(1.))/.85,0.,1.3),el=(p.y-.45)*1.05,az=(p.x-.5)*1.05,ca=cos(az),E=1.6;vec3 hz=mix(sky,vec3(dot(sky,vec3(.33))),.3)*.82,c=sky;
 float X=-6.6+tan(az)*6.8,kit=step(X,-6.);
 for(int i=0;i<3;i++){float D=i==0?140.:i==1?80.:42.,tr;vec2 q=vec2(tan(az)*D,E+tan(el)*D/ca);float m=rwRank(q,i==0?5.:i==1?6.5:8.,i==2?50.:56.,22.,float(i)*4.+9.,tr);
  vec3 fol=vec3(.10,.17,.125)*(.75+.5*vn(q*vec2(.6,1.1)+float(i)*7.)),bark=vec3(.36,.16,.10)*(.8+.4*vn(vec2(q.x*2.5,q.y*.15)));vec3 col=mix(fol,bark,tr)*lit;
  col=mix(col,hz,clamp(1.-exp(-D*.006),0.,1.)*(.35+.65*lit));c=mix(c,col,m);}
 // the service lane's far wall and its lamp, seen down the carriageway
 float dl=17.3/ca;if(kit<.5&&el<atan((2.2-E)/dl)){vec3 b=vec3(.24,.105,.075)*(.75+.3*fbm(vec2(tan(az)*dl*2.,el*60.)));c=mix(b*lit,hz,.15);}
 // the ground: setts in the court, a gutter, the lane's asphalt beyond
 if(el<0.){float g=E/max(tan(-el),.01)*ca;vec2 q=vec2(tan(az)*g,g);vec3 st=vec3(.36,.34,.31)*(.7+.35*h(floor(q*vec2(5.,8.))))*(.85+.15*smoothstep(.0,.08,min(fract(q.x*5.),fract(q.y*8.))));
  if(g>13.6)st=vec3(.20,.20,.21)*(.8+.3*fbm(q*.6));st=mix(st,st*.55,smoothstep(.3,0.,abs(g-5.2)));if(g<17.3||kit>.5)c=mix(st*lit,hz,1.-exp(-g*.01));}
 // the kitchens: brick front 4.6 m, lean-to slate roof up to 7.4 m at the back, lit windows, a door, steam and a flue
 if(kit>.5){float dw=6.8/ca,top=atan((4.6-E)/dw),rf=atan((7.4-E)/(13.6/ca));
  if(el<rf&&el>-atan(E/dw)){vec3 col;vec3 em=vec3(0.);
   if(el>top){col=vec3(.17,.19,.22)*(.8+.3*vn(vec2(X*4.,el*120.)));float fl=step(abs(X+17.),.45)*step(el,rf+.12);}
   else{float z=E+tan(el)*dw;col=vec3(.29,.12,.085)*(.72+.4*fbm(vec2(X*3.,z*9.)))*(.88+.12*step(.5,fract(z/.0775)))*(.9+.1*step(.08,fract(X/.229+.5*floor(z/.0775))));
    float fx=fract((X+26.)/3.4),w=step(.22,fx)*step(fx,.78)*step(1.1,z)*step(z,3.3);if(w>.5){float mu=step(.9,fract((X+26.)/.6))+step(.92,fract(z/.55));col=mix(mix(vec3(.05,.055,.07),hz*.45,.4),vec3(.85,.82,.76),mu);em=(1.-mu)*vec3(1.,.72,.42)*.35*(.6+.4*h(vec2(floor((X+26.)/3.4),3.)))*clamp(1.-lit*1.1,.12,1.);}
    if(abs(X+9.)<.6&&z<2.2){col=vec3(.24,.15,.09);em=vec3(0.);}}
   c=mix(col*lit,hz,.10)+em;}
  // the tall flue over the roof, and steam from the louvred vents
  if(abs(X+17.)<.5&&el>top&&el<atan((10.5-E)/(10.5/ca)))c=vec3(.26,.11,.08)*lit;
  float stm=smoothstep(.9,0.,length(vec2(X+12.,(el-rf)*12.-.4)*vec2(.7,1.)))*(.5+.5*vn(vec2(X*1.5,el*40.)));c=mix(c,vec3(.9,.9,.88)*max(lit,.4),stm*.45);}
 return c;}
"""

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


# fix-school-2: the office's pictures are museum pictures (../../art/art.json, CC0, credited in ../../art/CREDITS.md), cut from the atlases at build time into one strip
OPICS = [('B-01', 512, 367), ('A-16', 256, 316), ('D-14', 206, 155), ('D-15', 206, 150), ('C-14', 206, 147), ('D-11', 206, 172), ('textures/carpet_kashan_H-03.jpg', 206, 293)]
def office_pics():
    import json, io, base64
    from PIL import Image
    root = HERE.parent.parent; P = {p['id']: p for p in json.loads((root / 'art/art.json').read_text())['pictures']}
    W = sum(w for _, w, _ in OPICS); H = max(h for *_, h in OPICS); o = Image.new('RGB', (W, H)); x = 0
    for i, w, h in OPICS:
        if '/' in i: o.paste(Image.open(root / 'art' / i).convert('RGB').resize((w, h), Image.LANCZOS), (x, 0)); x += w; continue
        p = P[i]; X, Y, w0, h0 = p['rect']; o.paste(Image.open(root / 'art' / p['sheet']).convert('RGB').crop((X, Y, X + w0, Y + h0)).resize((w, h), Image.LANCZOS), (x, 0)); x += w
    b = io.BytesIO(); o.save(b, 'WEBP', quality=86); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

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
    # fix-school-2: the window looks north over the Kitchen Court (docs/CAMPUS.md): setts, the kitchens' brick front with its lit windows, steam and a tall flue
    # on the left, the carriageway to the service lane on the right, redwoods over everything. Eye 1.6 m up, the kitchens 6.8 m off, the window at campus x -6.6
    s.sub("vec3 westView(vec2 p,vec3 sky,vec3 hc){", COURT + "vec3 westView(vec2 p,vec3 sky,vec3 hc){")
    s.sub("sky=westView(p,sky,HC);", "sky=${ENV.name==='office'?'courtView':'westView'}(p,sky,HC);")
    s.sub("felt:[1152,1152,256,128]};", "felt:[1152,1152,256,128],o_photo:[1360,1320,320,240],o_baro:[1700,1320,192,192],o_oil:[1360,1580,256,320],o_rug:[0,1736,640,240],o_bier:[640,1540,512,367],o_pr1:[1624,1584,206,155],o_pr2:[1836,1584,206,150],o_pr3:[1624,1745,206,147],o_plq1:[640,1912,256,64],o_plq2:[900,1912,256,64],o_globe:[1836,1745,206,172],o_kashan:[1152,1668,206,293]};")
    # the museum strip is decoded before the sheet is painted, and drawn into it (officeart.js)
    s.sub("decorTex=tex(art(im));", "if(ENV.name==='office'){const p=new Image;p.src='" + office_pics() + "';await p.decode();window.OPICS_IM=p}decorTex=tex(art(im));")
    # a carved, water-gilt moulding (k 62) and the warm strip under a picture light's hood (k 63)
    s.sub(" else if(k==60){", " else if(k==62){float c=fbm(vec2(al,w.z)*55.)+.5*vn(vec2(al+w.z,w.z-al)*140.);base=vec3(.66,.47,.17)*(.45+.75*c)*(1.-.35*smoothstep(.55,.95,c));gloss=.9;sh=24.;} else if(k==63){emit=vec3(1.,.8,.52)*2.2;base=vec3(0.);} else if(k==66){emit=vec3(1.,.38,.08)*(.5+.6*vn(w.xy*40.+tm*1.5));base=vec3(.05,.02,.01);} else if(k==65){base=vec3(.50,.45,.37)*(.84+.22*fbm(w.xy*1.7));} else if(k==64){float v=fbm(vec2(al,w.z)*3.+w.xy*2.),vein=smoothstep(.05,0.,abs(sin((al+w.z*.7)*7.+v*8.)))+.5*smoothstep(.03,0.,abs(sin((al-w.z)*13.+v*11.)));base=mix(vec3(.82,.79,.72),vec3(.38,.36,.35),clamp(vein,0.,1.)*.65)*(.9+.14*v);gloss=.7;sh=70.;} else if(k==60){")
    s.sub("\n return c}\nconst tex=(im,rep)", "\n if(OFFICE)officeArt(x,on,fill);\n return c}\nconst tex=(im,rep)")
    s.sub("function art(heroImg){", (HERE / 'officeart.js').read_text() + "\nfunction art(heroImg){")
    return s
