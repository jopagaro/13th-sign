log('nl',await e('JSON.stringify(scenes.hall.scene.ENV.carrowNL())').catch(x=>String(x)));
const ex=[
 ['decanter','hall',[-.6,24.0,1.45],[-1.5,24.5,.95],.7],
 ['gramophone','hall',[3.2,27.4,1.5],[2.2,28.7,.95],.8],
 ['racquet','hall',[.2,31.8,1.3],[-1.8,33.3,.45],.8],
 ['seat','hall',[-.6,16.2,1.5],[-2.1,17.4,.4],.8],
 ['prints','hall',[1.2,13.6,1.7],[-1.8,14.2,1.8],1.0],
 ['bigpic','hall',[1.0,7.0,1.7],[-1.8,8.8,1.9],1.0],
 ['farcommode','hall',[-.6,36.8,1.65],[1.8,38.6,1.7],.9],
];
for(const v of ex)await free(v[0],v[1],v[2],v[3],v[4]);
