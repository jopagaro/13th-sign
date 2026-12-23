"""The car park's side doors, the paths outside them, the Athletic Building's outside and its playing field (fix-school-2): what they change in the yard scene.
opening/build.py calls yard(scene) after ../chapel/patch.py. The yard's own geometry is yard.js, pasted in ahead of the car park's walls; this file only cuts the
walls for the doors, keeps the trees off the new ground (without moving any other tree: the trees are still grown, then thrown away), lets him walk the new ground,
adds the materials (k 90 the field, 91 the copper roof, 92 white paint) and, while the Athletic Building's door is open, the hole in the yard's picture and the plane
that cuts the yard away behind it from inside (as ../chapel/patch.py does for the chapel). The building's inside is ../wing/athletic.js; the joins are join.js."""
from pathlib import Path
HERE = Path(__file__).resolve().parent


def yard(s):
    s.sub("{ZONE=Z_PARK;const wall=", (HERE / 'yard.js').read_text() + "{ZONE=Z_PARK;const wall=")
    # the walls stop at piers either side of each door (Monday: the west opening is the service gate, as before)
    s.sub("if(ENV.monday){wall('x',-CX,1,GY,-44.0,2.5);wall('x',-CX,1,-41.0,SB,2.5)}else wall('x',-CX,1,GY,SB,2.5);wall('x',CX,-1,GY,SB,2.5);",
          "if(ENV.monday){wall('x',-CX,1,GY,-44.0,2.5);wall('x',-CX,1,-41.0,SB,2.5)}else{wall('x',-CX,1,GY,-43.6,2.5);wall('x',-CX,1,-40.6,SB,2.5);parkDoor(-1)}"
          "wall('x',CX,-1,GY,-43.6,2.5);wall('x',CX,-1,-40.6,SB,2.5);parkDoor(1);")
    # the black sedan in the east row stood in the bay in front of the east door: it is parked one bay north (y -37.9), which was empty
    s.sub("{mesh:'sedan',x:11.2,y:-41.6,", "{mesh:'sedan',x:11.2,y:-37.9,")
    s.sub("// two of the lane's iron lamps just outside the gate", "athBuilding();\n// two of the lane's iron lamps just outside the gate")
    # the forest: every tree, fern and fallen limb is made as before, and those that stand on the new ground are dropped again
    s.sub("continue;giant(x,y,band===0?55+rnd()*30:65+rnd()*28,band)}",
          "continue;{const g0=G.length,c0=GC.length;giant(x,y,band===0?55+rnd()*30:65+rnd()*28,band);if(athClear(x,y)){G.length=g0;GC.length=c0}}}")
    s.sub("continue;made++;", "continue;made++;const f0=GC.length;")
    s.sub("norm([d2[0]*.3,d2[1]*.3,1]))}}AO=1;PAR=[0,0,0]});", "norm([d2[0]*.3,d2[1]*.3,1]))}if(athClear(x,y))GC.length=f0}AO=1;PAR=[0,0,0]});")
    s.sub("rod([x,y,r*.7],[x+cos(a)*L,y+sin(a)*L,r*.5],r,41)}",
          "{const g0=G.length;rod([x,y,r*.7],[x+cos(a)*L,y+sin(a)*L,r*.5],r,41);if(athClear(x,y)||athClear(x+cos(a)*L,y+sin(a)*L))G.length=g0}}")
    # where he may walk and the camera may go: the track west to the forecourt, the east path (the doorways themselves only while open: parkWay)
    s.sub("const AREAS=[[-21.7,-1.5,-18,1.5],[-QX+.3,-QY+.35,QX-.3,QY+3.25],[-1.75,-29.5,1.75,-18],[-CX+.4,GY+.45,CX-.4,SB-.35]",
          "const AREAS=[[-21.7,-1.5,-18,1.5],[-QX+.3,-QY+.35,QX-.3,QY+3.25],[-1.75,-29.5,1.75,-18],[-CX+.4,GY+.45,CX-.4,SB-.35],...ATH_AREAS")
    s.sub("[-1.72,-29.5,1.72,-18],[-CX+.35,GY+.35,CX-.35,SB-.4]", "[-1.72,-29.5,1.72,-18],[-CX+.35,GY+.35,CX-.35,SB-.4],...ATH_CAM")
    s.sub("const swing={", "const swing={parkW:0,parkE:0,athletic:0,")
    s.sub("staticShadows,get CAR(){return CAR}", "staticShadows,parkWay,get CAR(){return CAR}")
    # materials: the field (grass, lines, the cinder track, the forest floor at its edges), the copper roof, white paint
    s.sub("else if(k==57){base=vec3(.62,.59,.52)",
          "else if(k==90){ground=true;vec2 c=w.xy-vec2(-105.,-100.);float qx=abs(c.x)-25.,od=qx>0.?length(vec2(qx,c.y)):abs(c.y),f=fbm(w.xy*1.3),b=vn(w.xy*70.)*.6+vn(w.xy*31.)*.4,dk=day>.5?2.:1.;\n"
          "  vec3 grass=mix(vec3(.038,.070,.030),vec3(.078,.108,.046),f)*(.62+.7*b)*(.9+.14*step(.5,fract(c.x/6.)))*dk,duff=mix(vec3(.058,.032,.021),vec3(.100,.058,.034),f)*(.72+.5*vn(w.xy*6.))*(day>.5?1.9:1.);\n"
          "  if(od<24.){base=grass;vec2 a=abs(c);float L=abs(max(a.x-32.,a.y-22.));L=min(L,max(abs(c.x),a.y-22.));L=min(L,max(abs(a.x-22.),a.y-22.));L=min(L,max(abs(a.x-27.),a.y-22.));base=mix(base,vec3(.62,.62,.56)*dk*.5,smoothstep(.09,.05,L));}\n"
          "  else if(od<31.3){base=vec3(.40,.16,.09)*(.8+.3*fbm(w.xy*3.))*(.85+.2*vn(w.xy*40.))*dk*.6;float ln=fract((od-24.)/1.22);base=mix(base,vec3(.6,.58,.52)*dk*.5,smoothstep(.04,.02,min(ln,1.-ln)*1.22)*.8);}\n"
          "  else base=mix(grass*.8,duff,smoothstep(31.3,38.,od+6.*fbm(w.xy*.3)));\n"
          "  vec2 r=vec2(min(w.x+168.,-42.-w.x),min(w.y+138.,-62.-w.y));base=mix(duff,base,smoothstep(0.,6.,min(r.x,r.y)));gloss=.08;sh=9.;wet=0.;}\n"
          " else if(k==91){float q=fract(w.x/.5),e=min(q,1.-q)*.5;base=vec3(.17,.30,.25)*(.8+.3*fbm(w.xy*2.))*(.6+.4*smoothstep(0.,.02,e));gloss=.35;sh=30.;}\n"
          " else if(k==92){base=vec3(.72,.72,.68);gloss=.3;sh=30.;}\n"
          " else if(k==57){base=vec3(.62,.59,.52)")
    # the front door open: its rectangle is a hole in the quad's picture, and from inside the yard is cut at the door's face (join.js sets d.plane)
    s.sub("  if(doorway.quad){",
          "  if(doorway.name==='athletic'){const x=-39.97,y=-45,h=.9,c=2.4,q=[x,y-h,0,x,y+h,0,x,y+h,c,x,y-h,0,x,y+h,c,x,y-h,c];\n"
          "    gl.useProgram(yardPortalPr.p);gl.uniformMatrix4fv(yardPortalPr.u.vp,false,vp);gl.bindVertexArray(yardPortalVao);gl.bindBuffer(gl.ARRAY_BUFFER,yardPortalBuffer);\n"
          "    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.DYNAMIC_DRAW);gl.colorMask(false,false,false,true);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,q.length/3);gl.depthMask(true);gl.colorMask(true,true,true,true);return}\n"
          "  if(doorway.quad){")
    s.sub("ENV.open[0]?.quad?[0,-1,0,ENV.open[0].quad[1]-.01]:", "ENV.open[0]?.plane?ENV.open[0].plane:ENV.open[0]?.quad?[0,-1,0,ENV.open[0].quad[1]-.01]:")
    return s
