 // ---- clock room (fix-school-2) ---- what clockroom.js puts in the clock room (its places on the sheet: CKA in clockroom.js)
 // the maker's plate on the clock's bed, and the enamel plate on the stair's gate
 on(CKA.maker,(w,h)=>{brass(w,h);serif(17);x.fillText('E. HALLORAN & SONS',w/2,15);serif(12,'italic');x.fillText('San Francisco \u00b7 1887',w/2,32)});
 on(CKA.gate,(w,h)=>{x.fillStyle='#f1ece0';x.fillRect(0,0,w,h);x.strokeStyle='#14244a';x.lineWidth=3;x.strokeRect(3,3,w-6,h-6);x.fillStyle='#14244a';serif(15);x.fillText('CLOCK ROOM \u2014 KEEP OUT',w/2,h/2+1)});
 // names cut in the limewash by boys who came up here, in four patches (white: the wall, dark: the cuts)
 on(CKA.names,(w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='#000';x.fillStyle='#000';
  const P=[['J.M. 1923','T.W.H.','A.L. + C.V.'],['R.D.K. 1951','WE WERE HERE','\u2020 1967'],['G.F. 1938','P. ASHBY','1904 E.L.'],['N.O. + V.R.','S.T. 1988','XIII']];
  P.forEach((L,i)=>{const X=(i%2)*w/2,Y=(i>>1)*h/2;L.forEach((s,j)=>{x.save();x.translate(X+12+j*48+(j%2)*8,Y+8+(j%2)*12);x.rotate((j-1)*.06);x.font='italic '+(8+(j%3))+'px "Courier New",monospace';x.textAlign='left';x.textBaseline='top';x.globalAlpha=.85;x.fillText(s,0,0);x.restore()});
   x.globalAlpha=.6;x.lineWidth=.8;for(let k=0;k<4;k++){const a=X+8+r()*(w/2-16),b=Y+4+r()*(h/2-8);x.beginPath();x.moveTo(a,b);x.lineTo(a+6+r()*14,b+(r()-.5)*4);x.stroke()}x.globalAlpha=1})});
