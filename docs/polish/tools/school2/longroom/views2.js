for(const v of [
 ['b-hall-east','wing',[-15.5,25.3,6.6],[6,25.3,6.4],1.15],
 ['b-north-fire','wing',[-8.8,23.5,6.4],[-8.8,30,7.4],1.25],
 ['b-boards','wing',[-3.8,27.2,6.9],[-0.5,30.1,8.6],1.0],
 ['b-dais','wing',[-1.5,27.5,6.6],[7.5,24,6.2],1.1],
 ['b-roof','wing',[-6,25.3,6.0],[-3,25.3,15],1.25],
])await free(v[0],...v.slice(1));
log(await e('String(window.ready)'));
