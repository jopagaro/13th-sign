// ---------- puts the road together ----------
function buildRoad(){
 const {q,put,group}=K;
 // the carriageway, cut across into strips so lamp pools fall on it; co.g marks a crosswalk, co.b an open junction
 for(let s=-48;s<roadEnd-8;s+=2){
  if(s%64===0)put();
  const b=s+2,w0=paved(s),w1=paved(b),N=s<A.t2b+20?6:8,flag=[1,s>6600&&walkAt(s+1)?1:0,s>6600&&crossAt(s+1)?1:0];
  for(let i=0;i<N;i++){const f=-1+2*i/N,g=-1+2*(i+1)/N;K.q4(at(s,f*w0),at(s,g*w0),at(b,g*w1),at(b,f*w1),[f*w0,s],[g*w0,s],[g*w1,b],[f*w1,b],flag,1)}
 }
 put();
 buildPass();
 if(typeof buildTunnels==='function')buildTunnels();
 if(typeof buildBridge==='function')buildBridge();
 if(typeof buildCity==='function')buildCity();
 sceneInfo=K.done();chunks=sceneInfo.chunks;buildHalos(sceneInfo.glows)
}
