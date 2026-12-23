await sleep(1000);
log(await e(`Object.keys(scenes).map(n=>n+':'+typeof scenes[n].scene).join('  ')`));
