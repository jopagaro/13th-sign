const NEED=["wing"];
const PFX=globalThis.PFX||"";
for(const v of [
 ['ath-changing','wing',[-48,-41.5,1.6],[-56,-48,1.2],1.15],
 ['ath-lockers','wing',[-51.5,-47.8,1.6],[-47.2,-42.6,1.4],1.1],
 ['ath-island','wing',[-48.0,-48.8,1.6],[-52.0,-44.6,1.3],1.1],
 ['ath-pegs','wing',[-50.5,-47.0,1.5],[-45.4,-47.2,1.0],1.0],
 ['ath-bags','wing',[-52.6,-43.2,1.5],[-54.2,-41.2,.4],1.0],
 ['ath-store','wing',[-60.1,-43.5,1.6],[-68,-48,1.0],1.15],
])await free(PFX+v[0],...v.slice(1));
