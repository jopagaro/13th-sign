// motion-eli: "before" on an after-build: the road's own clips and walker (EMO off), and the walk camera's old instant pull-in
(()=>{if(typeof EMO!=='undefined'&&EMO.set)EMO.set(false);
 window.camEase=function(e,d,D){W.camD=W.camD===undefined||D<W.camD?D:W.camD+(D-W.camD)*camK(2.14,1);return W.camD};
 try{camEase=window.camEase}catch(e){}return 1})()
