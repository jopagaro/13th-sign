# Writes ../pku.js: the Long Way Home's copy of Keep Up's whole world (../../going-home/kroad.js, Keep Up's own code closed inside KROAD), with a
# few hooks this page needs, and the shapes of the two roads it borrows from other pages (Capricorn's far side, Aries' streets) read from their files.
# Nothing is written by hand here: kroad.js is made by ../../going-home/kroad-src/gen.py from ../../keep-up, and that script runs this one at its end,
# so after any change to Keep Up, routes/shared, Capricorn's DOWN or Aries' bends: python3 -B routes/going-home/kroad-src/gen.py, then pack Pisces.
# The hooks (KROAD.HOST, all off unless the page sets them, so the world is Keep Up's exactly):
#   HOST.keep(x, y)   a point of Keep Up's world the page wants kept (false: left out, where the page has its own docks, harbour and shore)
#   HOST.drop(b, t)   a triangle of Keep Up's to leave out (the town's one huge sheet, walls across the page's own carriageways)
#   HOST.more(api)    called at the end of build(), inside Keep Up's kit: the page lays the town's sheet again in tiles where it keeps it
#   HOST.head         build Ascension Head's old state road (the cutting, the 1911 portal and bore, Leo's island) into the world, as buildHead() does
#   HOST.air(s)       the page's air for Keep Up's shader [_, far, r, g, b];  HOST.sky(air, m) the page's sky (m: a mirror's plane normal)
#   HOST.light(u)     sets the dawn on Keep Up's shader (hday, hsun, hamb, hnite);  HOST.lamp() [eye-side head lamp point, its way] in Keep Up's world
#   HOST.plane()      the wet road's mirror plane, when the car is off Keep Up's road;  HOST.carS  the car's Keep Up metre for the lamps on Keep Up's road
#   HOST.shut         the Lodge Gate's leaves swung shut (Pembroke shut it at ten)
#   setOpen(true)     every piece is drawn by its distance and the view (Keep Up's own ranges of metres mean nothing off its road), as acity.js does
#   frame(s, ..., dir)  as kroad.js, with the way along Keep Up's road: -1 backwards (as the road home), +1 forwards (south over the bridge, downtown)
from pathlib import Path
import re
H=Path(__file__).resolve().parent;R=H.parent.parent
src=(R/'going-home'/'kroad.js').read_text()
def sub(a,b,n=1):
  global src
  assert src.count(a)==n,(src.count(a),a);src=src.replace(a,b)
sub("let KDIR=1;","let KDIR=1,KOPEN=false;const HOST={};")
sub("if(curS<c.from||curS>c.to||m1&&c.flat)continue;","if(!KOPEN&&(curS<c.from||curS>c.to)||m1&&c.flat)continue;")
sub("if(s<e.z||s>e.w||q.w<.4","if(s>-1e8&&(s<e.z||s>e.w)||q.w<.4")
sub(" const v=kuse(haloPr);gl.uniform4fv(v.mir,plane);gl.uniform1f(v.focus,focus);gl.uniform1f(v.s,curS)"," const v=kuse(haloPr);gl.uniform4fv(v.mir,plane);gl.uniform1f(v.focus,focus);gl.uniform1f(v.s,KOPEN?-1e9:curS);if(HOST.halo)HOST.halo(v)")
sub("const air=airAt(s),S=","const air=HOST.air?HOST.air(s):airAt(s),S=")
sub("into(mRoad,1,[...n,dot(n,p)]);","into(mRoad,1,HOST.plane?HOST.plane():[...n,dot(n,p)]);")
sub("if(s>A.t2b-60&&s<A.ramp+260&&","if((KOPEN||s>A.t2b-60&&s<A.ramp+260)&&")
sub("function nightSky(air,m){","function nightSky(air,m){if(HOST.sky)return HOST.sky(air,m);")
sub(" if(pass)for(const i of [7,8])"," if(HOST.light)HOST.light(u);if(pass)for(const i of [7,8])")
sub("gl.uniform3fv(u.hp,H);gl.uniform3fv(u.hd,unit([sin(h),cos(h),sl]));","gl.uniform3fv(u.hp,H);gl.uniform3fv(u.hd,unit([sin(h),cos(h),sl]));if(HOST.lamp){const L=HOST.lamp();gl.uniform3fv(u.hp,L[0]);gl.uniform3fv(u.hd,L[1])}")
sub("gl.uniform4f(u.car,x,s,yaw,","gl.uniform4f(u.car,x,HOST.carS??s,yaw,")
sub("const keepPt=(x,y)=>!KO||past(x,y)<KX.cut;","const keepPt=(x,y)=>(!KO||past(x,y)<KX.cut)&&(!HOST.keep||HOST.keep(x,y));")
sub("for(let t=0;t<n;t+=27)if(keepPt(","for(let t=0;t<n;t+=27)if(!(HOST.drop&&HOST.drop(b,t))&&keepPt(")
sub("buildTunnels();buildBridge();buildCity();",
    "HEADON=!!HOST.head;buildTunnels();buildBridge();buildCity();if(HOST.head){headSigns();if(HEAD.island)headIsland();if(HEAD.arm)headArmBuild()}HEADON=false;"
    "if(HOST.more)HOST.more({K,cityZ,seaZ,shoreY,BRI_X,keepPt,at,heading,height,paved});")
sub("function frame(s,x,yaw,b,bx,by,t,brake){","function frame(s,x,yaw,b,bx,by,t,brake,dir=-1){")
sub("topV=turnK(u0);KDIR=-1;","topV=turnK(u0);KDIR=dir;")
# a fog bank (HOST.light sets hfog, 0 none to 1 thick): Keep Up's fog only tints its far side; in a bank it closes in on everything
sub("uniform vec4 hday;uniform vec3 hsun,hamb;uniform float hnite;","uniform vec4 hday;uniform vec3 hsun,hamb;uniform float hnite,hfog;")
sub("if(k==1)fog=near;if(k==20||k==21||k==23||k==24)fog=0.;","if(k==1)fog=near;if(k==20||k==21||k==23||k==24)fog=0.;")
# the Lodge Gate's iron leaves, which schoolGrounds() hangs open into the car park, swung shut about their hinges (HOST.shut)
gate='''// ===== the Long Way Home (pku-src/gen.py): the Lodge Gate's leaves shut, as Pembroke shut them at ten; every post of a leaf turned about its hinge =====
{const SG0=schoolGrounds;schoolGrounds=function(o){if(!HOST.shut)return SG0(o);const P0=K.post,T=.17,shut=A=>{const X=-1-A[0],Y=-65-A[1],s=Math.sign(X)||1,rx=X-s*2.9,ry=Y+57.2;
  if(ry<-.01||ry>2.95||abs(X)<2.88||abs(X)>3.42||abs(rx-s*tan(T)*ry)>.012)return A;const L=hypot(rx,ry),nx=s*(2.9-L);return [-1-nx,-65+57.2,A[2]]};
 K.post=(A,B,...a)=>P0(shut(A),shut(B),...a);try{return SG0(o)}finally{K.post=P0}}}
'''
mark="// ========== the road home's glue (kroad-src/glue.js) =========="
sub(mark,gate+mark)
sub("if(!KOPEN&&(curS<c.from||curS>c.to)||m1&&c.flat)continue;","if(!KOPEN&&(curS<c.from||curS>c.to)||KOPEN&&HOST.openR&&(c.to<HOST.openR[0]||c.from>HOST.openR[1])||m1&&c.flat)continue;")   # pisces: open, only the pieces seen from the host's stretch (Keep Up's skyline backdrop for its climb stands on the bridge)
sub("if((k==2||k==3||k==22)&&d>far-12.)","fog=max(fog,hfog*(1.-exp(-d/150.)));if((k==2||k==3||k==22)&&d>far-12.)")   # pisces: the fog bank on the strait, over every kind
sub("return {HEAD,buildHead,","return {HOST,get chunks(){return chunks},setOpen:v=>{KOPEN=!!v},get open(){return KOPEN},WAYS,HL,cityZ,shoreY,HEAD,buildHead,")
src=src.replace("// ---------- KROAD: Keep Up's road home, Keep Up's own (generated by kroad-src/gen.py: do not edit; change ../keep-up and run it again) ----------",
 "// ---------- KROAD for the Long Way Home: Keep Up's whole world, Keep Up's own (generated by routes/pisces/pku-src/gen.py from ../going-home/kroad.js: do not edit) ----------",1)
# the borrowed roads, read from their own files
cap=(R/'capricorn'/'route.js').read_text();m=re.search(r"const DOWN=(\[\[.*?\]\]);",cap,re.S);assert m,'capricorn DOWN moved'
down=re.sub(r'\s+','',m.group(1))
ar=(R/'aries'/'world.js').read_text();m2=re.search(r"const bends=(\[\[.*?\]\]);",ar);assert m2,'aries bends moved'
m3=re.search(r"const KU=\{s:(\d+),p:ACITY\.kAt\(\1\),h:ACITY\.kHeading\(\1\)\};",ar);assert m3,'aries KU moved'
# the old state road as the world has it: the approved map's own line (../../map3d/data/city-lines.json, route 21 "Capricorn, the far side", from the
# observatory on Blackwell's Mountain to Ascension Head, map3d/build.py OLDSTATE), the last of Conrad's road before the top behind it (route 20), and
# the heights of the far world's land along both (../shared/farworld-data.js, the land map3d carved the road into): campus metres, sea level 0
import json,base64,struct
CL=json.loads((R.parent/'map3d'/'data'/'city-lines.json').read_text())['routes']
assert CL[20]['name']=='Capricorn, the far side' and CL[19]['name']=='Capricorn','city-lines routes moved'
fwd=(R/'shared'/'farworld-data.js').read_text();fw=json.loads(fwd[fwd.index('{'):fwd.rindex('}')+1]) if False else None
mf=re.search(r'"fine":\{"x0":([-\d.]+),"y0":([-\d.]+),"r":([\d.]+),"nx":(\d+),"ny":(\d+),"h":"([^"]+)"',fwd);assert mf,'farworld fine grid moved'
fx0,fy0,fr,fnx,fny=float(mf.group(1)),float(mf.group(2)),float(mf.group(3)),int(mf.group(4)),int(mf.group(5))
hb=base64.b64decode(mf.group(6));fh=struct.unpack('<%dH'%(len(hb)//2),hb);assert len(fh)==fnx*fny
def fhat(x,y):
 u=max(0,min(fnx-1.001,(x-fx0)/fr));v=max(0,min(fny-1.001,(y-fy0)/fr));i=int(u);j=int(v);a=u-i;b=v-j;h=lambda ii,jj:fh[jj*fnx+ii]*.05-200
 return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b
con=CL[19]['parts'][0]['P'];old=CL[20]['parts'][0]['P']
assert abs(con[-1][0]-old[0][0])<1e-6 and abs(con[-1][1]-old[0][1])<1e-6,'Conrad road and the old state road no longer meet'
tail=[];L=0
for i in range(len(con)-1,0,-1):
 L+=((con[i][0]-con[i-1][0])**2+(con[i][1]-con[i-1][1])**2)**.5*1000
 if L>300:break
 tail.insert(0,con[i-1])
pts=[[round(X*1000,1),round(Y*1000,1),round(fhat(X*1000,Y*1000),1)] for X,Y in tail+old]
oldstate=json.dumps({'top':len(tail),'P':pts},separators=(',',':'))
data=f'''
// ---------- the roads this page borrows, as their own pages lay them (read by pku-src/gen.py) ----------
// capDown: Capricorn's far side, the old state road from the top of Conrad's mountain to Ascension Head (../capricorn/route.js DOWN): ['s', metres]
// straight or ['c', metres of arc, heading after it]. ariesKU, ariesBends: Aries' streets from Altair's kerb (../aries/world.js KU, bends): its metre 0
// is Keep Up's metre ariesKU, on Keep Up's heading there; [start, end, heading gained].
// oldState: the old state road as the world map has it, campus metres [X, Y, height over the sea] about 20 m apart, P[top] the observatory's top;
// before it the last of Conrad's road (read by gen.py from map3d/data/city-lines.json and the far world's land).
const LWH_ROADS={{capDown:{down},ariesKU:{m3.group(1)},ariesBends:{m2.group(1)},oldState:{oldstate}}};
'''
(H.parent/'pku.js').write_text(src+data);print('pku.js',len(src+data))
