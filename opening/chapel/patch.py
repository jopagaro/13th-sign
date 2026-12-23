"""The chapel's door in the quad (fix-school-2): what it changes in the yard scene. opening/build.py calls yard(scene) after ../sunday/patch.py.

The cloister's back wall had a door painted on it at its east end, x 11 (docs/CAMPUS.md: "the cloister doors at (11, 23.6) into the chapel"). It becomes a real
pointed opening, 1.7 m wide, springing at 1.9 m, with two oak leaves that swing in, into the chapel (swing.chapel, set by ../chapel/join.js from the doorway's angle).
The chapel itself is built in the wing's scene (../wing/chapel.js), so on the steps where the wing is loaded (Friday's walk, Saturday morning, Monday) the door opens
on it; on every other step its leaves stay shut and it looks as it always did. While it is open the quad's pixels inside the arch are cleared and the chapel is drawn
there (as ../wing/yard-portal.js does for the tower's west door), and from inside everything of the quad north of the wall is cut away (the oblique plane, d.quad)."""

C = 11.0             # the middle of the opening (campus x)
W = 1.7              # its width
ZS = 1.9             # where its arch springs
WALL = 23.6          # the back wall's face to the quad (courtyard/scene.js: QY+D)
LC, LW, LZS = -20.6, 1.4, 1.7   # the Long Room's stair door at the cloister's west end: its middle, width, springing (../wing/longroom.js LRHX, LRHW, LRHZS)


def yard(s):
    # the back wall in pieces round the opening: west of it, east of it, and over the arch in strips that follow its curve; the stone surround is mdoor's ring
    wall = """
// ---------- the chapel's door in the cloister's back wall (../opening/chapel/patch.py) ----------
function chapelWall(x0){const y=%(y)g,c=%(c)g,W=%(w)g,zs=%(zs)g,h=W/2,seg=(a,b,z0,z1)=>panel('y',y,-1,0,a,b,z0,z1,55,[a+22,z1,b+22,z0]),p=archPts(W);
 seg(x0,c-h,0,4.6);seg(c+h,QX,0,4.6);
 for(const s of [-1,1])for(let i=0;i<p.length-1;i++){const a=c+s*p[i][0],b=c+s*p[i+1][0],za=zs+p[i][1],zb=zs+p[i+1][1],[l,r,zl,zr]=s<0?[a,b,za,zb]:[b,a,zb,za];
  quad([l,y,zl],[r,y,zr],[r,y,4.6],[l,y,4.6],55,[l+22,4.6,r+22,(zl+zr)/2])}
 archRing('y',y,-1,c,W,0,zs,.2,.14,32);archRing('y',y,-1,c,W+.5,zs-.3,zs,.05,.18,32);onWall('y',y,-1,c)(0,.2,-h-.32,h+.32,-.02,.03,32);
 doorLeaves('chapel','y',y,-1,c,W,0,zs,zs+rise(W),-.12);for(const l of LEAVES)if(l.name==='chapel')l.turn=l.turn>0?-1.5:1.5}
""" % dict(y=WALL, c=C, w=W, zs=ZS)
    # the Long Room's stair door at the cloister's west end (../wing/longroom.js): the wall from the cloister's corner to it, the same pointed opening, smaller; lrWall
    # returns where the wall goes on from
    wall += """// ---------- the Long Room's door at the cloister's west end, to the stair up to it (../opening/chapel/patch.py, ../opening/wing/longroom.js) ----------
function lrWall(){const y=%(y)g,c=%(c)g,W=%(w)g,zs=%(zs)g,h=W/2,seg=(a,b,z0,z1)=>panel('y',y,-1,0,a,b,z0,z1,55,[a+22,z1,b+22,z0]),p=archPts(W);
 seg(-QX,c-h,0,4.6);
 for(const s of [-1,1])for(let i=0;i<p.length-1;i++){const a=c+s*p[i][0],b=c+s*p[i+1][0],za=zs+p[i][1],zb=zs+p[i+1][1],[l,r,zl,zr]=s<0?[a,b,za,zb]:[b,a,zb,za];
  quad([l,y,zl],[r,y,zr],[r,y,4.6],[l,y,4.6],55,[l+22,4.6,r+22,(zl+zr)/2])}
 archRing('y',y,-1,c,W,0,zs,.2,.14,32);archRing('y',y,-1,c,W+.5,zs-.3,zs,.05,.18,32);onWall('y',y,-1,c)(0,.2,-h-.32,h+.32,-.02,.03,32);
 doorLeaves('longroom','y',y,-1,c,W,0,zs,zs+rise(W),-.12);for(const l of LEAVES)if(l.name==='longroom')l.turn=l.turn>0?-1.5:1.5;
 // fix-school-2: the corner is lived in: a wall lantern by the door, the Long Room's own notice board (exam lists, prize-giving), ivy in from the garth on the end wall
 wallLantern('y',y,-1,c+h+.62,2.3);framed('y',y,-1,-17.85,1.62,.82,1.04,2);onWall('y',y,-1,-17.85)(0,.1,-.5,.5,.98,1.04,13);
 ivy('x',-QX,1,20.4,23.4,.1,4.3);ivy('y',y,-1,-21.98,c-h-.34,.1,3.9);return c+h}
""" % dict(y=WALL, c=LC, w=LW, zs=LZS)
    s.sub("// ---------- north: the cloister, with the chapel gable over its east end ----------", wall + "// ---------- north: the cloister, with the chapel gable over its east end ----------")
    # every day: the wall with the opening (on Sunday Pembroke's doors are cut into its west part first: ../sunday/patch.py sundayWall); the painted door at x 11 goes
    s.sub("if(ENV.sunday)sundayWall();else panel('y',QY+D,-1,0,-QX,QX,0,4.6,55,[0,4.6,44,0]);", "if(ENV.sunday)sundayWall();else chapelWall(lrWall());")
    s.sub(" let x0=-QX;for(const [c,h,t] of D){", " let x0=lrWall();for(const [c,h,t] of D){")
    # the stone kerb along the wall's foot stops at both doors
    s.sub("onWall('y',QY+D,-1,0)(0,.1,-QX,QX,0,.4,32);", "for(const [a,b] of [[-QX,%g],[%g,%g],[%g,QX]])onWall('y',QY+D,-1,0)(0,.1,a,b,0,.4,32);" % (LC - LW / 2 - .22, LC + LW / 2 + .22, C - W / 2 - .22, C + W / 2 + .22))
    s.sub("seg(x0,QX,0,4.6);", "chapelWall(x0);")
    s.sub("for(const x of ENV.sunday?[11]:[-6.6,11])mdoor('y',QY+D,-1,x);", "for(const x of ENV.sunday?[]:[-6.6])mdoor('y',QY+D,-1,x);")
    s.sub("const swing={", "const swing={chapel:0,longroom:0,")
    # open, the arch is a hole in the quad's picture (as Carrow's door is in ../wing/yard-portal.js)
    s.sub("  if(doorway.quad){",
          "  if(doorway.name==='chapel'||doorway.name==='longroom'){const L=doorway.name==='longroom',c=L?%g:%g,y=%g,half=L?%g:%g,cap=L?%g:%g,p=archPts(half*2),q=[c-half,y,0,c+half,y,0,c+half,y,cap,c-half,y,0,c+half,y,cap,c-half,y,cap];\n"
          "    for(const s of [-1,1])for(let i=0;i<p.length-1;i++)q.push(c,y,cap,c+s*p[i][0],y,cap+p[i][1],c+s*p[i+1][0],y,cap+p[i+1][1]);\n"
          "    gl.useProgram(yardPortalPr.p);gl.uniformMatrix4fv(yardPortalPr.u.vp,false,vp);gl.bindVertexArray(yardPortalVao);gl.bindBuffer(gl.ARRAY_BUFFER,yardPortalBuffer);\n"
          "    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.DYNAMIC_DRAW);gl.colorMask(false,false,false,true);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,q.length/3);gl.depthMask(true);gl.colorMask(true,true,true,true);return}\n"
          "  if(doorway.quad){" % (LC, C, WALL - .045, LW / 2, W / 2, LZS, ZS))
    return s
