// ---------- painted textures: signs and tablets, and the sheet of branches, grass and ivy ----------
function art(heroImg){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d'),S=512;
 const at=(i,f)=>{x.save();x.translate((i%4)*S,floor(i/4)*S);x.beginPath();x.rect(0,0,S,S);x.clip();f();x.restore()};
 const serif=(px,w='bold')=>x.font=w+' '+px+'px Georgia,"Times New Roman",serif';x.textAlign='center';x.textBaseline='middle';
 const crest=(cx,cy,s)=>x.drawImage(heroImg,1792,0,256,256,cx-s/2,cy-s/2,s,s);
 const stone=(a='#8d8778')=>{x.fillStyle=a;x.fillRect(0,0,S,S);for(let i=0;i<5200;i++){x.fillStyle=i%2?'rgba(40,36,30,.10)':'rgba(255,250,235,.08)';x.fillRect((i*7919)%S,(i*104729)%S,3,3)}};
 const cut=(t,px,py)=>{const f=x.fillStyle;x.fillStyle='rgba(235,228,208,.55)';x.fillText(t,px+1.5,py+2);x.fillStyle=f;x.fillText(t,px,py)};
 const shield=(cx,cy,w)=>{const k=w/232;x.beginPath();x.moveTo(cx-116*k,cy-165*k);x.lineTo(cx+116*k,cy-165*k);x.lineTo(cx+116*k,cy+5*k);x.quadraticCurveTo(cx+116*k,cy+115*k,cx,cy+165*k);x.quadraticCurveTo(cx-116*k,cy+115*k,cx-116*k,cy+5*k);x.closePath()};
 at(0,()=>{stone('#8f897b');shield(256,256,330);x.fillStyle='#10204a';x.fill();x.lineWidth=16;x.strokeStyle='#b8933f';x.stroke();x.lineWidth=3;x.strokeStyle='#5d4718';x.stroke();crest(256,205,200);serif(64);x.fillStyle='#d4af57';x.fillText('XIII',256,358)});
 const tablet=(head,lines,foot)=>()=>{stone('#97907f');x.strokeStyle='rgba(50,44,34,.6)';x.lineWidth=5;x.strokeRect(26,26,S-52,S-52);x.fillStyle='#2c261b';serif(40);cut(head,256,86);x.fillRect(120,122,272,3);serif(25,'normal');lines.forEach((l,i)=>cut(l,256,164+i*39));serif(23,'italic');cut(foot,256,458)};
 at(2,tablet('THE FOUNDERS',['Josiah Redwood Vane','Cornelius Ashby','The Rev. Thos. Merrow','Eleanor Whitcombe','Augustus Thorne','Edmund Fairleigh'],'who planted the first trees, 1887'));
 at(3,tablet('HEAD OF SCHOOL',['1887  J. R. Vane','1909  H. Merrow','1931  A. C. Thorne','1952  W. Fairleigh','1974  P. Ashby','1998  R. Hale'],'ad astra per ardua'));
 at(5,tablet('SENIOR PRIZES',['Latin   T. Ashcombe','Mathematics   L. Iyer','Rhetoric   J. Fairleigh','Music   S. Castellan','Rowing   The First Eight','Navigation   not awarded'],'2005 – 2006'));
 at(8,()=>{x.fillStyle='#0e1a38';x.fillRect(0,0,S,S);x.strokeStyle='#c9a24a';x.lineWidth=12;x.strokeRect(22,22,S-44,S-44);x.fillStyle='#e9dfc6';serif(66);x.fillText('STUDENT',256,140);x.fillText('PARKING',256,218);x.fillStyle='#c9a24a';x.fillRect(120,268,272,4);x.fillStyle='#e9dfc6';serif(34,'normal');x.fillText('Seniors with permits',256,318);x.fillText('Gates lock at 10:30 PM',256,366);x.fillText('Walking pace only',256,414)});
 at(9,()=>{x.fillStyle='#2c1a0c';x.fillRect(0,0,S,S);x.fillStyle='#a98354';x.fillRect(22,22,S-44,S-44);for(let i=0;i<1800;i++){x.fillStyle=i%2?'rgba(80,50,20,.2)':'rgba(240,210,160,.14)';x.fillRect(22+(i*7919)%468,22+(i*104729)%468,2,2)}
  const paper=(px,py,w,h,col,r,t,n)=>{x.save();x.translate(px,py);x.rotate(r);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(4,5,w,h);x.fillStyle=col;x.fillRect(0,0,w,h);x.fillStyle='#22273a';serif(17);x.fillText(t,w/2,28);x.fillStyle='rgba(40,40,60,.5)';for(let i=0;i<n;i++)x.fillRect(14,50+i*16,(w-28)*(.6+.4*((i*37)%10)/10),4);x.fillStyle='#b3261e';x.beginPath();x.arc(w/2,9,5,0,7);x.fill();x.restore()};
  paper(50,48,190,200,'#f2ead6',-.03,'NORTH HALL',8);paper(270,44,190,150,'#e6ddc8',.04,'CURFEW 10:30',5);paper(280,222,180,230,'#f3f1ea',-.02,'CREW BUS 6 AM',10);paper(60,280,190,170,'#d9e6f0',.03,'CHAPEL SUNDAY',6)});
 const brass=(a,b)=>()=>{const g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,'#c9a552');g.addColorStop(.5,'#8d6c28');g.addColorStop(1,'#c19a46');x.fillStyle=g;x.fillRect(0,0,S,S);x.strokeStyle='#2b1e08';x.lineWidth=8;x.strokeRect(26,26,S-52,S-52);x.fillStyle='#231806';serif(74);a.forEach((t,i)=>x.fillText(t,256,170+i*88));serif(40,'italic');x.fillText(b,256,400)};
 at(10,brass(['REDWOOD','ACADEMY'],'Founded 1887'));at(11,brass(['VISITORS','to the Lodge'],'Gates close at 10:30'));
 at(12,()=>{x.clearRect(0,0,S,S);x.beginPath();x.arc(256,256,236,0,7);x.lineWidth=26;x.strokeStyle='#8a6a2a';x.stroke();shield(256,262,270);x.fillStyle='#13224c';x.fill();x.lineWidth=12;x.strokeStyle='#c9a24a';x.stroke();crest(256,225,170);serif(48);x.fillStyle='#d4af57';x.fillText('XIII',256,358)});
 at(13,()=>{x.fillStyle='#e9d6a6';x.fillRect(0,0,S,S);for(let i=0;i<2600;i++){x.fillStyle=i%2?'rgba(120,90,40,.06)':'rgba(255,250,230,.07)';x.beginPath();x.arc((i*7919)%S,(i*104729)%S,4+i%9,0,7);x.fill()}x.translate(256,256);x.strokeStyle=x.fillStyle='#17130d';
  for(const [R,w] of [[243,3],[226,2],[150,2]]){x.lineWidth=w;x.beginPath();x.arc(0,0,R,0,7);x.stroke()}for(let i=0;i<60;i++){x.save();x.rotate(i*PI/30);x.fillRect(i%5?-1:-2.5,-242,i%5?2:5,16);x.restore()}
  serif(62);['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{x.save();x.rotate(i*PI/6);x.translate(0,-188);x.scale(t.length>3?.62:t.length>2?.8:1,1.12);x.fillText(t,0,2);x.restore()})});
 return c}
function leafArt(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');let sd=5;const r=()=>{sd=sd*16807%2147483647;return sd/2147483647};
 // a redwood branch seen from above: a stem from the left edge, side shoots, and flat sprays of needles
 const branch=(oy,k)=>{x.save();x.beginPath();x.rect(0,oy,512,512);x.clip();x.lineCap='round';const cy=oy+256;x.strokeStyle='#3a2414';x.lineWidth=7;x.beginPath();x.moveTo(0,cy);x.quadraticCurveTo(260,cy+18*k,505,cy+6*k);x.stroke();
  const shoot=(px,py,a,L,d)=>{const n=L/5.2|0;let cx=px,cy2=py,aa=a;const w=.06*(r()-.5);const pts=[];for(let i=0;i<n;i++){aa+=w;cx+=cos(aa)*5.2;cy2+=sin(aa)*5.2;pts.push([cx,cy2,aa,i/n])}
   x.strokeStyle='#33240f';x.lineWidth=2.2;x.beginPath();x.moveTo(px,py);for(const p of pts)x.lineTo(p[0],p[1]);x.stroke();
   for(const [qx,qy,qa,f] of pts){const l=(9.5-4.5*f)*(.8+.4*r());for(const s of [-1,1]){const g=70+r()*80|0;x.strokeStyle=`rgb(${g*.42|0},${g},${g*.40|0})`;x.lineWidth=2.3;x.beginPath();x.moveTo(qx,qy);x.lineTo(qx+cos(qa+s*1.05)*l,qy+sin(qa+s*1.05)*l);x.stroke()}}
   if(d>0)for(let i=3;i<n;i+=4){const p=pts[i];if(!p)continue;const s=i%8<4?1:-1;shoot(p[0],p[1],p[2]+s*.8,L*.42*(1-p[3]*.6),d-1)}};
  for(let i=0;i<24;i++){const t=.03+i*.039,px=t*505,L=(250*(1-t*.80))*(.62+.5*r());for(const s of [-1,1])shoot(px,cy+12*k*t,s*(.92-.3*t)+.12*(r()-.5),L,1)}shoot(470,cy+8*k,0,40,0);x.restore()};
 branch(0,1);branch(512,-1);
 // grass
 x.save();x.beginPath();x.rect(514,0,510,254);x.clip();for(let i=0;i<150;i++){const px=530+r()*478,h=90+r()*150,b=(r()-.5)*90,g=85+r()*85|0;x.fillStyle=`rgb(${g*.62|0},${g},${g*.36|0})`;x.beginPath();x.moveTo(px-5,258);x.quadraticCurveTo(px+b*.2,258-h*.6,px+b,258-h);x.quadraticCurveTo(px+b*.3+4,258-h*.5,px+6,258);x.fill()}x.restore();
 // fallen leaves, three by two, in the colours of October
 // painted like the rest: maple, oak and beech, flat colour, a dark outline and the veins drawn in
 for(let c=0;c<6;c++){const x0=512+(c%3)*170,y0=256+(c/3|0)*128,t=c%3,L=t===0?54:t===1?58:56,fill=['#c4561f','#d89a2c','#9c2f1c','#b87a2e','#cf6d22','#8a4a1e'][c];x.save();x.beginPath();x.rect(x0,y0,170,128);x.clip();x.translate(x0+85,y0+64);x.rotate((r()-.5)*.5);
  const outline=k=>{x.beginPath();for(let j=0;j<=160;j++){const q=j/160*2*PI;let rx,ry;if(t===0){const R=L*k*(.42+.58*pow(abs(cos(q*2.5)),2.2)+.05*abs(sin(q*15)));rx=sin(q)*R;ry=-cos(q)*R*.95}
   else if(t===1){const R=L*k*(.78+.22*abs(cos(q*4.5)))*(1-.25*pow(max(0,-cos(q)),3));rx=sin(q)*R*.52;ry=-cos(q)*R}else{const R=L*k*(1+.04*sin(q*22));rx=sin(q)*R*.48*(1-.25*cos(q))*sin(min(q,2*PI-q)*.5+.6);ry=-cos(q)*R}j?x.lineTo(rx,ry):x.moveTo(rx,ry)}x.closePath()};
  x.lineJoin='round';outline(1.0);x.fillStyle=fill;x.fill();x.lineWidth=3.2;x.strokeStyle='#3a1608';x.stroke();
  outline(.9);x.save();x.clip();x.fillStyle='rgba(255,230,150,.18)';x.fillRect(-90,-90,90,180);x.fillStyle='rgba(60,20,5,.16)';x.fillRect(0,-90,90,180);x.restore();
  x.strokeStyle='rgba(70,25,8,.75)';x.lineWidth=2;x.lineCap='round';x.beginPath();x.moveTo(0,L*.95);x.lineTo(0,-L*.8);if(t===0)for(const a of [-1.26,1.26,-2.5,2.5]){x.moveTo(0,L*.15);x.lineTo(sin(a)*L*.75,-cos(a)*L*.75)}else for(let v=1;v<=3;v++)for(const s of [-1,1]){const yy=L*(.55-.32*v);x.moveTo(0,yy);x.lineTo(s*L*(t===1?.36:.3)*(1-.15*v),yy-L*.3)}x.stroke();
  x.lineWidth=3;x.beginPath();x.moveTo(0,L*.9);x.lineTo(2,L*1.12);x.stroke();x.restore()}
 // ivy: overlapping five-pointed leaves, thick at the foot and breaking up toward the top and edges
 x.save();x.beginPath();x.rect(513,513,510,510);x.clip();for(let i=0;i<2300;i++){const u=r(),v=r(),edge=min(u,1-u)*2.6+.12*sin(v*19)+.1*sin(v*43+2),top=v*1.5+.28*sin(u*13+1)+.16*sin(u*31);if(r()>clamp(edge*1.5,0,1)*clamp(top-.05,0,1)*1.5)continue;const px=512+u*512,py=512+v*512,s=8+r()*9,a=r()*6.3,g=48+r()*78|0;
  x.save();x.translate(px,py);x.rotate(a);x.fillStyle='rgba(6,12,6,.9)';const leaf=k=>{x.beginPath();for(let j=0;j<10;j++){const q=j/10*2*PI,R=(j%2?.5:1)*s*k*(j===0?1.25:1);x.lineTo(sin(q)*R,-cos(q)*R)}x.closePath();x.fill()};leaf(1.22);x.fillStyle=`rgb(${g*.52|0},${g},${g*.42|0})`;leaf(1);x.strokeStyle='rgba(190,215,150,.25)';x.lineWidth=.8;x.beginPath();x.moveTo(0,s*.5);x.lineTo(0,-s);x.stroke();x.restore()}x.restore();
 // bleed the colour outwards under the transparent parts so the mip levels do not darken at the edges
 const im=x.getImageData(0,0,1024,1024),d=im.data;for(let p=0;p<4;p++){const s=d.slice();for(let y=1;y<1023;y++)for(let xx=1;xx<1023;xx++){const i=(y*1024+xx)*4;if(s[i+3]>8)continue;let a=0,b=0,e=0,n=0;for(const o of [-4,4,-4096,4096])if(s[i+o]+s[i+o+1]+s[i+o+2]>0){a+=s[i+o];b+=s[i+o+1];e+=s[i+o+2];n++}if(n){d[i]=a/n;d[i+1]=b/n;d[i+2]=e/n;if(d[i+3]===0)d[i+3]=1}}}
 return new ImageData(d,1024,1024)}
const tex=im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
let atlasTex,decorTex,leafTex;
