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
function hollowRock(q,post,light,s,e){
 const sign=s===1392?-1:1;
 const pos=(x,z,d=0)=>at(s+d*sign,x*e,z);
 const P=(j,r,d)=>pos((5.95+r)*cos(PI*j/36),1.82+(5.38+r)*sin(PI*j/36),d);
 let rock=[.237,.224,.235],stone=[.449,.396,.321];
 // Keystone, ashlar lining and stepped retaining walls
 for(let j=0;j<18;j++){
  q(P(j,0,0),P(j+1,0,0),P(j+1,0,1.38),P(j,0,1.38),stone,8);
  q(P(j,0,1.38),P(j+1,0,1.38),P(j+1,.84,1.38),P(j,.84,1.38),mul(stone,.855+.13*cos(j*17)),8);
  post(P(j,0,1.39),P(j,.84,1.39),.017,rock,4);
  post(P(j,.84,1.36),P(j+1,.84,1.36),.111,stone,6);
  q(P(j,.84,1.25),P(j+1,.84,1.25),pos(6.79*cos((j+1)*PI/36),10.3,1.25),pos(6.79*cos(j*PI/36),10.3,1.25),rock,8)
 }
 q(pos(5.94,0,0),pos(5.94,0,1.38),pos(5.94,1.82,1.38),pos(5.94,1.82),stone,8);
 q(pos(5.94,0,1.38),pos(6.8,0,1.38),pos(6.8,1.82,1.38),pos(5.94,1.82,1.38),stone,8);
 q(pos(6.78,0,1.26),pos(13,-2,5.5),pos(13,10.3,5.5),pos(6.78,10.3,1.26),rock,8);
 post(pos(0,10.35,1.35),pos(6.8,10.35,1.35),.236,stone);
 post(pos(6.8,10.35,1.35),pos(13,10.35,5.5),.236,stone);
 post(pos(4.3,7.28,1.34),pos(4.3,7.53,1.34),.236,[1,.53,.138],8);
 light(pos(4.3,7.47,1.6),[1,.439,.1],2.6);
 for(let i=0;i<6;i++)post(pos(6.78,1.76*i,1.26),pos(13,1.76*i,5.5),.045,stone,5);
 // A contoured rock cut extends up and over the bore. All noise is fixed.
 const ridge=(i,j)=>{
  let x=i*2.45+min(i,j,1)*.98*sin(i*1.77+j*5.36),t=sin(i*7.11+j*13.81),n=sin(x*.17+e*.35);
  return pos(x,(i<5?10.18:-2)+j*(4.53+1.43*n)+t*min(1,j)*1.28+(i>=5?12*min(1,j):0),
    min(x*.21,.85)+max(0,x-7)*.66-j*2.3+min(j,1)*t*2)
 };
 for(let i=0;i<28;i++){
  for(let j=0;j<9;j++){
   let p=ridge(i,j),b=ridge(i+1,j),c=ridge(i+1,j+1),d=ridge(i,j+1);
   if(!i){p=pos(0,10.18+4.54*j,.75-2.3*j);d=pos(0,10.18+4.54*(j+1),.75-2.3*(j+1))}
   q(p,b,c,d,mul([.198,.207,.233],.818+.147*sin(i*4+j*11)),10,[0,0,.45,1.3])
  }
  if(i%2===0){
   let a=ridge(i,0),v=[3.1,0,0];a[2]+=.45;
   q(add(sub(a,v),mul(up,1.85)),add(add(a,v),mul(up,1.85)),add(a,v),sub(a,v),[.42,.5,.53],2,[.48,.61,.99,1]);
  }
  for(let j of [2,6,9]){
   const p=ridge(i,j),w=4+sin(i*21),h=10+5*cos(i+e*j),v=[w,0,0];
   q(add(sub(p,v),mul(up,h)),add(add(p,v),mul(up,h)),add(p,v),sub(p,v),[.29,.39,.45],2,[.01,.01,.46,1]);
  }
 }
}
function waterfront(q){
 const [x,y,z]=at(2180),top=z-11;
 q([x-1050,y-451,top],[x+1050,y-451,top],[x+1050,y+1150,top],[x-1050,y+1150,top],[.14,.21,.32],12,[-1,0,1,1]);
 function highrise(X,Y,w,h,t){
  let brick=t%3===0?[.23,.192,.214]:[.109,.146,.224],c=mul(brick,.82+.31*sin(t*13));
  for(let s of [-1,1]){
   function facade(a,b,d,e,C){
    q([a,b,top+h],[d,e,top+h],[d,e,top],[a,b,top],C,11,[t,0,t+round(w/1.7),round(h/3.35)])
   }
   facade(X+s*w,Y-s*w,X+s*w,Y+s*w,c);
   facade(X-s*w,Y-s*w,X+s*w,Y-s*w,mul(c,.61))
  }
  if(h>75){
   q([X-w,Y-w-.21,top+h],[X+w,Y-w-.21,top+h],[X+w,Y-w-.21,top+h-1.12],[X-w,Y-w-.21,top+h-1.12],t%2?[.89,.43,.192]:[.35,.51,.69],13);
   blocks(q)(X,Y,top+h,1.52*w,1.52*w,4.4,c)
  }
 }
 for(let e of [-1,1])for(let j=0;j<3;j++){
  for(let i=0;i<35;i++){
   const X=x+e*(249+96*j+52*sin(i*1.84)),Y=y-319+i*31;
   highrise(X,Y,10+3*cos(i*7),12+9*sin(i*14.7)+j*11+52*(i%10==2?1:0),i+30*j)
  }
  for(let i=0;i<14;i++)highrise(x+e*(i*35+23),y+642+j*66+50*sin(i*8),16,18+12*cos(i*3.2)+j*10,3*i+j)
 }
}
function tower(q,post,light,s,e){
 const block=blocks(q),[x,y,z]=at(s,e*7.39),steel=[.426,.121,.081],edge=[.696,.245,.132],dark=[.242,.076,.062];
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
