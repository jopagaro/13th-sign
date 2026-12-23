"""Carrow House's front door, in the quad's south range east of the gatehouse: what it changes in the quad. opening/build.py calls yard(scene) after
opening/adapt*.py and ../backstair/patch.py have made the scene. Carrow House has no rooms of its own: on the school page its door opens on North Hall's
lobby, stairs and corridor, with other people in them (../blacktie.js). The door is in the second bay from the gatehouse (x 11), where a ground-floor window was."""
from pathlib import Path
HERE=Path(__file__).resolve().parent
DOOR=11; W=1.9; ZS=2.05
def yard(s):
    # an arched opening with a stone reveal, as North Hall's porch has at its back, and the plinth broken for it
    s.sub("range('y',-QY,1,a0,a1,7.9,{strings:[3.9],bays,","range('y',-QY,1,a0,a1,7.9,{...(k?{door:{c:%g,W:%g,zs:%g,th:.35},gaps:[[%g,%g]]}:{}),strings:[3.9],bays,"%(DOOR,W,ZS,DOOR-W/2-.1,DOOR+W/2+.1))
    s.sub("{if(ax==='x'&&pos===-QX&&c===-17.6&&j===0)return;","{if(ax==='x'&&pos===-QX&&c===-17.6&&j===0)return;if(ax==='y'&&pos===-QY&&dir>0&&abs(c-%g)<.01&&j===0)return;"%DOOR)
    # two oak leaves in it that swing in (swing.carrow), and a step
    s.sub("ivy('y',-QY,1,17.9,21.6,.1,6.4);","ivy('y',-QY,1,17.9,21.6,.1,6.4);doorLeaves('carrow','y',-QY,1,%g,%g,0,%g,%g+rise(%g),-.14);box(%g,-QY,-.02,%g,-QY+.32,.012,32);"%(DOOR,W,ZS,ZS,W,DOOR-W/2-.15,DOOR+W/2+.15))
    s.sub("const swing={tower:0,porch:0,back:0}","const swing={tower:0,porch:0,back:0,carrow:0}")
    return s

# Inside, the painted words that name the house: the plaque at the head of the stairs, the house meeting notice, the numbers on the doors. ENV.house('Carrow House')
# paints them again for Carrow (its rooms are 1 to 10; Fitz's, at the far end of the corridor on the left, is 4) and ENV.house('North Hall') puts them back
CARROW_NO={201:1,202:2,203:3,204:8,205:5,206:6,207:7,208:4,209:9,210:10}
def hall(s):
    s.sub("function art(heroImg){","let HOUSE='North Hall';const CARROW_NO=%s;\nfunction art(heroImg){"%str(CARROW_NO).replace(' ',''))
    s.sub("x.fillText('NORTH HALL',512,210)","x.fillText(HOUSE.toUpperCase(),512,210)")
    s.sub("x.fillText('NORTH HALL',w/2,112)","x.fillText(HOUSE.toUpperCase(),w/2,112)")
    s.sub("x.fillText('Rooms 201 – 210',512,470)","x.fillText(HOUSE==='North Hall'?'Rooms 201 – 210':'Rooms 1 – 10',512,470)")
    s.sub("x.fillText(d.n,64,34)","x.fillText(HOUSE==='North Hall'?d.n:CARROW_NO[d.n]||d.n,64,34)")
    s.sub("decorTex=tex(art(im));","decorTex=tex(art(im));ENV.house=n=>{if(HOUSE===n)return;HOUSE=n;const was=CARROW;CARROW=n==='North Hall'?0:1;gl.deleteTexture(decorTex);decorTex=tex(art(im));if(was!==CARROW&&shTex.made)bakeShadows()};")
    # --- the house itself (house.js): its own pieces, built with the hall's; its colours in the hall's shader; its furniture in the props' vertex shader; its pictures
    s.sub("const MOv=new Float32Array(moons.flatMap(m=>m.o))",(HERE/'house.js').read_text()+"\nconst MOv=new Float32Array(moons.flatMap(m=>m.o))")
    s.sub("uniform vec3 eye;uniform vec3 chars[NC];","uniform vec3 eye;uniform vec3 chars[NC];uniform float carrow;")
    s.sub("\n float ao=(.5+.5*smoothstep(0.,.5,w.z))*","${CARROW_GLSL}\n float ao=(.5+.5*smoothstep(0.,.5,w.z))*")
    s.sub("props.build(program,LIGHTS);","props.build((v,f)=>program(carrowVS(v),f),LIGHTS);")
    s.sub("const zPr=program(","const zP2=program(carrowVS('layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec3 c;uniform mat4 vp;out vec3 w,n,uv;invariant gl_Position;void main(){w=a;n=b;uv=c;gl_Position=vp*vec4(a,1.);}'),'in vec3 w,n,uv;out vec4 frag;void main(){frag=vec4(0.);}');\nconst zPr=program(")
    s.sub("gl.drawArrays(gl.TRIANGLES,0,solidCount);props.depth();","gl.drawArrays(gl.TRIANGLES,0,solidCount);gl.useProgram(zP2.p);gl.uniformMatrix4fv(zP2.u.vp,false,vp);gl.uniform1f(zP2.u.carrow,CARROW);props.depth();")
    # the cords of the pictures Carrow has not got (house.js, CARROW_CUT), and the lamps' shadow pictures drawn again when the house changes
    s.sub("uniform mat4 vp;out vec3 w_,n;out vec2 uv;flat out int k;invariant gl_Position;void main(){w_=a;n=b;uv=c;k=int(d+.5);gl_Position=vp*vec4(a,1.);}",
          "uniform mat4 vp;out vec3 w_,n;out vec2 uv;flat out int k;invariant gl_Position;${CARROW_CUT}\nvoid main(){w_=a;n=b;uv=c;int kk=int(d+.5);k=kk>=100?kk-100:kk;gl_Position=kk>=100&&carrow>.5?vec4(0.,0.,-2.,1.):vp*vec4(a,1.);}")
    s.sub("const zPr=program('layout(location=0) in vec3 a;uniform mat4 vp;invariant gl_Position;void main(){gl_Position=vp*vec4(a,1.);}'",
          "const zPr=program(`layout(location=0) in vec3 a;layout(location=3) in float d;uniform mat4 vp;invariant gl_Position;${CARROW_CUT}\nvoid main(){gl_Position=int(d+.5)>=100&&carrow>.5?vec4(0.,0.,-2.,1.):vp*vec4(a,1.);}`")
    s.sub("gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.DEPTH_COMPONENT16,SRES,SRES,NL*6);","if(!shTex.made){gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.DEPTH_COMPONENT16,SRES,SRES,NL*6);shTex.made=1}")
    s.sub("gl.uniformMatrix4fv(zPr.u.vp,false,M);gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,castCount);props.depth()}));",
          "gl.uniformMatrix4fv(zPr.u.vp,false,M);gl.uniform1f(zPr.u.carrow,CARROW);gl.bindVertexArray(hallVao);gl.drawArrays(gl.TRIANGLES,0,castCount);gl.useProgram(zP2.p);gl.uniformMatrix4fv(zP2.u.vp,false,M);gl.uniform1f(zP2.u.carrow,CARROW);props.depth();gl.useProgram(zPr.p)}));")
    s.sub("if(preOn){gl.useProgram(zPr.p);gl.uniformMatrix4fv(zPr.u.vp,false,vp);","if(preOn){gl.useProgram(zPr.p);gl.uniformMatrix4fv(zPr.u.vp,false,vp);gl.uniform1f(zPr.u.carrow,CARROW);")
    s.sub("gl.uniform1f(hallPr.u.tm,clock);","gl.uniform1f(hallPr.u.tm,clock);gl.uniform1f(hallPr.u.carrow,CARROW);")
    s.sub("common(props.pr);props.draw();","common(props.pr);gl.uniform1f(props.pr.u.carrow,CARROW);props.draw();")
    s.sub("\n return c}\nconst tex=(im,rep)","\n if(HOUSE!=='North Hall')carrowArt(x);\n return c}\nconst tex=(im,rep)")
    return s
