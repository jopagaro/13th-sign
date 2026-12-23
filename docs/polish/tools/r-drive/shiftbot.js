// r-drive: a manual driver for the pilots (mkpilots.py manual). Takes the pilot's keys, marks them manual and works the gears: up at the
// shift light (car 7120 rpm, bike BK.shiftUp-150), down when the gear below has room (car under 6500, bike under BK.shiftUp-1600).
GEARBOX.set(true);r.pre=1;r.rpm=5600;if(r.p){r.p.pre=1;r.p.rpm=BIKE.BK.launch+200}
var MBW=0,MBOT=(S,a)=>{const A={...a,manual:1},B=S.p&&BIKE.BK,n=S.p?6:5,g=S.gear,E=GEARBOX.spec('e911');
 const rp=k=>S.p?S.p.v/B.rw*B.ratios[k-1]*60/(2*Math.PI):GEARBOX.rpmAt(E,S.v,k),up=S.p?B.shiftUp-150:7120,down=S.p?B.shiftUp-1600:6500;
 if(MBW>0){MBW--;return A}
 if(g<n&&rp(g)>=up&&a.gas){A.up=1;MBW=24}else if(g>1&&rp(g-1)<down){A.down=1;MBW=24}
 S.shiftLog=[S.ups||0,S.perfect||0,S.downs||0,S.hotN||0];return A};
