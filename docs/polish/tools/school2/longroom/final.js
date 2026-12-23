for(const v of [
 ['after-hall-east','wing',[-15.5,25.3,6.6],[6,25.3,6.4],1.15],
 ['after-hall-west','wing',[4.5,24.0,6.7],[-21,26,8.4],1.15],
 ['after-fire','wing',[-8.8,24.2,6.2],[-8.8,30,7.2],1.15],
 ['after-dais','wing',[-1.5,27.5,6.6],[7.5,24,6.2],1.1],
 ['after-screen','wing',[-6,25.3,6.4],[-19,25.3,7.4],1.0],
 ['after-roof','wing',[-6,25.3,6.0],[-3,25.3,15],1.25],
 ['after-oriel','wing',[3.8,28.2,6.3],[6.4,31.9,7.6],1.1],
 ['after-stair','wing',[-17.8,24.6,3.6],[-21,28.5,2.2],1.2],
 ['after-yard-west','yard',[-19.5,17.5,1.7],[-20.6,23.6,1.8],1.0],
])await free(v[0],...v.slice(1));
log(await e('String(window.ready)'));
