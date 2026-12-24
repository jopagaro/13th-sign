// ---------- school-rooms: soft things for the wing's rooms (opening/furnish/patch.py puts this in the wing's plan, after the rooms) ----------
// The Athletic Building's kit was flat cards and boxes. patch.py points its hanging kit (hang, hg, the towels over the shower wall, the shirts on the
// locker doors) at furnCloth and its kit bags (box ..., 34, C(n)) at furnBag. Function declarations: they are hoisted, so the rooms above can call them.
function furnNorm(a,b){const d=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],l=Math.hypot(...d)||1;return [d[0]/l,d[1]/l,d[2]/l]}
// a cloth hung from its top edge a..b (3D points), dropping h, its folds standing out towards o (unit, flat): gathered at the top where it hangs on a peg,
// falling in soft vertical folds that grow towards the hem, the hem a little uneven.
function furnCloth(a,b,h,o,m,uv,{gather=.78,folds=2.5,amp=.03,seed=0}={}){const NU=10,NV=6,s=seed*1.7;
 const P=(i,j)=>{const u=i/NU,v=j/NV,g=mix_(gather,1,Math.pow(v,.55)),t=.5+(u-.5)*g,fo=amp*Math.sin(u*Math.PI*2*folds+s)*(.25+.75*v)+.028*Math.sin(u*Math.PI)*v+.008;
  const hem=v===1?.025*Math.sin(u*9.+s)+.012*Math.sin(u*23.+s*2.):0;
  return [a[0]+(b[0]-a[0])*t+o[0]*fo,a[1]+(b[1]-a[1])*t+o[1]*fo,a[2]+(b[2]-a[2])*t-h*v+hem]};
 // which way round the quads must go to face o
 const n=[(b[1]-a[1])*-1,-(b[0]-a[0])*-1,0],flip=(n[0]*o[0]+n[1]*o[1])<0;
 for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const A=P(i,j),B=P(i+1,j),Cc=P(i+1,j+1),D=P(i,j+1);
  if(flip)quad(B,A,D,Cc,m,uv);else quad(A,B,Cc,D,m,uv)}}
function mix_(a,b,t){return a+(b-a)*t}
// a kit bag in the box x0..x1, y0..y1, z0..z1: a soft duffel slumped on what it stands on, its long way along the longer side, two black handles and a zip
function furnBag(x0,y0,z0,x1,y1,z1,uv){const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=Math.abs(x1-x0)/2,ry=Math.abs(y1-y0)/2,rz=Math.abs(z1-z0)/2,lx=rx>=ry;
 ball([cx,cy,Math.min(z0,z1)+rz*.92],[rx*1.02,ry*1.02,rz],34,uv,0,7,14);
 // the ends, a little fuller
 for(const s of [-1,1])ball(lx?[cx+s*rx*.72,cy,Math.min(z0,z1)+rz*.95]:[cx,cy+s*ry*.72,Math.min(z0,z1)+rz*.95],[(lx?rx*.3:rx*.95),(lx?ry*.95:ry*.3),rz*.98],34,uv,0,5,10);
 const top=Math.min(z0,z1)+rz*1.85;
 // the zip down the top, and the two handles in an arc over it
 rod(lx?[cx-rx*.75,cy,top]:[cx,cy-ry*.75,top],lx?[cx+rx*.75,cy,top]:[cx,cy+ry*.75,top],.006,5,null,4);
 for(const s of [-1,1]){const k=lx?[0,s*ry*.55]:[s*rx*.55,0],e=lx?[rx*.32,0]:[0,ry*.32];
  rod([cx+k[0]-e[0],cy+k[1]-e[1],top-.03],[cx+k[0],cy+k[1],top+.07],.011,29,null,5);rod([cx+k[0],cy+k[1],top+.07],[cx+k[0]+e[0],cy+k[1]+e[1],top-.03],.011,29,null,5)}}
// ---------- the tower stair: pictures that climb with the flights (the museum pack's own framed pieces, put at run time by furnWingProps from wing.js) ----------
// The flights (plan.js): up the south wall from the foot (x 22.4, z .3) east to the corner landing (z 3.25), up the east wall north to the landing at z 6.2,
// back west along the north wall to the top at z 8.1. Each picture hangs 1.75 m over the tread under it. Unused elsewhere in this scene: Watkins's redwoods
// and Weed's Yosemite (the school is in the redwoods), Heade's Point Judith, Rowlandson's fencing school, Harnett's memento mori.
const FURN_STAIR=(()=>{const f1=x=>Z0+(x-FOOT)/(SX1-FOOT)*(Zse-Z0),f2=y=>Zse+(y+2.18)/4.48*(Zne-Zse),f3=x=>Z3-(x-SX0)/(SX1-SX0)*(Z3-Zne);
 return [['B-21','y',-TY,0,23.45,f1(23.45)+1.75,1.55],['B-18','y',-TY,0,25.35,f1(25.35)+1.85,1.35],
  ['D-25','x',TX1,-PI/2,-1.0,f2(-1.0)+1.75,1.55],['B-22','x',TX1,-PI/2,1.05,f2(1.05)+1.75,1.55],
  ['C-14','y',TY,PI,25.45,f3(25.45)+1.7,1.4],['E-02','y',TY,PI,27.45,Zne+1.75,1.1]]})();
function furnWingProps(props){for(const [id,ax,pos,h,c,z,s] of FURN_STAIR){const n='pic_'+id;if(!props.index[n])continue;const o=ax==='x'?(pos>0?-.006:.006):(pos>0?-.006:.006);
  props.put(n,ax==='x'?pos+o:c,ax==='x'?c:pos+o,z,h,{s,solid:false,shadow:.25})}}
