const hide2=`for(const el of document.querySelectorAll('body *'))if(/^(goal|eye|place|hint|dlg|bubble)/i.test(el.id||'')||/dlg|bubble|say|hint|goal/i.test(el.className||''))el.style.visibility='hidden';0`;
for(const v of [
 ['corridor','hall',[.3,9,1.6],[0,30,1.4]],
 ['corridor-back','hall',[0,38,1.6],[0,10,1.3]],
 ['fitz-end','hall',[.4,27,1.6],[-1.2,38,1.2]],
 ['console','hall',[1.2,22.2,1.6],[-1.8,25.6,1.3],.9],
 ['commonroom','hall',[.6,22,1.6],[6,27,1.0]],
 ['commonroom-fire','hall',[2.4,23,1.7],[7,25.5,1.3]],
 ['commonroom-books','hall',[5.2,27.6,1.6],[3.6,21,1.2]],
 ['commonroom-chest','hall',[4.6,22.3,1.6],[4.2,29,1.2]],
 ['coffee','hall',[3.2,24.3,1.5],[4.4,25,.4],.9],
 ['portrait','hall',[-.6,13,1.7],[1.8,13,1.85],.9],
 ['nearend','hall',[0,8,1.6],[0,0,1.6]],
 ['landing','hall',[-1.2,.6,1.65],[-6,5.5,.8]],
 ['lobby','hall',[-6.35,-11,-1.45],[-6.35,-2,-1.9]],
 ['lobby-back','hall',[-6,-3,-1.45],[-6,-12,-1.6]],
 ['floor','hall',[0,14,1.7],[0,18,0],.9],
])await free(v[0],v[1],v[2],v[3],v[4]||1.0);
log(await info());
