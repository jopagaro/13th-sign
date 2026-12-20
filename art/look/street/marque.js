 // The two backlit window panels chart a flight over the bay.
 at(TX.chart,(w,h)=>{
  const cream='#edd298',ink='#0a1323';
  const g=x.createLinearGradient(0,0,0,h);
  g.addColorStop(0,ink);g.addColorStop(.67,'#173d65');g.addColorStop(1,'#131c32');
  x.fillStyle=g;x.fillRect(0,0,w,h);
  x.save();x.translate(212,198);
  x.lineWidth=1.75;x.strokeStyle='#587697';
  for(let r of [55,80,123,149,155,172,193,237]){
   x.beginPath();x.arc(0,0,r,0,7);x.stroke()
  }
  for(let j=0;j<72;j++){
   x.rotate(Math.PI/36);x.fillStyle=j%6?'#98a4ad':cream;x.fillRect(-.95,157,1.9,j%6?6:13)
  }
  x.rotate(-.42);
  x.strokeStyle=cream;x.lineWidth=2;x.beginPath();x.ellipse(0,0,257,51,0,0,7);x.stroke();
  for(let i=0;i<105;i++){
   const u=210*Math.sin(171*i+3),v=196*Math.sin(67*i-23);
   x.fillStyle=i%3?'#6889b5':cream;x.fillRect(u,v,1+i%3,1+i%3)
  }
  x.fillStyle=cream;
  for(let j=0;j<8;j++){
   x.rotate(Math.PI/4);x.beginPath();x.moveTo(-9,0);x.lineTo(0,j%2?112:48);x.lineTo(9,0);x.fill()
  }
  x.fillStyle=ink;x.beginPath();x.arc(0,0,26,0,7);x.fill();x.restore();
  x.fillStyle=cream;serif(18);x.fillText('XIII',212,199);
 });
