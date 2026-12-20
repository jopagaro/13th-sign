"""Create an isolated playable street experiment from the packed campaign scene."""
from pathlib import Path
import sys
folder=Path(__file__).resolve().parent
root=folder.parents[2]
html=(root/'altair-street/The-13th-Sign-Altair-Street.html').read_text()
def patch(old,new):
    global html
    assert html.count(old)==1,(old[:48],html.count(old))
    html=html.replace(old,new)

def span(start,stop,new):
    i=html.index(start)
    patch(html[i:html.index(stop,i+1)],new)

# More pedestrians than the original seven slots. Keep every foot planted.
patch('uniform vec3 chars[7]','uniform vec3 chars[10]')
patch('i<7;i++){float d=length(w.xy-chars','i<10;i++){float d=length(w.xy-chars')
span('const vec3 FOGC=', 'float h(vec2 p)', """
vec3 grade(vec3 c,vec3 w,vec3 eye){
 float depth=length(eye-w);
 float layer=1.-exp(-max(depth-5.,0.)*.014);
 float low=exp(-max(w.z,0.)*.075);
 vec3 haze=mix(vec3(.050,.066,.125),vec3(.083,.102,.147),low);
 c=mix(c,haze,layer*.86);
 // A blue toe for readable silhouettes, amber highlights, gentle highlight rolloff.
 vec3 a=1.-exp(-max(c,vec3(0.))*vec3(1.61,1.57,1.52));
 a+=vec3(.009,.015,.027)*(1.-a);
 return pow(a,vec3(.938,.944,.943));
}
""")
patch('vec3(.105,.078,.088),vec3(.010,.016,.042)','vec3(.130,.137,.214),vec3(.014,.029,.088)')
patch('vec3(.10,.06,.03)*exp(-max(e,0.)*9.)','vec3(.093,.052,.026)*exp(-max(e,0.)*9.)')
patch('emit=lit*tint*mix(room*.75,.95,blind)*(.55+.5*r2);', '''
    float curtains=smoothstep(.04,.19,min(u.x,1.-u.x));
    float pane=1.-.65*(1.-smoothstep(.009,.024,abs(u.x-.5)));
    emit=lit*tint*mix(room*.66,.81,blind)*(.36+.48*r2)*mix(.4,1.,curtains)*pane;
    emit+=vec3(.021,.041,.085)*(.27+.73*u.y);
''')
patch('rf*=1.+2.2*dot(rf,rf);','rf*=.94+.75*min(1.,dot(rf,rf));')
patch('vec2 p=w.xy;float g1=vn(p*70.)','vec2 p=w.xy;float g1=mix(vn(p*70.),.5,smoothstep(4.,15.,length(eye-w)))')
patch('vec3(.030,.028,.032),vec3(.040,.050,.085)','vec3(.045,.046,.071),vec3(.068,.090,.150)')
patch('vec3(.028,.026,.03),vec3(.04,.05,.085)','vec3(.046,.038,.048),vec3(.093,.114,.17)')
patch('frag=vec4(grade(col,w,eye),alpha);',"""
 // A broad sky strip rolls along the shoulder of the car. Let glass reflect the hotel.
 if(k==4||k==5){
   float skyBand=1.-smoothstep(.02,.24,abs(R.z-.22));
   float neon=1.-smoothstep(.01,.093,abs(R.x+.67));
   col+=under*(.36+.64*fres)*(vec3(.14,.22,.37)*skyBand+vec3(.34,.107,.052)*neon*smoothstep(.01,.25,R.z));
   if(k==4)col+=base*vec3(.12,.09,.09)*smoothstep(-.45,.6,N.z);
 }
 frag=vec4(grade(col,w,eye),alpha);""")
span('vec3 col=base*(vec3(.075,.085,.125)', 'frag=vec4(grade(col,w,eye),1.);}',"""
 float key=dot(N,normalize(vec3(-.55,-.36,.76)));
 float planes=.35*smoothstep(-.4,-.17,key)+.65*smoothstep(.1,.48,key);
 float crown=smoothstep(.82,1.62,w.z);
 vec3 bounce=vec3(.14,.148,.202)+vec3(.23,.172,.119)*planes;
 vec3 col=base*(bounce+d*.87)+sp*gloss*.78;
 col+=vec3(.061,.124,.224)*rim*crown*(.6+.4*N.z);
 col+=base*(.085+.14*planes)*crown;
 """)
# A short-run gallery print of the bridge, replacing the decorative shapes.
span(' at(TX.painting,',' at(TX.posters,',(folder/'print.js').read_text())
patch('const TX={sign:', 'const TX={chart:T(0,1640,424,398),sign:')
patch(' // the sign above the door', '''
 // Etched brass frames and blue star charts on either side of the entrance.
 for(const cy of [21.48,29.51]){
    const xx=FA+.19;
    box(xx,cy-.747,1.32,xx+.045,cy+.747,3.47,57);
    px(xx-.004,-1,cy-.716,cy+.716,1.36,3.43,11,TX.chart);
 }
 // the sign above the door''')
patch(' at(TX.sign,',(folder/'marque.js').read_text()+' at(TX.sign,')
patch('vec3(.009,.015,.027)','vec3(.006,.009,.018)')
patch('skyBand+vec3(.34,.107,.052)','skyBand+vec3(.24,.084,.047)')
# The experiment lives three directories down. Its save stays inside the URL.
patch("const DATA=window.DATA,testing=location.search.includes('test');", '''
const DATA=window.DATA,testing=location.search.includes('test');
if(!testing){
  Sign13.config.depth=3;
  Sign13Data.missions.friday.find(s=>s.id==='leaving').scene='../art/look/street/preview.html';
  history.replaceState(null,'','#alone&m=friday&s=leaving');
}
''')
patch('if(outbound&&state===','if(outbound&&!testing&&state===')
if (folder.parent/'hud/inject.py').exists() and '--plain' not in sys.argv:
    sys.path.insert(0,str(folder.parent/'hud'))
    from inject import inject
    html=inject(html)
(folder/'preview.html').write_text(html)
