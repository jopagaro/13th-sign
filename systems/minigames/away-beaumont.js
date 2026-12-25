// ---------- The last Cabernet's payoff at the Beaumonts' (activities-away, 24 Dec 2026, round 2; spec §4 #10, ./away-taurus.js) ----------
// Appended to the Beaumont page's code after beaumont.js (beaumont/build.py), so story.js's OPTIONAL, nearGuest, talk, who, step, S are in reach.
// Saturday 8 PM, step `libra` (before dinner): if Eli has the Sterling '03 Grant gave him at the vineyard (inv 'sterling-03'), Mr. Beaumont in
// the salon is one more of the guests he may go up to (E, as the others): he gives him the bottle and play-err-grapes-pay plays
// (MR. BEAUMONT: "Sterling '03. Grant's father won't sell me any. I've asked. At funerals."). The bottle leaves the pocket, grapes.given is set.
// Optional, like Mrs. Aldrich or Mr. Walsh: nothing in the evening waits for it and nothing in it changes.
{const ID='play-err-grapes-pay',ITEM='sterling-03';
 const inv=()=>{try{return Object.assign({},S.flag('inv')||{})}catch(e){return {}}};
 const has=()=>(inv()[ITEM]||0)>0&&!S.flag('grapes.given');
 if(typeof OPTIONAL!=='undefined'&&Array.isArray(OPTIONAL)&&((window.Sign13Data||{}).dialogue||{})[ID]){
  OPTIONAL.push({id:ID,p:'philippe',name:'Mr. Beaumont',at:'libra'});
  // only with the bottle on him (his entry is last: when it is the one found, nobody else is near)
  const ng0=nearGuest;nearGuest=function(){const g=ng0.apply(this,arguments);return g&&g.id===ID&&!has()?null:g};
  const t0=talk;talk=async function(id){const had=id===ID&&has();const r=await t0.apply(this,arguments);
   if(had){const o=inv();o[ITEM]=Math.max(0,(o[ITEM]||0)-1);if(!o[ITEM])delete o[ITEM];S.flag('inv',o);S.flag('grapes.given',1);try{S.save()}catch(e){}}
   return r}}}
