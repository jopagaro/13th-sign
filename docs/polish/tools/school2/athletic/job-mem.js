await sleep(4000);
log(await e(`JSON.stringify({heapMB:Math.round(performance.memory.usedJSHeapSize/1e6),step:Sign13.mission.step().id})`));
