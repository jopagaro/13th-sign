const TAG='fs-latefc';await sleep(2500);
log(await e(`JSON.stringify({cam:active.scene.cam,p:[active.scene.player.x,active.scene.player.y,active.scene.player.h],eye:active.eye||null})`));
await snap(TAG+'-00-default');await sleep(2500);await snap(TAG+'-01-later');
log(await e(`JSON.stringify({cam:active.scene.cam,eye:active.eye||null})`));
