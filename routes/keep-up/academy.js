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
