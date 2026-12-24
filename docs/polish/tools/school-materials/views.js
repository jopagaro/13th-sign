// school-materials' fixed cameras (Friday 3:30 PM, hall step). PFX = 'b-' before, 'a-' after. ONLY optional list of names.
const PFX=globalThis.PFX||(typeof TAG!=='undefined'?TAG:'x-');
const V=[
 ['kitchen-wall','yard',[-13.2,34.6,1.6],[-17.5,37,2.1],1.0],
 ['kitchen-roof','yard',[-1,32,1.7],[-15,40.5,6.2],1.05],
 ['court-setts','yard',[-8,32.2,1.65],[-12.5,35.6,0],1.05],
 ['lane-arch','yard',[-27,50,1.7],[-38,50.5,3.0],1.0],
 ['lane-wall','yard',[-12,50.2,1.6],[-3,53.4,1.4],1.0],
 ['nw-block','yard',[-16,34,1.7],[-22.5,27,4.2],1.05],
 ['roof-air','yard',[-3,32.5,9.5],[-16,41,6.5],1.0],
 ['whitcombe-mid','yard',[-45,8,2],[-61,1,4],1.0],
 ['whitcombe-porch','yard',[-54.5,-2.5,1.7],[-60.5,2.5,2.6],1.0],
 ['whitcombe-corner','yard',[-56,-15.5,1.7],[-61,-11,4.5],1.0],
 ['founder-plinth','yard',[52.4,-7.6,1.5],[49,-5.8,1.4],.9],
 ['east-front','yard',[45,-15,1.7],[38.5,-9,4.5],1.0],
 ['service-yard','yard',[-42,38,1.7],[-58,45,2.2],1.0],
 ['athletic-front','yard',[-35,-46.5,1.7],[-40.5,-52,3.2],1.0],
 ['side-door','yard',[-11,-43.5,1.6],[-15,-42.1,1.4],1.0],
 ['in-longroom','wing',[-15.5,25.3,6.6],[6,25.3,6.4],1.15],
 ['in-longroom-panel','wing',[-6,26.5,6.6],[-8.8,30,7.2],1.05],
 ['in-gym','wing',[-42,-51.2,1.7],[-66,-60,2.5],1.15],
 ['in-changing','wing',[-48,-41.5,1.6],[-56,-48,1.2],1.15],
 ['in-store','wing',[-60.1,-43.5,1.6],[-68,-48,1.0],1.15],
];
const ON=typeof ONLY!=='undefined'?ONLY:null;
for(const v of V)if(!ON||ON.includes(v[0]))await free(PFX+v[0],...v.slice(1));
log(await e('String(window.ready)'));
