 else if(k==50){float r=floor((uv.x+.5)/256.),g=uv.x-r*256.,vr=floor((uv.y+.5)/65536.),t=uv.y-vr*65536.,b=floor((t+.5)/256.);int kd=int(t-b*256.+.5);vec3 c=vec3(r,g,b)/255.;base=c;gloss=.12;sh=24.;
  bool gold=c.r>.6&&c.g>.35&&c.g<.5&&c.b<.3,seat=c.r>.45&&c.r<.56&&c.g<.3;
  if(kd==1){gloss=.35;}else if(kd==2){base=mix(base,vec3(.45),.3);gloss=1.1;sh=60.;refl=.35;}else if(kd==3){gloss=.6;sh=45.;refl=.12;}
  else if(kd==4){base=vr<.5?vec3(.015,.07,.52):vr<1.5?vec3(.62,.64,.68):vec3(.46,.014,.02);   // Gemma's blue, Theo's silver, Marcus's red (the one Eli rides in Gemini)
 gloss=1.5;sh=110.;refl=.45;}
  else if(kd==5){base=vec3(.012,.016,.03);gloss=1.4;sh=120.;refl=.6;}
  else if(kd==6){base=vec3(.25,.01,.01);emit=vec3(.5,.02,.01)*.35;gloss=1.;sh=60.;refl=.2;}
  else if(kd==7){base=vec3(.5,.5,.46);gloss=1.5;sh=90.;refl=.8;}
  if(gold){base=vr<.5?vec3(.5,.52,.56):vr<1.5?vec3(.42,.25,.08):vec3(.05,.05,.055);gloss=.9;sh=50.;refl=.2;}
  if(seat&&kd==0){base=vec3(.03,.03,.035);gloss=.3;}}
 else if(k==51){base=vec3(.018,.018,.02)*(.8+.4*vn(q*90.));gloss=.25;sh=14.;}
