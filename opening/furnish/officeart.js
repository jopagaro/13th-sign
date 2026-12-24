// school-rooms: Pembroke's office, more of its pictures and its carpets, painted into the room's sheet after officeArt (../sunday/officeart.js).
// window.FURN_OIM is a strip cut at build time from the museum atlases (patch.py FURN_OFFICE; ../../art/CREDITS.md): the pieces in order of FURN_OFFICE_STRIP.
function furnOfficeArt(x,on,fill){const IM=window.FURN_OIM;if(!IM)return;
 const varnish=(W,H,v)=>{const g=x.createRadialGradient(W/2,H*.45,Math.min(W,H)*.22,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(255,214,140,.04)');g.addColorStop(1,'rgba(36,18,2,'+v+')');x.fillStyle=g;x.fillRect(0,0,W,H)};
 let sx=0;const S={};for(const [k,w,h] of FURN_OFFICE_STRIP){S[k]=[sx,w,h];sx+=w}
 const put=(rect,k,v,rot=0)=>on(rect,(W,H)=>{const [a,w,h]=S[k];if(rot){x.save();x.translate(W/2,H/2);x.rotate(rot);x.drawImage(IM,a,0,w,h,-H/2,-W/2,H,W);x.restore()}else x.drawImage(IM,a,0,w,h,0,0,W,H);if(v)varnish(W,H,v)});
 put('f_port','A-07',.34);put('f_bigl','C-02',.26);put('f_skull','E-05',.3);put('f_hawk','D-19',.1);
 // the carpets: the old Kashan he means to be kept off the border of (laid across the room, its long side along x), and under the desk a length of the Mamluk runner
 put('o_rug','H-03',.12,Math.PI/2);put('o_kashan','H-01',.12);
 // two house photographs, sepia, in white mounts: the 1961 VIII with the oars up, the 1958 XV with the ball; boys in rows, a master at each end
 const photo=(rect,cap,rows,prop)=>on(rect,(W,H)=>{fill('#e8e0cc',0,0,W,H);const m=6,ph=H-24,pw=W-2*m;let s=41;const r=()=>(s=s*16807%2147483647)/2147483647;
  const g=x.createLinearGradient(0,m,0,m+ph);g.addColorStop(0,'#b9a27a');g.addColorStop(.55,'#8c7350');g.addColorStop(1,'#5e4a30');x.fillStyle=g;x.fillRect(m,m,pw,ph);
  // a brick wall behind them and the gravel
  x.fillStyle='rgba(60,40,22,.35)';for(let j=0;j<ph*.45;j+=4)for(let i=(j/4)%2?0:5;i<pw;i+=10)x.fillRect(m+i,m+j,9,1);
  for(let row=0;row<rows;row++){const n=row===rows-1?7:8,y0=m+ph*(.28+row*.22),sc=1+row*.12;for(let i=0;i<n;i++){const cx=m+pw*(i+.5+(row===rows-1?.5:0))/(n+(row===rows-1?1:0))+(r()-.5)*2;
   x.fillStyle=row===rows-1&&prop==='ball'?'#efe6d0':'#2e2318';x.beginPath();x.ellipse(cx,y0+11*sc,5.2*sc,8*sc,0,0,7);x.fill();
   x.fillStyle='#d9c8a6';x.fillRect(cx-1.4*sc,y0+3*sc,2.8*sc,4*sc);x.fillStyle='#c9b38a';x.beginPath();x.ellipse(cx,y0,3.3*sc,3.8*sc,0,0,7);x.fill();
   x.fillStyle='#3a2a1a';x.beginPath();x.ellipse(cx,y0-2.2*sc,3.4*sc,2*sc,0,0,7);x.fill()}}
  if(prop==='oars'){x.strokeStyle='#e9dfc8';x.lineWidth=2;for(const s2 of [-1,1]){x.beginPath();x.moveTo(m+pw/2+s2*pw*.42,m+ph*.92);x.lineTo(m+pw/2+s2*pw*.38,m+ph*.05);x.stroke();x.fillStyle='#f2ead6';x.fillRect(m+pw/2+s2*pw*.38-4,m+ph*.05,8,14)}}
  else{x.fillStyle='#4a3420';x.beginPath();x.ellipse(m+pw/2,m+ph*.9,7,5,0,0,7);x.fill()}
  // the photographer's age: a little fading at the edges
  const v=x.createRadialGradient(m+pw/2,m+ph/2,ph*.3,m+pw/2,m+ph/2,pw*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(232,222,196,.45)');x.fillStyle=v;x.fillRect(m,m,pw,ph);
  x.fillStyle='#3a2c1c';x.textAlign='center';x.textBaseline='middle';x.font='italic 11px Georgia,serif';x.fillText(cap,W/2,H-10)});
 // the books behind the glass: Room 207's spines, but old calf and cloth in a dean's colours, darker, the gilt rubbed (the office's sheet only)
 on('spines',(w,h)=>{const cols=['#1a2133','#3b1217','#16291f','#5b4626','#24201d','#4a2414','#7d725c','#2b3442'];for(let i=0;i<8;i++){x.save();x.translate(i*64,0);fill(cols[i],0,0,64,h);
   const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.3,'rgba(255,240,210,.06)');g.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=g;x.fillRect(0,0,64,h);
   x.globalAlpha=.55;for(const y of [22,30,h-40,h-32])fill('#a8873e',6,y,52,2);if(i%2){fill('rgba(0,0,0,.35)',12,60,40,46);fill('#a8873e',18,72,28,3);fill('#a8873e',18,84,28,3)}x.globalAlpha=1;
   for(let k=0;k<40;k++)fill('rgba(0,0,0,.12)',(k*37)%64,(k*53)%h,2,6);x.restore()}});
 photo('f_team1','School VIII, 1961',2,'oars');photo('f_team2','The XV, 1958',3,'ball');
 // brass plates
 const plq=(k,a,b)=>on(k,(W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#e6c87e');g.addColorStop(.5,'#b38c3c');g.addColorStop(1,'#7a5a1e');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle='#5a3e12';x.lineWidth=2;x.strokeRect(3,3,W-6,H-6);x.fillStyle='#2a1a06';x.textAlign='center';x.textBaseline='middle';x.font='bold 11px Georgia,serif';x.fillText(a,W/2,H*.36);x.font='italic 9px Georgia,serif';x.fillText(b,W/2,H*.72)});
 plq('f_plq1','REV. T. A. HALE','Dean of Students 1931 \u2013 1958');plq('f_plq2','THOMAS EAKINS','The Biglin Brothers, 1873');plq('f_plq3','PIETER CLAESZ','Vanitas, 1628')}
