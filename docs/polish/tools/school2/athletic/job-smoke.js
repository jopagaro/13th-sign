await sleep(3000);
log(await e(`JSON.stringify({sc:Object.keys(scenes).map(n=>n+':'+typeof scenes[n].scene),step:Sign13.mission.step()&&Sign13.mission.step().id,ath:!!doorways.find(d=>d.name==='athletic')})`));
