# transitions fork: the end of A played (talk advanced, the player moved to where the step asks), for SU1 and SA3. bash ends.sh <ID> <out prefix>
H="$(cd "$(dirname "$0")" && pwd)"
case "$1" in
SU1) EVERY=400 node "$H/cap.mjs" opening/The-13th-Sign-Opening.html sunday sun-car-park "$2" "(()=>{const S=Sign13,Y=at('yard'),p=Y.player,f=k=>S.flag('dlg.'+k);if(S.dialogue.active){S.input.inject('advance');return}if(!f('sun-keys-back')||S.cutscene.active)return;const V=Sunday.VERA;if(!f('sun-vera-steps')&&V&&!V.gone){Object.assign(p,{x:V.x+1.2,y:V.y+1.2});return}if(Y.CAR&&Y.CAR.state==='idle'&&!window.__in){window.__in=1;Object.assign(p,{x:-10.7,y:-46.6,h:Math.PI});Y.state='enter';Y.CAR.getIn(p)}return 'car '+(Y.CAR&&Y.CAR.state)+' '+(Sunday.driving&&Sunday.driving.t.toFixed(0))})()" 500;;
SA3) node "$H/cap.mjs" routes/cancer/The-13th-Sign-Cancer.html saturday cancer-after "$2" "(()=>{const S=Sign13;if(S.dialogue.active){S.input.inject('advance');return}if(window.__k||W.busy||W.talking||W.outing)return;if(W.beat==='sleep'){window.__k=1;beat('leave-talk').then(()=>beat('away'))}else if(W.beat==='go'){window.__k=1;beat('away')}})()" 300;;
esac
