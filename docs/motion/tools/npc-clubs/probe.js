// injected by the jobs: where someone's soles are (Foot and Toe joints, in the room) and what their legs are doing; P is the page's pose call
window.__P=window.__P||(k=>(typeof poseOf==='function'?poseOf:setPose)(k));
window.__soles=k=>{const S=CROWD[k.model],I=S.info;__P(k);const P=S.pose,a=Math.PI-k.h,ca=Math.cos(a),sa=Math.sin(a),sc=SC*(k.tall||1),o=[];
 for(const s of ['L','R']){let lo=[0,0,9];for(const n of ['Foot.'+s,'Toe.'+s]){const b=I.bone_names.indexOf(n),j=I.bind[b],q=b*12,px=P[q]*j[0]+P[q+1]*j[1]+P[q+2]*j[2]+P[q+3]-S.cx,py=P[q+4]*j[0]+P[q+5]*j[1]+P[q+6]*j[2]+P[q+7],pz=P[q+8]*j[0]+P[q+9]*j[1]+P[q+10]*j[2]+P[q+11]+S.oz;
  const w=[k.x+sc*(ca*px-sa*py),k.y+sc*(sa*px+ca*py),(k.z||0)+sc*pz-(n[0]==='F'?.06:0)];if(n[0]==='T'){lo=[(lo[0]+w[0])/2,(lo[1]+w[1])/2,Math.min(lo[2],w[2])]}else lo=w}o.push(...lo.map(v=>+v.toFixed(4)))}return o};
window.__row=k=>[+k.x.toFixed(4),+k.y.toFixed(4),+k.h.toFixed(4),+(k.v||0).toFixed(3),k.clip,+(k.w[1]+k.w[2]).toFixed(3),+(k.ph%1).toFixed(3),...__soles(k)];
1
