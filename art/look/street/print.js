 at(TX.painting,(w,h)=>{
  const ink='#101930',paper='#e1c59c',red='#b93a24',blue='#29546a';
  const bar=(c,a,b,u,v)=>{x.fillStyle=c;x.fillRect(a,b,u,v)};
  const shape=(c,points)=>{x.fillStyle=c;x.beginPath();for(const [u,v] of points)x.lineTo(u,v);x.fill()};
  bar(ink,0,0,w,h);bar(paper,12,12,360,360);bar(blue,27,27,330,273);
  x.save();x.beginPath();x.rect(27,27,330,273);x.clip();
  x.fillStyle=red;x.beginPath();x.arc(240,130,88,0,7);x.fill();
  shape(ink,[[20,175],[68,168],[95,157],[121,168],[161,167],[182,179],[218,175],[246,180],[296,149],[365,161],[365,209],[20,217]]);
  bar(paper,24,198,338,100);
  for(let i=0;i<20;i++)bar(i%4===2?red:blue,192+52*Math.sin(i*22),207+i*5,39+i*1.6,2);
  shape(ink,[[27,236],[357,186],[357,191],[27,256]]);
  for(const [a,b,s] of [[281,128,.41],[119,48,1]]){
   x.save();x.translate(a,b);x.scale(s,s);
   for(const u of [0,35])shape(ink,[[u,0],[u+10,0],[u+14,215],[u-4,215]]);
   for(const v of [11,48,91,133])bar(ink,4,v,39,9);
   x.restore();
  }
  for(const [u,v,end,bend] of [[-80,118,119,104],[160,57,288,158],[299,133,443,176]]){
   x.strokeStyle=ink;x.lineWidth=4;x.beginPath();x.moveTo(u,v);x.quadraticCurveTo((end+u)*.5,bend+83,end,end===119?52:137);x.stroke();
  }
  shape(ink,[[20,248],[75,242],[116,271],[166,273],[213,310],[20,310]]);
  x.restore();x.fillStyle=ink;sans(30,'bold');x.fillText('PORT AURELIA',192,329,314);
  sans(11,'bold');spaced('LONG PIER    /    06',192,352,4);
 });
