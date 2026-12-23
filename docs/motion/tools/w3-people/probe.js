// w3-people probe, put in every page: per-frame Eli state (page player, steer.js, motion.js actor, shoes) and optionally everyone else
window.__eliRow=all=>{const p=player,A=p.actor||(typeof ELI!=="undefined"&&ELI.actor),s=p._steer||{},r=v=>v==null?null:+(+v).toFixed(4);
 const o={x:r(p.x),y:r(p.y),z:r(p.z),h:r(p.h),v:r(p.v),vx:r(p.vx),vy:r(p.vy),st:typeof state!=='undefined'?state:'',busy:typeof busy==='function'?+!!busy():-1,
  so:r(s.om),sst:s.stair|0,sw:s.want==null?null:r(s.want),cy:typeof camYaw!=='undefined'?r(camYaw):null};
 if(A&&A.F){o.av=r(A.v);o.mv=r(A.mv);o.ph=r(A.ph);o.w=A.w.map(r);o.dr=r(A.drop);o.sl=r(A.slope);o.stw=(A.st||[0,0]).map(r);o.bl=r(A.bl);o.base=A.base;o.lay=A.lay.length;
  o.F=A.F.map(f=>[f.on|0,r(f.r),f.s?1:0,f.at?r(f.at[1][0]):null,f.at?r(f.at[1][1]):null,r(f.y),r(f.g)]);
  const P=A.P;o.pel=A.toWorld([P[0],P[1],P[2]]).map(r);o.ft=[34+2,38+2].map(i=>A.toWorld([P[i*3],P[i*3+1],P[i*3+2]]).map(r))}
 if(all&&typeof chars!=='undefined')o.all=chars.filter(c=>c!==p&&!c.off).map(c=>[c.name||c.who||'',r(c.x),r(c.y),r(c.z||0),r(c.h),c.seated?1:0,c.clip]);
 return o};
1
