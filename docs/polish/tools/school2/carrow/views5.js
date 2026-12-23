log('nh',await e('JSON.stringify({c:director.carrow})').catch(x=>String(x)));
for(const v of [
 ['nh-corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['nh-commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['nh-portraits','hall',[-.6,13,1.7],[1.8,13,1.85],.9],
 ['nh-win','hall',[-.9,11,1.75],[-4,11.3,1.35],.8],
])await free(v[0],v[1],v[2],v[3],v[4]||1.0);
