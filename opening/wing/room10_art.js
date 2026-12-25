 // ---- lab-room (25 Dec) ---- Room 10's painted things, in the band under the old sheet (plan.js AH 2560): the chalkboard, the periodic table (as printed in 2006: 111 named,
 // the rest still Uub..Uuo), the safety posters, the pH chart and the Bunsen diagram, the bottles' labels, the stock ledger, the door signs, the cylinders' collars, Thackeray's cupboard
 {const chalk='"Chalkboard SE","Chalkboard","Bradley Hand","Segoe Print","Comic Sans MS",cursive',hand='"Bradley Hand","Segoe Print","Noteworthy","Comic Sans MS",cursive',sans='"Helvetica Neue",Helvetica,Arial,sans-serif';
  const F=(s,f,w='')=>x.font=w+' '+s+'px '+f,TX=(t,X,Y,s,col,f=sans,w='bold',al='center')=>{x.fillStyle=col;F(s,f,w);x.textAlign=al;x.fillText(t,X,Y);x.textAlign='center'};
  // the board: green slate, a day's chalk dust, the lesson, a flask drawn in chalk; erased ghosts of fourth period underneath
  on(A.r10board,(w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#24402f');g.addColorStop(.5,'#1e3a2a');g.addColorStop(1,'#1a3326');x.fillStyle=g;x.fillRect(0,0,w,h);
   for(let i=0;i<60;i++){x.strokeStyle='rgba(230,235,225,'+(.025+.035*r())+')';x.lineWidth=18+40*r();x.beginPath();const X=r()*w,Y=r()*h;x.moveTo(X,Y);x.bezierCurveTo(X+80*r()-40,Y-60*r(),X+160*r()-20,Y+60*r(),X+200*r()-100,Y+30*r()-15);x.stroke()}
   x.globalAlpha=.09;TX('Le Chatelier',220,330,40,'#e8efe4',chalk,'');TX('Kc = [C][D] / [A][B]',640,250,34,'#e8efe4',chalk,'');x.globalAlpha=1;
   const c=(t,X,Y,s,col='#eef2ea',al='left')=>{x.save();x.shadowColor='rgba(240,245,235,.45)';x.shadowBlur=2;TX(t,X,Y,s,col,chalk,'',al);x.restore()};
   c('Fri. Oct. 13',26,34,24);c('Period 7',w-26,34,24,'#eef2ea','right');c('TITRATION',w/2-120,70,46,'#f4f1d6','center');x.fillStyle='rgba(244,241,214,.8)';x.fillRect(w/2-250,92,262,3);
   c('NaOH  +  HCl  \u2192  NaCl  +  H\u2082O',40,150,32);c('moles = M \u00d7 V',40,204,30);c('M\u2081V\u2081 = M\u2082V\u2082',40,256,30);
   c('phenolphthalein:',40,316,26,'#f2d6e4');c('colorless \u2192 faint PINK',70,350,26,'#f2b8d2');c('If it is pink, you have gone too far.',40,404,22,'#eef2ea');c('As in life.',90,432,22,'#eef2ea');
   // the burette over the flask, in chalk
   x.strokeStyle='rgba(238,242,234,.85)';x.lineWidth=3;x.lineCap='round';const bx=w-210;x.beginPath();x.moveTo(bx,120);x.lineTo(bx,300);x.moveTo(bx+16,120);x.lineTo(bx+16,300);x.moveTo(bx,300);x.lineTo(bx+6,318);x.moveTo(bx+16,300);x.lineTo(bx+10,318);x.stroke();
   for(let i=0;i<9;i++){x.beginPath();x.moveTo(bx+16,140+i*18);x.lineTo(bx+(i%2?8:4),140+i*18);x.stroke()}x.beginPath();x.moveTo(bx-60,180);x.lineTo(bx,180);x.moveTo(bx-60,150);x.lineTo(bx-60,440);x.moveTo(bx-90,440);x.lineTo(bx+60,440);x.stroke();
   x.beginPath();x.moveTo(bx-6,350);x.lineTo(bx-6,376);x.lineTo(bx-46,432);x.lineTo(bx+62,432);x.lineTo(bx+22,376);x.lineTo(bx+22,350);x.stroke();x.fillStyle='rgba(242,184,210,.55)';x.beginPath();x.moveTo(bx-36,418);x.lineTo(bx+52,418);x.lineTo(bx+62,432);x.lineTo(bx-46,432);x.fill();
   c('Swirl. Don\u2019t stir.',w-420,470,22);c('Read the meniscus at eye level.',w-480,496-6,18);
   x.strokeStyle='rgba(238,242,234,.7)';x.lineWidth=2;x.strokeRect(w-300,20+28,0,0);x.strokeRect(500,296,250,74);c('HW: p. 214, Q 1\u20136',514,342,24);
   c('DO NOT ERASE',w-200,h-14,16,'#f4f1d6')});
  // the periodic table: a white chart, the blocks in pastel by family, symbol and number in every cell
  on(A.r10ptable,(w,h)=>{x.fillStyle='#f4f1e8';x.fillRect(0,0,w,h);TX('PERIODIC TABLE OF THE ELEMENTS',w/2,22,17,'#1c2c4a');
   const S='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Uub Uut Uuq Uup Uuh - Uuo'.split(' ');
   const pos=n=>{if(n===1)return [1,1];if(n===2)return [1,18];const P=[[3,10,2],[11,18,3],[19,36,4],[37,54,5],[55,86,6],[87,118,7]];for(const [a,b,p] of P)if(n>=a&&n<=b){let i=n-a;if(p<=3)return [p,i<2?i+1:i+11];if(p<=5)return [p,i+1];
      if(i<2)return [p,i+1];if(i<17)return [p+3.4,i+2];return [p,i-14]}};
   const fam=n=>[1].includes(n)?'#f2e6a8':[3,11,19,37,55,87].includes(n)?'#f4b9a8':[4,12,20,38,56,88].includes(n)?'#f7d6a4':[2,10,18,36,54,86,118].includes(n)?'#c9d9f2':[9,17,35,53,85].includes(n)?'#d8eec0':(n>=57&&n<=71)||(n>=89&&n<=103)?'#e8d0ea':[5,14,32,33,51,52,84].includes(n)?'#d6e6d2':[6,7,8,15,16,34].includes(n)?'#eef0b8':(n>=21&&n<=30)||(n>=39&&n<=48)||(n>=72&&n<=80)||(n>=104&&n<=112)?'#f3cdd2':'#dcdcdc';
   const cw=(w-24)/18,ch=(h-46)/10.6;for(let n=1;n<=118;n++){const [p,g]=pos(n),X=12+(g-1)*cw,Y=34+(p-1)*ch;x.fillStyle=fam(n);x.fillRect(X+1,Y+1,cw-2,ch-2);x.strokeStyle='#6a6a70';x.lineWidth=.8;x.strokeRect(X+1,Y+1,cw-2,ch-2);
    if(S[n-1]==='-')continue;TX(String(n),X+5,Y+9,7,'#3a3a44',sans,'','left');TX(S[n-1],X+cw/2,Y+ch*.66,S[n-1].length>2?10:14,'#15151c')}
   TX('Sargent-Welch \u00b7 2006',w-14,h-6,8,'#6a6a70',sans,'','right')});
  // safety posters: yellow goggles, the no-food rule, the green "know where" card
  on(A.r10safe1,(w,h)=>{x.fillStyle='#f3cf2e';x.fillRect(0,0,w,h);x.fillStyle='#14141a';x.fillRect(6,6,w-12,30);TX('CAUTION',w/2,28,20,'#f3cf2e');
   x.strokeStyle='#14141a';x.lineWidth=6;x.beginPath();x.ellipse(w/2-24,84,20,15,0,0,7);x.stroke();x.beginPath();x.ellipse(w/2+24,84,20,15,0,0,7);x.stroke();x.beginPath();x.moveTo(w/2-4,84);x.lineTo(w/2+4,84);x.moveTo(w/2-44,80);x.lineTo(w/2-58,72);x.moveTo(w/2+44,80);x.lineTo(w/2+58,72);x.stroke();
   TX('SAFETY',w/2,126,17,'#14141a');TX('GOGGLES',w/2,146,17,'#14141a');TX('MUST BE WORN',w/2,168,12,'#14141a')});
  on(A.r10safe2,(w,h)=>{x.fillStyle='#fbfaf4';x.fillRect(0,0,w,h);x.strokeStyle='#c4201a';x.lineWidth=9;x.beginPath();x.arc(w/2,70,42,0,7);x.stroke();x.fillStyle='#2a2a30';x.fillRect(w/2-14,52,26,34);x.fillRect(w/2+12,60,8,16);
   x.beginPath();x.moveTo(w/2-30,40);x.lineTo(w/2+30,100);x.stroke();TX('NO FOOD',w/2,138,18,'#c4201a');TX('OR DRINK',w/2,158,18,'#c4201a');TX('in the laboratory',w/2,176,10,'#2a2a30',sans,'')});
  on(A.r10safe3,(w,h)=>{x.fillStyle='#1f7a45';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(8,8,w-16,h-16);x.fillStyle='#1f7a45';x.fillRect(12,12,w-24,34);TX('KNOW WHERE',w/2,35,15,'#fff');
   ['EYEWASH','FIRE BLANKET','EXTINGUISHER','GAS SHUT-OFF','EXITS'].forEach((t,i)=>{x.fillStyle='#1f7a45';x.fillRect(20,62+i*22,10,10);TX(t,36,72+i*22,11,'#1d2a22',sans,'bold','left')})});
  // the pH chart: universal indicator, red to violet, with the household examples
  on(A.r10ph,(w,h)=>{x.fillStyle='#f6f3ea';x.fillRect(0,0,w,h);TX('THE pH SCALE',w/2,22,17,'#1c2c4a');const C=['#d1202a','#e2462a','#ef7c22','#f5a623','#f6cf1f','#d8e021','#9ccd3b','#4fb848','#21a389','#1d8fb8','#2167b4','#2f47a2','#4d3592','#622a86','#4a1f6e'];
   const cw=(w-20)/15;C.forEach((c,i)=>{x.fillStyle=c;x.fillRect(10+i*cw,36,cw,52);TX(String(i),10+i*cw+cw/2,68,16,i>4&&i<8?'#1b1b1b':'#fff')});
   [['battery acid',0],['lemon',2],['cola',3],['coffee',5],['water',7],['baking soda',9],['soap',10],['ammonia',11],['bleach',13]].forEach(([t,i],k)=>TX(t,10+i*cw+cw/2,104+(k%2)*16,10,'#2a2a30',sans,''));TX('ACID',30,h-8,11,'#d1202a');TX('ALKALI',w-36,h-8,11,'#4d3592')});
  // the Bunsen burner, labelled
  on(A.r10bunsen,(w,h)=>{x.fillStyle='#f6f3ea';x.fillRect(0,0,w,h);TX('THE BUNSEN',w/2,16,10,'#1c2c4a');TX('BURNER',w/2,28,10,'#1c2c4a');x.fillStyle='#8a8f96';x.fillRect(w/2-7,72,14,52);x.fillRect(w/2-24,122,48,8);
   x.fillStyle='#4a7fd8';x.beginPath();x.moveTo(w/2-7,72);x.quadraticCurveTo(w/2,30,w/2+7,72);x.fill();x.fillStyle='#9dd2ff';x.beginPath();x.moveTo(w/2-4,72);x.quadraticCurveTo(w/2,52,w/2+4,72);x.fill();
   TX('air hole',w/2+10,104,7,'#2a2a30',sans,'','left');TX('roaring',6,48,7,'#2a2a30',sans,'','left');x.fillStyle='#2a2a30';x.fillRect(w/2+4,100,5,6)});
  // bottles' labels: white, a coloured band, the name in the technician's capitals. All of them harmless
  {const L=['SODIUM CHLORIDE','COPPER SULFATE','DISTILLED WATER','UNIVERSAL IND.','PHENOLPHTHALEIN','IRON FILINGS','MAGNESIUM RIBBON','CALCIUM CARBONATE','CITRIC ACID','SODIUM BICARB.','POTASSIUM CHLOR.','STARCH SOLN.','LIMEWATER','ZINC GRANULES','SUCROSE','GLYCEROL',
     'BORAX','ALUM','IODINE SOLN.','VINEGAR (5%)','MILK OF MAGNESIA','SALT (ROCK)','SAND (WASHED)','CHALK','CORN STARCH','EPSOM SALT','FOOD DYE (RED)','FOOD DYE (BLUE)','COPPER WIRE','STEEL WOOL','pH BUFFER 7','PAPER CLIPS'],B=['#c4201a','#1f5fa8','#1f7a45','#e0a81c'];
   on(A.r10labels,(w,h)=>{const cw=w/8,chh=h/4;L.forEach((t,i)=>{const X=(i%8)*cw,Y=(i/8|0)*chh;x.fillStyle='#f6f3ea';x.fillRect(X+1,Y+1,cw-2,chh-2);x.fillStyle=B[i%4];x.fillRect(X+1,Y+1,cw-2,6);F(7,sans,'bold');x.fillStyle='#1d1d22';x.fillText(t,X+cw/2,Y+chh*.62,cw-6)})})}
  // the stock ledger, open: October 2006 in Thackeray's hand
  on(A.r10ledger,(w,h)=>{x.fillStyle='#efe6cc';x.fillRect(0,0,w,h);x.fillStyle='rgba(60,40,20,.25)';x.fillRect(w/2-1,0,2,h);for(let i=0;i<11;i++){x.fillStyle='rgba(70,110,170,.35)';x.fillRect(4,16+i*9.5,w-8,1)}x.fillStyle='rgba(180,40,40,.4)';x.fillRect(22,0,1,h);x.fillRect(w/2+20,0,1,h);
   [['2/10','CuSO\u2084 500 g \u2713'],['5/10','Mg ribbon \u2713'],['9/10','NaOH 0.1 M \u00d7 4'],['11/10','N\u2082O 10 lb \u2013 1'],['12/10','Phth. 100 ml']].forEach(([d,t],i)=>{TX(d,6,24+i*9.5*2,7,'#2a2a5a',hand,'','left');TX(t,26,24+i*9.5*2,7.5,'#2a2a5a',hand,'','left')});
   TX('Count them.',w/2+24,30,9,'#2a2a5a',hand,'','left');TX('\u2013 R.T.',w/2+40,46,9,'#2a2a5a',hand,'','left')});
  // the door signs
  on(A.r10prep,(w,h)=>{x.fillStyle='#f3f1ea';x.fillRect(0,0,w,h);x.fillStyle='#f3cf2e';x.fillRect(0,0,w,26);x.fillStyle='#14141a';for(let i=-2;i<14;i++){x.beginPath();x.moveTo(i*16,26);x.lineTo(i*16+10,26);x.lineTo(i*16+26,0);x.lineTo(i*16+16,0);x.fill()}
   TX('PREPARATION ROOM',w/2,50,15,'#14141a');TX('STAFF ONLY \u00b7 NO STUDENTS',w/2,72,10,'#c4201a')});
  on(A.r10store,(w,h)=>{x.fillStyle='#f3f1ea';x.fillRect(0,0,w,h);x.strokeStyle='#14141a';x.lineWidth=4;x.strokeRect(4,4,w-8,h-8);TX('CHEMICAL STORE',w/2,38,16,'#14141a');TX('KEEP DOOR CLOSED',w/2,62,10,'#c4201a')});
  // the cylinders' collars
  for(const [q,t,bg,fg] of [[A.r10n2o,'NITROUS OXIDE N\u2082O','#2a5cb8','#fff'],[A.r10n2,'NITROGEN','#3a3a40','#fff'],[A.r10co2,'CARBON DIOXIDE','#9aa0a8','#14141a']])on(q,(w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle='#f3f1ea';x.fillRect(0,h*.28,w,h*.44);F(11,sans,'bold');x.fillStyle='#14141a';x.fillText(t,w/2,h/2+1,w-6)});
  // Thackeray's cupboard: his label, and Theo's under it
  on(A.r10cup,(w,h)=>{x.fillStyle='#f6f3ea';x.fillRect(0,0,w,h);x.strokeStyle='#14141a';x.lineWidth=2;x.strokeRect(3,3,w-6,h-6);TX('DO NOT',w/2,38,28,'#14141a',sans,'bold');TX('DO.',w/2+18,76,24,'#1f3ea8',hand,'')});
  // the answer sheet on his desk (Monday's quiz), and the key tag
  on(A.r10sheet,(w,h)=>{x.fillStyle='#fbfaf4';x.fillRect(0,0,w,h);TX('QUIZ \u00b7 Mon. Oct. 16 \u00b7 KEY',w/2,14,8,'#14141a');for(let i=0;i<8;i++){TX((i+1)+'.',10,32+i*14,8,'#14141a',sans,'','left');TX(['0.125 M','25.0 mL','pink','2.5 \u00d7 10\u207b\u00b3','NaCl','H\u2082O','neutral','0.10 M'][i],26,32+i*14,9,'#b8201a',hand,'','left')}});
 }
