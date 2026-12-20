 if(painted){
    bool flesh=k==1||k==5;
    // A stable three-value light ramp, with a cool shadow and a narrow warm cheek plane.
    vec3 key=normalize(vec3(-.84,.59,.63));
    float t=dot(N,key);
    float mid=smoothstep(-.36,-.12,t);
    float light=smoothstep(.36,.56,t);
    vec3 hue=mix(vec3(.67,.71,.88),vec3(.89,.88,.94),mid);
    hue=mix(hue,vec3(1.16,1.07,.98),light);
    vec3 fill=am*.98+d*.74;
    float direct=dot(N,sunD);
    float band=.26*smoothstep(-.15,.10,direct)+.62*smoothstep(.27,.58,direct);
    vec3 sunLit=sunC*su*band;
    vec3 cloth=base;
    if(k==6){
      float stripe=rest.x*820.;
      cloth=sweater*(.88+.11*sin(stripe)*(1.-smoothstep(.8,3.,fwidth(stripe))));
    }
    if(flesh){
      cloth=clamp((base-.42)*1.13+.42,0.,1.)*vec3(1.04,.997,.955);
      fill+=vec3(.085,.057,.049)+vec3(.18,.115,.085)*light;
      sunLit*=.67;
    }
    if(k==6){
      float shoulder=.22+.78*smoothstep(-.3,.76,N.z);
      cloth+=vec3(.013,.026,.078)*shoulder;
    }
    vec3 lit=cloth*(fill*hue+sunLit);
    // Keep contours on the shadow side. A single warm edge comes from the windows.
    float edge=smoothstep(.14,.78,rim);
    float glint=smoothstep(.27,.68,dot(N,sunD));
    lit+=gloss*sp*(k==2?.32:.6)+vec3(.27,.20,.115)*glint*edge*(.7+su);
    lit+=vec3(.03,.051,.09)*edge*(1.-glint)*smoothstep(.1,.78,N.z);
    lit*=1.-edge*(1.-glint)*(flesh?.22:.39);
    col=lit;
 }
