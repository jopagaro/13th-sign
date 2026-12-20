const wait=ms=>new Promise(r=>setTimeout(r,ms));
await e("Sign13.mission.start('friday','leaving');Sign13.flag('dlg.leaving',1);Sign13.save();Sign13.go();true");
for(let i=0;i<100;i++){
 await wait(130);
 const r=await e('window.ready===true&&Sign13.state.step==="leaving"');
 if(r)break;
 if(i===99)throw Error('Continue did not reach Marlowe Street');
}
const state=await e("[active.name,stp(),Sign13.flag('dlg.leaving'),director.talked,Sign13.mission.objective(),GL.getError()]");
console.log(state);
if(state[0]!=='street'||!state[3]||state[4]!=='Get in the Porsche'||state[5])throw Error('The saved exit lost state');
await c('Page.navigate',{url:'about:blank'});
