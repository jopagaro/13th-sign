// Each page's own campus transform (docs/CAMPUS.md frame: x east, y north, metres from the quad's armillary), the stretch of road to trace, and marks.
const KU='p=>[-1-p[0],-65-p[1]]';
const REG=(AT,HD)=>`p=>{const o=${AT}(0),h=${HD}(0),E=[Math.sin(h),Math.cos(h)],N=[-Math.cos(h),Math.sin(h)],d=[p[0]-o[0],p[1]-o[1]];return [74.5+d[0]*E[0]+d[1]*E[1],-5.8+d[0]*N[0]+d[1]*N[1]]}`;
const TC='p=>toCampus(p[0],p[1])';
module.exports={
 'keep-up':{C:KU,R:[[-20,760]],marks:{lodge:'C(at(-8))',laneL:'C(at(A.gate,-7.6))',laneR:'C(at(A.gate,7.6))',z0:'at(0)[2]',zGate:'at(A.gate)[2]',summit:'C(at(545))'}},
 'libra':{C:KU,R:[[-60,760]],marks:{start:'C(at(roadStart))',z0:'at(0)[2]'}},
 'regents':{C:REG('at','heading'),R:[[-156,1100]],marks:{pierL:'C(at(A.gate,-8.1))',pierR:'C(at(A.gate,8.1))',zGate:'at(A.gate)[2]',zEnd:'at(A.fin)[2]',s0:'C(at(0))',stub:'FORK.map(C)',gore:'C(GATES.gore(FORK,d=>at(FORK0+d)))'}},
 'rivalry':{C:REG('at0','heading0'),R:[[3600,4500]],marks:{pierL:'C(at0(356,-8.1))',pierR:'C(at0(356,8.1))',gate:'C(at(M.gate))',stub:'FORK.map(C)',gore:'C(GATES.gore(FORK,d=>at0(FORK0+d)))'}},
 'sagittarius':{C:TC,R:[[7700,9960]],marks:{gate:'C(at(SG.gates))',fork:'C(at(SG.fork))',climb:'C(at(SG.climb))',z:'CAMPUS.z',zBay:'height(SG.bay)',stub:'SGFORK.map(C)',gore:'C(GATES.gore(SGFORK,d=>at(9200-d)))'}},
 'capricorn':{C:`p=>{const o=AP(M.gate),h=heading(roadStart),E=[Math.sin(h),Math.cos(h)],N=[-Math.cos(h),Math.sin(h)],d=[p[0]-o[0],p[1]-o[1]];return [430.5+d[0]*E[0]+d[1]*E[1],-5.8+d[0]*N[0]+d[1]*N[1]]}`,R:[[-4330,-2800]],marks:{gate:'C(at(M.gate))',fork:'C(at(M.fork))',z:'height(M.gate)',stub:'FORKL.map(C)',gore:'C(GATES.gore(FORKL,d=>at(M.fork-22+d)))'}},
 'going-home':{C:TC,R:[[6300,7420]],marks:{lodge:'C(at(M.lodge))',gate:'C(at(M.gate))'}},
 'virgo':{C:TC,R:[[6300,7420]],marks:{lodge:'C(at(M.lodge))',gate:'C(at(M.gate))'}},
 'pisces':{C:TC,R:[[4900,5900]],marks:{lodge:'C(at(M.lodge))',gate:'C(at(M.gate))'}},
};
