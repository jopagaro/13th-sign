await c('Runtime.enable');
const msgs=[];
log(await e(`Object.keys(scenes).map(n=>n+':'+typeof scenes[n].scene+':'+Object.keys(scenes[n]).join('|')).join('  ')`));
log(await e(`(window.__s13err||'')+''`));
await e(`location.reload()`).catch(()=>0);
