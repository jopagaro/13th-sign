// Night exterior kit. The facade sheets supply the masonry and glazing.
// The tower, wings, dormers, entry steps and balustrades each have real depth.
function tile(id,x=0,y=0,a=1,b=1){
 const t=(n,s)=>(n+.006+.988*s);
 return [t(id%3,x)/3,t(floor(id/3),y)/2,t(id%3,a)/3,t(floor(id/3),b)/2]
}
function blocks(q){
 return function block(x,y,z,w,d,h,c,k=5,uv=[0,0,1,1]){
 const p=(i,j,l)=>[x+i*w*.5,y+j*d*.5,z+l*h];
 for(let side of [-1,1]){
 q(p(side,side,1),p(-side,side,1),p(-side,side,0),p(side,side,0),mul(c,side===1?1:.68),k,uv);
 q(p(side,-side,1),p(side,side,1),p(side,side,0),p(side,-side,0),mul(c,side===1?.66:.8),k,uv)
 }
 q(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),mul(c,.92));
 q(p(-1,-1,0),p(1,-1,0),p(1,1,0),p(-1,1,0),mul(c,.46));
 }
}
function academyGrounds(q,post,light){
 let cx=-5.8,block=blocks(q),stone=[.545,.47,.383],tileRoof=[.094,.121,.173],brick=[.29,.126,.091],brass=[.71,.488,.193];
 function roof(x,y,z,w,d,h,wt,dt){
  const p=(i,j,k)=>[x+i*(k?wt:w)/2,y+j*(k?dt:d)/2,z+k*h];
  for(let s of [-1,1]){
   q(p(s,s,0),p(-s,s,0),p(-s,s,1),p(s,s,1),tileRoof,5,[0,0,3,1]);
   q(p(s,s,0),p(s,-s,0),p(s,-s,1),p(s,s,1),mul(tileRoof,.73),5)
  }
  block(x,y,z+h,wt+.14,dt+.14,.17,brick)
 }
 for(let i=-6;i<=6;i++){
  if(i===0)continue;
  let x=cx+i*5.4,y=-35+(abs(i)==4?1.65:0);
  for(let j=0;j<3;j++){
   let z=j*3.82+.44,k=.54+.4*(.5+.5*sin(i*5+j*23));
   block(x,y,z,5.405,10,3.82,[k,k*.96,k],9,tile(3));
   for(let d of [-1,1])block(x+d*1.29,y+5.04,z+.766,1.94,.21,.119,mul(stone,k))
  }
  block(x,y,-.15,5.4,10.4,.63,stone);
  for(let [z,h,d,c] of [[4.19,.146,.12,stone],[11.62,.19,.23,stone],[11.82,.163,.5,tileRoof],[11.98,.14,.76,stone]])block(x,y,z,5.4,10+d,h,c);
  roof(x,y,12.12,5.4,10.74,3.07,5.4,2);
  block(x,y+4.2,12.2,1.94,2.16,1.93,[.72,.69,.64],9,tile(3,.02,.1,.49,.827));
  roof(x,y+4.2,14.13,2.14,2.4,.77,.24,1.6);
  if(i%2===0){
   block(x+2,y,14.5,1.0,1.44,2.17,brick);
   block(x+2,y,16.66,1.2,1.67,.2,stone)
  }
 }
 for(let [z,h,w,d,id,b] of [[0,.65,6.7,8.7,3,.44],[.65,5.96,6.3,8.4,4,1.02],[6.61,5.55,6.06,8.28,3,.84],[12.16,6.14,6.08,8.29,5,1.08]]){
  block(cx,-31,z,w,d,h,[b,b*.98,b*.95],9,tile(id));
  for(let s of [-1,1])block(cx+s*(w/2-.108),-31+d/2,z,.254,.225,h,stone);
  block(cx,-31,z+h-.07,w+.5,d+.27,.2,stone)
 }
 for(let i=0;i<6;i++)block(cx,-26.56,-.14+i*.124,7.55-i*.15,5.3-i*.66,.244,stone);
 for(let e of [-1,1]){
  let x=cx+e*1.844;
  post([x,-26.7,.723],[x,-26.7,5.92],.335,[.77,.56,.33],16,.285);
  for(let z of [.75,1.,5.83,6.04])block(x,-26.692,z,.821,.882,.196,stone);
  light([cx+2.57*e,-26.57,4.12],[1,.555,.157],2.81);
  for(let j=1;j<=5;j++){
   let xx=cx+e*5.4*j;
   post([xx,-28.53,0],[xx,-28.53,2.45],.062,tileRoof);
   post([xx,-28.53,2.45],[xx,-28.53,2.91],.18,[1,.838,.483],6,.219,7);
   post([xx,-28.53,2.91],[xx,-28.53,3.14],.312,tileRoof,6,.018);
   light([xx,-28.53,2.69],[1,.584,.18],1.92)
  }
 }
 roof(cx,-31,18.43,6.8,8.83,2.11,3.34,3.34);
 block(cx,-31,20.66,2.72,2.72,2.07,[.87,.77,.625],9,tile(3));
 for(let i of [-1,1])for(let j of [-1,1])post([cx+i*1.43,-31+j*1.43,20.7],[cx+i*1.43,-31+j*1.43,22.88],.125,stone,8);
 block(cx,-31,22.79,3.47,3.47,.2,stone);
 roof(cx,-31,22.99,3.7,3.7,2.92,.16,.16);
 post([cx,-31,25.92],[cx,-31,27.48],.071,brass);
 post([cx,-31,26.25],[cx,-31,26.64],.218,brass,8,.083);
 for(let i=-8;i<=8;i++){
  let x=i*6,y=-43+cos(i*36)*2,h=37+9*sin(i*32);
  q([x-9,y,h],[x+9,y,h],[x+9,y,-1],[x-9,y,-1],[.373,.426,.535],2,[.01,.0,.46,1])
 }
}
// Fixed lattice noise for terrain. Nothing here uses the shared random stream.
const hsh=(i,j)=>{let v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v)};
function vn(x,y){let i=floor(x),j=floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)}
const tunA=1392,tunB=1584,seaDrop=22;
// The ridge the tunnel bores through. d counts meters into the hill from the nearer portal;
// the cutting opens in a V so the slope foot reaches out along both sides of the road.
const cutReach=x=>4+clamp((abs(x)-8)*2.6,0,62);
function ridgeHeight(s,x){
 let d=min(s-tunA,tunB-s)+cutReach(x),a=abs(x);
 let bank=13*sm(8,56,a)+max(0,a-56)*.2-1.2;
 if(d<=0)return bank;
 let lat=1+.42*sm(10,120,x)-.2*sm(10,120,-x);
 let n=(vn(s*.045+7,x*.045)-.5)*20+(vn(s*.16,x*.16+3)-.5)*6,crag=(vn(s*.43+1,x*.43)-.5)*3.4;
 return max(bank,(10*(1-exp(-d/3.5))+56*sin(min(d,105)/105*PI/2))*lat+n*sm(5,28,d)+crag*sm(1,6,d)*sm(8.5,11,a+max(0,d-9)))
}
function mountain(q,post){
 const X=[-120,-100,-82,-66,-54,-45,-38,-32,-27,-23,-19.5,-16.5,-14,-12,-10,-8,-4,0,4,8,10,12,14,16.5,19.5,23,27,32,38,45,54,66,82,100,120];
 const D=[-68,-62,-56,-50,-44,-38,-33,-28,-23,-19,-15,-12,-9,-6,-3,0,2,4,7,10,14,19,25,32,41,52,65,80,96];
 const S=[...D.map(d=>tunA+d),...D.slice().reverse().map(d=>tunB-d)];
 const lamps=[at(tunA-2,0,7),at(tunB+2,0,7)];
 const V=S.map((s,i)=>X.map((x,j)=>{
  const edge=i===0||i===S.length-1||j===0||j===X.length-1;
  if(!edge&&!(abs(x)<=8&&(s<=tunA+2||s>=tunB-2))){
   s+=(hsh(i,j)-.5)*.5*min(S[i+1]-s,s-S[i-1]);
   if(abs(x)>8)x+=(hsh(j+40,i)-.5)*.5*min(X[j+1]-x,x-X[j-1])
  }
  return at(s,x,ridgeHeight(s,x))
 }));
 for(let i=0;i<S.length-1;i++)for(let j=0;j<X.length-1;j++){
  if(X[j]>=-8&&X[j+1]<=8&&(S[i+1]<=tunA||S[i]>=tunB))continue;
  let a=V[i][j],b=V[i][j+1],c=V[i+1][j+1],d=V[i+1][j],m=mul(add(add(a,b),add(c,d)),.25);
  let col=mul([1,1,1],.8+.36*hsh(i*3+1,j*5));
  for(let L of lamps){let r=hypot(...sub(m,L));col=add(col,mul([1.1,.56,.2],exp(-r*r/150)))}
  q(a,b,c,d,col,14)
 }
 // Conifers stepping up the slopes carry the scale of the hill.
 for(let n=0;n<620;n++){
  let s=tunA-62+hsh(n,1)*(tunB-tunA+124),x=(hsh(n,2)-.5)*236,d=min(s-tunA,tunB-s)+cutReach(x);
  if(d<9||abs(x)<10&&d<16)continue;
  let h=15+hsh(n,3)*17,tall=hsh(n,4)<.55,w=h*(tall?.33:.4),o=at(s,x,ridgeHeight(s,x)-1.6);
  let u=mul(unit(sub(at(s,x+1),at(s,x))),w),v=mul(up,h),col=mul([.3,.4,.45],.62+.5*hsh(n,5));
  q(add(sub(o,u),v),add(add(o,u),v),add(o,u),sub(o,u),col,15,tall?[.01,0,.46,1]:[.57,0,.92,.609])
 }
}
// A light is hidden when the sight line leaves the bore and passes through the hill.
function beaconSeen(p){
 for(let k=1;k<20;k++){
  let m=lerp(eye,p,k/20),best=1e9,bs=0;
  for(let s=tunA-12;s<=tunB+12;s+=6){let c=track[s-roadStart],d=hypot(m[0]-c[0],m[1]-c[1]);if(d<best)best=d,bs=s}
  if(bs>tunA&&bs<tunB&&best>6.3&&best<125)return false
 }
 return true
}
function hollowRock(q,post,light,s,e){
 const sign=s===tunA?-1:1,pos=(x,z,d=0)=>at(s+d*sign,x*e,z);
 const P=(j,r,d)=>pos((5.95+r)*cos(PI*j/36),1.82+(5.38+r)*sin(PI*j/36),d);
 const conc=[.5,.47,.43],pale=[.64,.6,.54],dark=[.27,.26,.25],glow=[.86,.62,.38],K=16,W=8.7,Z=10.3,hood=2.4,ring=1.05;
 const T=j=>{let a=PI*j/36,t=tan(a);return a<atan2(Z-1.82,W)?pos(W,1.82+W*t):pos((Z-1.82)/t,Z)};
 function slab(x0,x1,z0,z1,d0,d1,c){
  q(pos(x0,z0,d1),pos(x1,z0,d1),pos(x1,z1,d1),pos(x0,z1,d1),c,K);
  q(pos(x0,z1,d0),pos(x1,z1,d0),pos(x1,z1,d1),pos(x0,z1,d1),mul(c,1.1),K);
  q(pos(x0,z0,d0),pos(x1,z0,d0),pos(x1,z0,d1),pos(x0,z0,d1),mul(c,.55),K);
  for(let x of [x0,x1])q(pos(x,z0,d0),pos(x,z0,d1),pos(x,z1,d1),pos(x,z1,d0),mul(c,.74),K)
 }
 // Projecting portal hood with voussoir joints, set into a board-formed headwall
 for(let j=0;j<18;j++){
  q(P(j,0,0),P(j+1,0,0),P(j+1,0,hood),P(j,0,hood),glow,K);
  q(P(j,0,hood),P(j+1,0,hood),P(j+1,ring,hood),P(j,ring,hood),mul(pale,.9+.1*cos(j*17)),K);
  q(P(j,ring,hood),P(j+1,ring,hood),P(j+1,ring,0),P(j,ring,0),mul(conc,.72),K);
  if(j%3===0)post(P(j,.03,hood+.01),P(j,ring-.03,hood+.01),.028,dark,4);
  q(P(j,ring,0),P(j+1,ring,0),T(j+1),T(j),mul(conc,.84+.1*sin(j*2.1)),K);
  if(PI*j/36<atan2(Z-1.82,W)&&PI*(j+1)/36>=atan2(Z-1.82,W))q(T(j),pos(W,Z),T(j+1),T(j+1),conc,K)
 }
 q(pos(5.95,0,0),pos(5.95,0,hood),pos(5.95,1.82,hood),pos(5.95,1.82,0),glow,K);
 q(pos(5.95,0,hood),pos(5.95+ring,0,hood),pos(5.95+ring,1.82,hood),pos(5.95,1.82,hood),pale,K);
 q(pos(5.95+ring,0,hood),pos(5.95+ring,0,0),pos(5.95+ring,1.82,0),pos(5.95+ring,1.82,hood),mul(conc,.72),K);
 q(pos(5.95+ring,0,0),pos(W,0,0),pos(W,1.82,0),pos(5.95+ring,1.82,0),conc,K);
 slab(0,W+.9,Z,Z+.55,-.4,.55,pale);
 slab(W,W+.9,-.1,Z,-.2,.42,mul(conc,1.06));
 post(pos(0,Z+1.55,.15),pos(W+.9,Z+1.55,.15),.05,dark,5);
 for(let x=.8;x<W+.9;x+=1.6)post(pos(x,Z+.5,.15),pos(x,Z+1.55,.15),.035,dark,4);
 // Flared wing wall stepping down along the cutting
 for(let i=0;i<5;i++){
  let f=i/5,g=(i+1)/5,xa=mix(W+.9,16.5,f),xb=mix(W+.9,16.5,g),da=mix(.2,15,f),db=mix(.2,15,g),zt=Z-.4-i*1.72;
  q(pos(xa,-.2,da),pos(xb,-.2,db),pos(xb,zt,db),pos(xa,zt,da),mul(conc,.92-.05*i),K);
  q(pos(xa,zt,da),pos(xb,zt,db),pos(xb+.5,zt,db-.3),pos(xa+.5,zt,da-.3),pale,K);
  post(pos(xb,-.2,db+.02),pos(xb,zt,db+.02),.06,dark,4)
 }
 // Sodium floods on the headwall and a green lane signal over each lane
 post(pos(4.5,9.15,.1),pos(4.5,9.15,.95),.05,dark,4);
 post(pos(4.5,8.86,.95),pos(4.5,9.12,.95),.3,[1,.8,.46],8,.15,7);
 light(pos(4.5,8.9,1.05),[1,.5,.14],2.5);
 q(pos(2.32,7.52,hood+.07),pos(2.9,7.52,hood+.07),pos(2.9,6.94,hood+.07),pos(2.32,6.94,hood+.07),[.08,.09,.09]);
 q(pos(2.42,7.42,hood+.09),pos(2.8,7.42,hood+.09),pos(2.8,7.04,hood+.09),pos(2.42,7.04,hood+.09),[.3,1.5,.75],7);
 light(pos(2.61,7.23,hood+.2),[.2,1,.52],.62);
 if(e===1&&sign<0)q(pos(-3.2,9.98,.07),pos(3.2,9.98,.07),pos(3.2,8.55,.07),pos(-3.2,8.55,.07),[.8,.74,.66],6,[0,.875,1,1])
}
function waterfront(q,post){
 const [x,y,z]=at(2180),top=z-seaDrop,block=blocks(q);
 const R=(a,b)=>hsh(a*1.31+3,b*.77+11);
 q([x-1700,y-470,top],[x+1700,y-470,top],[x+1700,y+1900,top],[x-1700,y+1900,top],[.14,.21,.32],12,[-1,0,1,1]);
 // The far shore runs square to the bridge, then wraps toward the viewer along the east side of the bay.
 const shore=X=>{let u=X-x;return y+400-(u>60?.0011*(u-60)**2:0)+(u<-260?.0011*(u+260)**2:0)};
 const hill=(X,Y)=>{let u=X-x,v=Y-shore(X);
  return max(0,v)*.02+64*exp(-(((u-340)/200)**2+((v-340)/210)**2))+38*exp(-(((u+250)/170)**2+((v-300)/190)**2))+130*exp(-(((u+1050)/330)**2+((v-150)/380)**2))};
 const ground=(X,Y)=>top+2.2+hill(X,Y);
 const dot=(p,r,c)=>q([p[0]-r,p[1],p[2]+r],[p[0]+r,p[1],p[2]+r],[p[0]+r,p[1],p[2]-r],[p[0]-r,p[1],p[2]-r],c,17);
 const sodium=[1,.6,.24],red=[1,.1,.05];
 const rows=[0,30,80,150,240,360,520,760,1100];
 for(let u=-1600;u<1000;u+=65){
  let X=x+u,X2=X+65;
  q([X,shore(X),top-1],[X2,shore(X2),top-1],[X2,shore(X2),top+2.2],[X,shore(X),top+2.2],[.17,.165,.16],13);
  for(let i=0;i<rows.length-1;i++){
   let P=(X,v)=>{let Y=shore(X)+v;return [X,Y,ground(X,Y)]};
   q(P(X,rows[i]),P(X2,rows[i]),P(X2,rows[i+1]),P(X,rows[i+1]),mul([.04,.052,.07],.8+.4*R(u,i)),13)
  }
 }
 for(let u=-640;u<940;u+=21)if(abs(u)>14)dot([x+u,shore(x+u)-1.2,top+7.5],.85,sodium);
 function building(X,Y,w,dp,base,h,t,c,roof=1){
  const fl=max(2,round(h/3.4));
  q([X-w,Y-dp,base+h],[X+w,Y-dp,base+h],[X+w,Y-dp,base],[X-w,Y-dp,base],c,11,[t,0,t+max(2,round(w/1.7)),fl]);
  for(let s of [-1,1])q([X+s*w,Y-dp,base+h],[X+s*w,Y+dp,base+h],[X+s*w,Y+dp,base],[X+s*w,Y-dp,base],mul(c,.6),11,[t+31,0,t+31+max(2,round(dp/1.7)),fl]);
  if(roof)q([X-w,Y-dp,base+h],[X+w,Y-dp,base+h],[X+w,Y+dp,base+h],[X-w,Y+dp,base+h],mul(c,.45),13)
 }
 const band=(X,Y,w,z0,h,c)=>q([X-w,Y,z0+h],[X+w,Y,z0+h],[X+w,Y,z0],[X-w,Y,z0],c,13);
 function highrise(X,Y,w,dp,h,t,style){
  const base=ground(X,Y)-5,c=mul([[.2,.155,.15],[.235,.215,.2],[.1,.135,.2],[.12,.125,.155]][style%4],.8+.4*R(t,7));
  building(X,Y,w,dp,base,h+5,t,c);
  if(h>70){
   let z0=base+h+5,warm=style%2?[.95,.6,.27]:[.55,.72,.95];
   building(X,Y,w*.66,dp*.66,z0,9,t+5,c);
   band(X,Y-dp-.6,w,z0-2.2,1.5,mul(warm,.9));
   band(X,Y-dp*.66-.6,w*.66,z0+7.2,1.4,warm);
   post([X,Y,z0+9],[X,Y,z0+9+h*.14],.5,[.22,.23,.26],4,.12,13);
   dot([X,Y-1,z0+9+h*.14],1.5,red)
  }
 }
 // District rows: sheds on the water, mid-rise behind, a downtown cluster a little east of the bridge line.
 for(let r=0;r<9;r++)for(let u=-640;u<=930;u+=25+4*(r%3)){
  let n=u*7+r*131,X=x+u+(R(n,1)-.5)*9;if(abs(X-x)<22)continue;
  if(r===0&&X-x>18&&X-x<215)continue;
  let Y=shore(X)+16+r*52+R(n,2)*20;
  let dt=exp(-(((X-x-190)/170)**2))*sm(.5,2.5,r)*(1-.6*sm(5,8,r));
  let h=r===0?6+R(n,3)*6:9+r*2.3+R(n,3)*14+dt*(22+R(n,4)**2*135);
  if(R(n,5)<.1&&r)continue;
  highrise(X,Y,7.5+R(n,6)*7,7+R(n,8)*6,h,floor(R(n,9)*90),floor(R(n,10)*4))
 }
 for(let [u,v,w,h,st] of [[128,150,13,168,1],[238,235,15,142,2],[56,300,12,124,3],[305,160,11,96,0]]){
  let X=x+u,Y=shore(X)+v;highrise(X,Y,w,w,h,u,st)
 }
 // Lights scattered over the hills behind
 for(let n=0;n<260;n++){
  let X=x-1500+R(n,21)*2500,Y=shore(X)+70+R(n,22)**1.5*950;
  dot([X,Y-3,ground(X,Y)+5+R(n,23)*8],.6+R(n,24)*.5,mul(R(n,25)<.75?sodium:[.7,.82,1],.5+.5*R(n,26)))
 }
 // Ferry building: long arcade on the water and a square clock tower with a pale green face
 {
  let X=x+108,Y=shore(X)+9,stone=[.5,.43,.33],g=top+2.2;
  building(X,Y,86,8,g,12.5,7,[.3,.26,.2]);
  band(X,Y-8.5,86,g+.8,4.6,[.72,.47,.22]);
  for(let i=-21;i<=21;i++)band(X+i*4,Y-8.9,.55,g,6.2,[.33,.29,.23]);
  band(X,Y-8.9,87,g+12,1.2,stone);
  for(let [z0,h,w,c] of [[12.5,22,7.2,[.62,.5,.34]],[34.5,20,7.2,[.5,.42,.31]],[54.5,13,8.2,[.56,.48,.36]],[67.5,8,5.4,[.85,.6,.3]]]){
   block(X,Y,g+z0,w*2,w*2,h,c,13);block(X,Y,g+z0+h-.6,w*2+1.6,w*2+1.6,.9,stone,13)
  }
  post([X,Y,g+76],[X,Y,g+89],5.6,[.2,.27,.25],8,.3,13);
  post([X,Y,g+89],[X,Y,g+99],.16,[.5,.5,.5],4,.1,13);dot([X,Y-.5,g+99],1.1,red);
  let cz=g+61,face=[.62,1.05,.8];
  dot([X,Y-8.7,cz],5.1,face);
  for(let s of [-1,1])q([X+s*8.7,Y-5.1,cz+5.1],[X+s*8.7,Y+5.1,cz+5.1],[X+s*8.7,Y+5.1,cz-5.1],[X+s*8.7,Y-5.1,cz-5.1],face,17);
  band(X,Y-9,.22,cz,4.3,[.05,.08,.07]);q([X,Y-9,cz+.2],[X+3,Y-9,cz+.2],[X+3,Y-9,cz-.2],[X,Y-9,cz-.2],[.05,.08,.07],13);
  for(let i=0;i<5;i++)block(X-70+i*35,Y-40,top-.5,9,44,2.6,[.13,.13,.14],13)
 }
 // Radio mast on the east hill, banded red and white with aviation lamps
 {
  let X=x+455,Y=shore(X)+430,g=ground(X,Y),leg=(i,z)=>{let r=z<96?mix(17,5.5,z/96):5.5,a=i*TAU/3+.5;return [X+r*cos(a),Y+r*sin(a),g+z]};
  for(let i=0;i<3;i++){
   for(let z0=0;z0<156;z0+=13)post(leg(i,z0),leg(i,z0+13),z0<96?.9:.5,(z0/13)%2?[.5,.5,.5]:[.5,.09,.06],4,z0<96?.9:.5,13);
   for(let z0 of [39,70,96,126]){post(leg(i,z0),leg((i+1)%3,z0),.6,[.42,.42,.44],4,.6,13);dot(add(leg(i,z0),[0,-1.5,0]),1.5,red)}
   post(leg(i,0),leg((i+1)%3,39),.3,[.3,.3,.32],4,.3,13);post(leg(i,39),leg((i+1)%3,70),.3,[.3,.3,.32],4,.3,13);
   dot(add(leg(i,156),[0,-1.5,0]),1.9,red)
  }
 }
 // The bridge lands on a ramp that becomes a lamp-lined boulevard into downtown
 {
  let y0=at(2592)[1],z0=at(2592)[2],road=[.085,.09,.105];
  const rz=Y=>mix(z0,ground(x,Y)+.3,sm(y0,y0+230,Y));
  for(let Y=y0;Y<y0+1250;Y+=25){
   q([x-9,Y,rz(Y)],[x+9,Y,rz(Y)],[x+9,Y+25,rz(Y+25)],[x-9,Y+25,rz(Y+25)],road,13);
   for(let s of [-1,1]){
    q([x+s*9,Y,rz(Y)+1],[x+s*9,Y+25,rz(Y+25)+1],[x+s*9,Y+25,top],[x+s*9,Y,top],[.16,.16,.17],13);
    dot([x+s*8.2,Y,rz(Y)+8],.8,sodium)
   }
   if(R(Y,31)<.4)for(let s of [-.6,.6])dot([x+3.4+s,Y+7,rz(Y)+.8],.3,red);
   if(R(Y,32)<.3)for(let s of [-.6,.6])dot([x-3.4+s,Y+11,rz(Y)+.8],.34,[1,.95,.8])
  }
 }
}
function tower(q,post,light,s,e){
 const block=blocks(q),[x,y,z]=at(s,e*7.39),steel=[.426,.121,.081],edge=[.696,.245,.132],dark=[.242,.076,.062];
 const sea=at(2180)[2]-seaDrop;
 block(x,y,sea-2,6.4,9.5,z-2.6-sea,[.3,.305,.32]);
 block(x,y,sea-2,8.2,12.5,4.6,[.24,.245,.26]);
 block(x-3.69*e,y,z-6.6,7.45,3.3,2.5,steel);
 for(let j=0;j<4;j++){
  let w=3.21-.37*j,k=z-3+j*14.3;
  block(x,y,k,w,4.04,14.42,steel);
  for(let i of [-1,1]){
   block(x+i*(w/2-.14),y,k,.281,4.34,14.35,edge);
   block(x+i*(w/2+.08),y,k,.123,2.83,14.35,dark)
  }
  block(x,y,k+13.72,w+.28,4.7,.692,edge);
  block(x,y,k+14.43,w+.21,4.52,.201,dark)
 }
 for(let h of [13,25,37,49]){
  block(x-3.69*e,y,z+h-.946,7.45,3.78,2.04,steel);
  for(let r of [-.862,.956])block(x-3.69*e,y,z+h+r,7.45,4.08,.142,edge);
  for(let j=0;j<4;j++)post([x-e*1.86*j,y-1.96,z+h-.746],[x-e*1.86*(j+1),y-1.96,z+h+.816],.11,dark,4)
 }
 block(x,y,z+54.18,1.68,2.73,2.14,steel);
 block(x,y,z+56.32,1.86,2.86,.18,edge);
 for(let j=0;j<4;j++)post([x-.65*e,y-2.15,z+5+12*j],[x-.65*e,y-2.15,z+5.52+12*j],.137,[1,.62,.24],8)
}
