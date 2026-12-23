const TAG='regents2';
const key=async(code,k)=>{await c('Input.dispatchKeyEvent',{type:'rawKeyDown',code,key:k,windowsVirtualKeyCode:32});await sleep(80);await c('Input.dispatchKeyEvent',{type:'keyUp',code,key:k,windowsVirtualKeyCode:32})};
for(let i=0;i<14;i++){await sleep(1500);await snap(TAG+'-intro-'+String(i).padStart(2,'0'));if(i===1)await key('Space',' ')}
