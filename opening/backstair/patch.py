"""The back stair of North Hall: what it changes in the hall and in the quad. opening/build.py calls hall(scene) and yard(scene) after opening/adapt*.py have made the scenes."""
from pathlib import Path
HERE=Path(__file__).resolve().parent
read=lambda n:(HERE/n).read_text()
# painted boards, worn at the foot and pale where hands push: q runs across a board and up it, z is the height above the floor
GREEN="float f=fbm(vec2(q.x*3.+floor(q.z*9.),z*2.6)),g=fbm(vec2(q.x*26.+q.z*7.,z*3.));base=mix(vec3(%s),vec3(%s),clamp(f*1.3-.1,0.,1.))*(.86+.24*g);base=mix(base,vec3(.26,.19,.125)*(.7+.6*g),smoothstep(.60,.72,g+.34*smoothstep(.42,.0,z))*.75);base*=1.-.35*smoothstep(.30,.0,z)*f;"
def hall(s):
    # --- the shaft, and a hole for its door in the corridor's left wall near the far window; one picture makes room
    s.sub("HOLES.push([32.04,32.96,2.1,'x'+HW]);\nconst gap=(s,a,b)=>doors.filter(","HOLES.push([32.04,32.96,2.1,'x'+HW],[37.74,38.66,2.1,'x'+(-HW)]);\nconst gap=(s,a,b)=>[...(s<0&&b>39?[[37.64,38.76]]:[]),...doors.filter(")
    s.sub(".map(d=>[d.y-.56,d.y+.56]);",".map(d=>[d.y-.56,d.y+.56])];")
    s.sub("hang('B-10','L',38.5,1.84,1);","")
    s.sub("const MOv=new Float32Array(moons.flatMap(m=>m.o))",read('stair.js')+"if(lamps.length>NL)throw Error('North Hall has too many lamps: '+lamps.length);\nconst MOv=new Float32Array(moons.flatMap(m=>m.o))")
    s.sub("NL=30,","NL=33,")
    # --- its floor, its ceiling and where the camera may be. backWay(1) joins it to the corridor, backWay(0) cuts it off again (at night it does not exist for anybody)
    s.sub("const STAIRUP=AREAS[4];","""const STAIRUP=AREAS[4],BACKA=[BXS+.3,BY0+.3,-HW-.45,BY1-.3],BACKD=[-HW-.75,BY-.22,-HW+.6,BY+.22],BACKCAM=[-HW-.6,BY-.3,-HW+.6,BY+.3];
function backWay(on){for(const [L,q] of [[AREAS,BACKD],[CAM,BACKCAM]]){const i=L.indexOf(q);if(on&&i<0)L.push(q);if(!on&&i>=0)L.splice(i,1)}}
function backUse(on){const i=AREAS.indexOf(BACKA);if(on&&i<0){AREAS.push(BACKA);BOXES.push(...BACKBOX)}if(!on){if(i>=0)AREAS.splice(i,1);for(const b of BACKBOX){const j=BOXES.indexOf(b);if(j>=0)BOXES.splice(j,1)}backWay(0)}}
const BACKBOX=[[BXS-.1,BY+.13,BXS+1.12,BY1],[BXT-.05,BY0,-HW-.2,BY-.2],[-9.2,BY0,-8.6,BY0+.5]];      // both doors as they stand open, and the bucket
""")
    s.sub("const floorZ=(x,y)=>","const inB=(x,y)=>y>37&&y<40&&x<-HW-.2,inBD=(x,y)=>y>37&&y<39.2&&x<-HW+.03&&x>=-HW-.2,floorZ=(x,y)=>inB(x,y)?x>=BXT?0:-min(18,floor((BXT-x)/STEP)+1)*RISE:")
    s.sub("const slopeZ=(x,y)=>","const slopeZ=(x,y)=>inB(x,y)?max(FL,min(0,(x-BXT)*RISE/STEP)):")
    s.sub("lidZ=(x,y)=>","lidZ=(x,y)=>inB(x,y)?min(2.95,max(FL+3.05,2.95+(x-BXT)*.632)):inBD(x,y)?2.34:")
    s.sub("(y<.4||x<TOP&&y<WELL?.62:0)","(y<.4||x<TOP&&y<WELL||inB(x,y)&&x<BXT+.2?.62:0)")
    s.sub("const CAM=[[SX2+.34","const CAM=[[BXS+.3,BY0+.28,-HW-.3,BY1-.28],[SX2+.34")
    s.sub("tick,cast,world,","tick,LEAFG,LEAFC,BXS,BXT,BY,BACK0,backWay,backUse,cast,world,")
    # --- materials: 50 painted green boards, 51 painted brick with a dado, 52 bare scrubbed boards. Heights are measured from the slope of the steps
    s.sub("if(w.y<-.0005)w.z+=3.06;","if(w.y<-.0005)w.z+=3.06;bool stair=w.x<-1.99&&w.y>37.&&w.z<2.98;if(stair)w.z-=clamp((w.x+2.95)*.6538,-3.06,0.);")
    s.sub("else if(k==29){base=vec3(.025,.02,.02);}","""else if(k==29){base=vec3(.025,.02,.02);}
 else if(k==50){vec3 q=vec3(uv.x,uv.y,0.);float z=w_.z+3.06;%sgloss=.16;sh=26.;}
 else if(k==51){vec2 p=vec2(al,w_.z),q=vec2(p.x/.2286+mod(floor(p.y/.0775),2.)*.5,p.y/.0775),id=floor(q),f=fract(q);float j=min(min(f.x,1.-f.x)*.2286,min(f.y,1.-f.y)*.0775),m=smoothstep(.001,.0075,j),t=h(id),n=fbm(p*1.7);
  float line=1.24,dado=smoothstep(line+.006,line-.006,w.z);vec3 hi=vec3(.60,.565,.47)*(.92+.10*t),lo=vec3(.155,.235,.175)*(.86+.24*t);base=mix(hi,lo,dado);base=mix(base,vec3(.10,.13,.10),smoothstep(.022,.014,abs(w.z-line-.012)));
  base*=(.72+.28*m)*(.80+.36*n)*(1.+.10*smoothstep(.72,.95,f.y)*m-.10*smoothstep(.22,.03,f.y)*m);
  float chip=smoothstep(.73,.77,fbm(p*vec2(19.,23.)+t*3.)+.15*smoothstep(.5,.0,w.z));base=mix(base,vec3(.34,.165,.115)*(.7+.5*t),chip*.55);
  base=mix(base,base*vec3(.62,.58,.52),smoothstep(.62,.80,fbm(p*vec2(1.1,.7)+4.))*.45);gloss=mix(.05,.20,dado);sh=22.;}
 else if(k==52){vec2 p=abs(N.z)>.5?w_.xy:vec2(w_.z*1.3+w_.x,w_.y);float id=floor(p.x/.13),e=min(fract(p.x/.13),1.-fract(p.x/.13))*.13,g=fbm(vec2(p.y*1.6+id*7.1,p.x*30.));base=vec3(.42,.325,.225)*(.66+.5*g)*(.86+.24*h(vec2(id,5.)));
  if(abs(N.z)>.5){base*=.5+.5*smoothstep(0.,.004,e);float wear=smoothstep(.62,.10,abs(w_.y-38.2));base=mix(base*vec3(.80,.76,.72),base*vec3(1.22,1.18,1.12),wear);}gloss=.10;sh=20.;}"""%(GREEN%('.135,.225,.140','.215,.310,.205')))
    return s
def yard(s):
    # --- a real opening in the wall where the last ground-floor window of North Hall was, and the green door in it; the ivy is cut back
    s.sub("wp(a0,q.c-q.W/2);","if(o.hole){const [p,r,t]=o.hole;wp(a0,p);wp(r,q.c-q.W/2);panel(ax,pos,dir,0,p,r,t,H,o.mat||BR,[0,H,r-p,t])}else wp(a0,q.c-q.W/2);")
    s.sub("gaps:ENV.home?[[-14.15,-12.45],[-2.25,2.25]]:[[-2.25,2.25]]","hole:[-18.06,-17.14,2.1],gaps:ENV.home?[[-18.24,-16.96],[-14.15,-12.45],[-2.25,2.25]]:[[-18.24,-16.96],[-2.25,2.25]]")
    s.sub("{if(ENV.home&&ax==='x'&&pos===-QX&&c===-13.3&&j===0)return;","{if(ax==='x'&&pos===-QX&&c===-17.6&&j===0)return;if(ENV.home&&ax==='x'&&pos===-QX&&c===-13.3&&j===0)return;")
    s.sub("ivy(...W,-19.2,-15.8,.1,8.4);","ivy(...W,-19.2,-15.8,2.9,8.4);ivy(...W,-16.55,-15.8,.1,4.2);\n"+read('yard.js'))
    s.sub("const swing={tower:0,porch:0}","const swing={tower:0,porch:0,back:0}")
    s.sub("if(l.name==='porch'){","if(l.name==='porch'||l.name==='back'){")
    s.sub("else if(k==62){base=vec3(.030,.030,.032);gloss=.1;}","else if(k==62){base=vec3(.030,.030,.032);gloss=.1;}\n else if(k==64){vec3 q=vec3(uv.x,uv.y,0.);float z=w.z;%sgloss=.10;sh=20.;}"%(GREEN%('.185,.300,.190','.290,.410,.275')))
    # --- open, it is a hole in the quad's picture through which the stair is seen (as wing/yard-portal.js does for the other doors), with the leaf drawn once more in front of it
    s.sub("  if(!doorway)return;\n","  if(!doorway)return;\n  if(doorway.name==='back'){backPortal(vp,doorway);return}\n")
    s.sub("function yardPortal(vp,doorway){","""function backPortal(vp,doorway){
  const x=-22.225,y=-17.6,h=.5,z=-.03,t=2.16;
  gl.useProgram(yardPortalPr.p);gl.uniformMatrix4fv(yardPortalPr.u.vp,false,vp);
  gl.bindVertexArray(yardPortalVao);gl.bindBuffer(gl.ARRAY_BUFFER,yardPortalBuffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([x,y-h,z,x,y+h,z,x,y+h,t,x,y-h,z,x,y+h,t,x,y-h,t]),gl.DYNAMIC_DRAW);
  // everything the quad has behind the door's plane goes (the sky, the leaf as it swings in)
  gl.colorMask(false,false,false,true);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,6);gl.colorMask(true,true,true,true);
  // while he is still outside nothing of his can stand between the camera and the leaf, so it is the quad's own daylit one
  if(player.x>-21.9){gl.depthFunc(gl.LEQUAL);gl.useProgram(worldPr.p);bindTex(0,decorTex);bindTex(1,leafTex);bindTex(2,RT.refl.t);bindTex(4,sMap.t);bindTex(5,dMap.t);bindTex(6,lmap);bindTex(7,noiseTex);bindTex(8,gridTex);
    for(const l of LEAVES)if(l.name==='back'){gl.bindVertexArray(l.m.v);gl.drawArrays(gl.TRIANGLES,0,l.m.n)}gl.depthFunc(gl.LESS)}
  gl.depthMask(true);
}
function yardPortal(vp,doorway){""")
    return s
