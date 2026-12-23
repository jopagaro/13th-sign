for(const v of [
 ['before-yard-north-range','yard',[-6,2,1.7],[-6,22,7.5],1.1],
 ['before-yard-cloister-west','yard',[-19.5,17.5,1.7],[-20.6,23.6,1.8],1.0],
 ['before-loft-west-wall','wing',[12.5,25.5,6.6],[8.8,27.2,6.0],1.1],
])await free(v[0],...v.slice(1));
