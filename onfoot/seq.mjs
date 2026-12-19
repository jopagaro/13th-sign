// plays a scripted list of demo.shot steps and saves the frames: SEQ=[{o:{...shot options},n:repeats,until:'js',name,log:1}]. A step with o.nodraw only runs the simulation.
for(let i=0;i<300&&!await e('window.ready');i++)await new Promise(r=>setTimeout(r,100));
const seq=JSON.parse(process.env.SEQ),drop=['x','y','h','v','key','crouch','job','yaw','pitch'];let k=0;const base=JSON.parse(process.env.BASE||'{}');
for(const st of seq){const L=[];for(let i=0;i<(st.n||1);i++){const o={steps:2,move:1,keep:1,auto:1,hud:1,...base,...st.o};if(i)for(const d of drop)delete o[d];
  const a=await e('demo.shot('+JSON.stringify(o)+')');if(a)writeFileSync(process.env.OUT+'/f'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(a,'base64'));
  if(st.log)L.push(await e(st.log));if(st.until&&await e(st.until))break}
 console.log(k,st.name||'',JSON.stringify(await e('demo.info()')),st.log?JSON.stringify(L):'')}
