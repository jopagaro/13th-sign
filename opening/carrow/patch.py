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
    s.sub("decorTex=tex(art(im));","decorTex=tex(art(im));ENV.house=n=>{if(HOUSE===n)return;HOUSE=n;const was=CARROW;CARROW=n==='North Hall'?0:1;carrowLight();gl.deleteTexture(decorTex);decorTex=tex(art(im));if(was!==CARROW&&shTex.made)bakeShadows()};")
    # --- the house itself (house.js): its own pieces, built with the hall's; its colours in the hall's shader; its furniture in the props' vertex shader; its pictures
    s.sub("const MOv=new Float32Array(moons.flatMap(m=>m.o))",(HERE/'house.js').read_text()+"\nconst MOv=new Float32Array(moons.flatMap(m=>m.o))")
    s.sub("uniform vec3 eye;uniform vec3 chars[NC];","uniform vec3 eye;uniform vec3 chars[NC];uniform float carrow;")
    # its windows: the hall's traced view (../../dorm/dorm.js outside()) turned a quarter round. Carrow's upper floor is the whole upper floor of the quad's south range,
    # over the gatehouse arch and the Masters' wing: its corridor runs east to west along campus y -24, from the stair landing at the east end (x 20) to x -20.
    # Hall (x, y) is campus (20 - y, -24 + x): the hall's +x side (the common room, over the gatehouse arch at x -1..-9) looks north over the quad to the cloister
    # and the chapel, its -x side (the window seats, the landing) looks south over the student car park. outside() works in North Hall's frame, where campus
    # (X, Y) is (-30.5 - x, 18 - y): so ro becomes (-50.5 + y, 42 - x) and a direction (dx, dy) becomes (dy, -dx)
    s.sub("vec3 outside(vec3 ro,vec3 rd){rd+=vec3(1e-5);","vec3 outside(vec3 ro,vec3 rd){if(carrow>.5){ro=vec3(-50.5+ro.y,42.-ro.x,ro.z);rd=vec3(rd.y,-rd.x,rd.z);}rd+=vec3(1e-5);")
    # and the redwoods round the school on the two sides North Hall's windows never look at: two ranks south beyond the Lodge Gate (campus y -78, -100)
    # and two north behind the chapel (y 64, 86), drawn as North Hall draws its eastern ones (rwRank)
    # the chapel as Carrow's quad windows see it, to the north-east across the quad (docs/CAMPUS.md: x 8.8..22, y 20..42): a stone gable end standing just proud of the
    # north range, a slate roof, lancets down its west side and the rose window over the cloister, lit from inside. North Hall's windows never face it (it is not drawn there)
    s.sub("{vec3 tw=tower(ro,rd,tH);if(tw.x>=0.)col=tw;}",
          "if(carrow>.5){vec3 A=vec3(-52.5,-24.,GR),B=vec3(-39.3,-1.5,GR+21.),t0=(A-ro)/rd,t1=(B-ro)/rd,tn=min(t0,t1),tf=max(t0,t1);float a=max(max(tn.x,tn.y),tn.z),b=min(min(tf.x,tf.y),tf.z);\n"
          "  if(a>0.&&a<b&&a<tH){float dt=(b-a)/47.,t=a,hit=-1.;for(int j=0;j<48;j++){vec3 q=ro+rd*t;float zz=q.z-GR;if(zz<13.||abs(q.x+45.9)<6.6*(1.-(zz-13.)/8.)){hit=t;break;}t+=dt;}\n"
          "   if(hit>0.&&hit<tH){float lo=max(a,hit-dt),hi=hit;for(int j=0;j<6;j++){float m=.5*(lo+hi);vec3 q=ro+rd*m;float zz=q.z-GR;if(zz<13.||abs(q.x+45.9)<6.6*(1.-(zz-13.)/8.))hi=m;else lo=m;}\n"
          "    vec3 q=ro+rd*hi,nn;float zz=q.z-GR,ax=q.x+45.9;bool roof=false;if(abs(q.y+1.5)<.06)nn=vec3(0.,1.,0.);else if(zz>13.03&&abs(q.y+24.)>.06){nn=normalize(vec3(sign(ax)*8.,0.,6.6));roof=true;}else if(abs(q.y+24.)<.06)nn=vec3(0.,-1.,0.);else nn=vec3(sign(ax),0.,0.);\n"
          "    float lit=.3+.7*max(dot(nn,MOON),0.),u=nn.y!=0.?q.x:q.y;vec3 c=vec3(.13,.118,.105)*(.75+.5*fbm(vec2(u,zz)*1.7))*lit+vec3(.008,.012,.022);c=mix(c,vec3(.17,.16,.15)*lit,smoothstep(.1,.03,abs(zz-12.6))+smoothstep(.1,.03,abs(zz-.9)));\n"
          "    if(roof)c=vec3(.028,.032,.042)*(.8+.4*fbm(vec2(q.y*3.,zz*9.)))*lit+vec3(.03,.04,.06)*pow(max(dot(nn,MOON),0.),8.);\n"
          "    else if(nn.y>.5){vec2 d=vec2(ax,zz-11.4);float r=length(d),an=atan(d.x,d.y);if(r<2.75){float ring=r<.55?0.:r<1.5?1.:2.,pt=fract(an*(ring<1.5?8.:16.)/6.2832+.5*ring);\n"
          "      vec3 sg=ring<.5?vec3(1.,.78,.3):mix(vec3(.75,.12,.08),vec3(.16,.22,.85),step(.5,fract(pt*2.+ring*.5)));sg*=(.55+.45*fbm(d*3.))*1.1*(1.-day*.7);\n"
          "      float tr=max(max(smoothstep(.06,.02,abs(r-.55)),smoothstep(.06,.02,abs(r-1.5))),max(smoothstep(.36,.42,abs(pt-.5)),smoothstep(2.48,2.56,r)));c=mix(sg,vec3(.16,.15,.14)*lit,tr);}\n"
          "     else if(abs(ax)<.85&&zz<3.6+.9*sqrt(max(0.,1.-ax*ax/.72)))c=vec3(.05,.03,.02)*lit;}\n"
          "    else if(abs(nn.x)>.5){float f=fract(q.y/3.4),cx=abs(f-.5)*3.4;if(zz>3.2&&zz<8.6+.7*sqrt(max(0.,1.-cx*cx/.36))&&cx<.6&&q.y>-22.5)c=mix(vec3(1.,.66,.3)*(.32+.2*fbm(q.yz*2.))*(1.-day*.7),vec3(.02),step(.5-.025,abs(fract((zz-3.2)/1.4)-.5)));}\n"
          "    col=mix(c,FOGC,1.-exp(-hi*.011));tH=hi;}}}\n"
          "{vec3 tw=tower(ro,rd,tH);if(tw.x>=0.)col=tw;}")
    # North Hall itself, which Carrow's windows see and its own never do: the west range, campus x -38..-22, y -28..22, 13 m to the parapet, in North Hall's
    # own night facade (facade(), as Main's). The far window at the corridor's west end looks straight at its brick and lit windows, two metres off
    s.sub("{vec3 tw=tower(ro,rd,tH);if(tw.x>=0.)col=tw;}",
          "if(carrow>.5){vec3 t0=(vec3(-8.5,-4.,GR)-ro)/rd,t1=(vec3(7.5,46.,8.9)-ro)/rd,tn=min(t0,t1),tf=max(t0,t1);float a=max(max(tn.x,tn.y),tn.z),b=min(min(tf.x,tf.y),tf.z);\n"
          "  if(a>0.&&a<b&&a<tH){tH=a;vec3 nn=vec3(0.);if(tn.x>=tn.y&&tn.x>=tn.z)nn.x=-sign(rd.x);else if(tn.y>=tn.z)nn.y=-sign(rd.y);else nn.z=1.;col=mix(facade(ro+rd*a,nn,0),FOGC,1.-exp(-a*.011));}}\n"
          "{vec3 tw=tower(ro,rd,tH);if(tw.x>=0.)col=tw;}")
    # the quad tree that stood between the common room's windows and the rose window: in Carrow's view it stands 4.5 m further east
    s.sub("for(int i=0;i<20;i++){vec4 T=TR[i];","for(int i=0;i<20;i++){vec4 T=TR[i];if(carrow>.5&&i==2)T.x-=4.5;")
    s.sub("if(rd.x<-1e-3)for(int i=0;i<2;i++){float t=((i==0?-125.5:-95.5)-ro.x)/rd.x;",
          "if(carrow>.5&&abs(rd.y)>1e-3)for(int i=0;i<2;i++){float t=((rd.y>0.?(i==0?118.:96.):(i==0?-68.:-46.))-ro.y)/rd.y;if(t>0.&&t<tH){float tr;vec2 q=vec2(-ro.x-rd.x*t,ro.z+rd.z*t-GR);float m=rwRank(q,i==0?5.5:7.5,46.,20.,float(i)*5.+11.,tr);\n"
          "   if(m>.01){vec3 tc=mix(vec3(.010,.024,.019)*(.6+.8*vn(q*vec2(.7,1.2))),vec3(.04,.025,.019),tr);col=mix(col,mix(tc,FOGC,1.-exp(-t*.011)),m);if(m>.5)tH=t;}}}\n"
          " if(rd.x<-1e-3)for(int i=0;i<2;i++){float t=((i==0?-125.5:-95.5)-ro.x)/rd.x;")
    s.sub("\n float ao=(.5+.5*smoothstep(0.,.5,w.z))*","${CARROW_GLSL}\n float ao=(.5+.5*smoothstep(0.,.5,w.z))*")
    s.sub("props.build(program,LIGHTS);","props.build((v,f)=>program(carrowVS(v),carrowFS(f)),LIGHTS);")
    # Carrow's lower fill light (house.js CAMB), so the lamps make pools; and Carrow's own lamps counted with the upstairs ones (lampK takes index 0 for them)
    s.sub("vec3 col=base*(vec3(.17,.15,.15)+vec3(.20,.20,.19)*day+d)","vec3 col=base*(vec3(.17,.15,.15)*(carrow>.5?${CAMB.toFixed(2)}:1.)+vec3(.20,.20,.19)*day+d)")
    s.sub("const k=ENV.lampK(i,c.eye)*(1+","const k=ENV.lampK(l.up?0:i,c.eye)*(1+")   # visual-places: day 0..1 (evening.js)
    # room for them: eight more lamps (a picture light over each of the seven portraits and the reading lamp), dark in North Hall (../backstair/patch.py made it 33)
    s.sub("NL=33,","NL=41,")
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
