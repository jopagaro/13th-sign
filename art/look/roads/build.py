"""Isolated Aries preview. The original HTML is only read."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent
source=root/json.loads((root/'pages.json').read_text())['aries']
html=source.read_text()
def patch(old,new):
 global html
 assert html.count(old)==1,old
 html=html.replace(old,new)
patch('\nfloat fog=smoothstep(26.,haze.w,length(eye-w));', '''
// Broad, animated reflections from roadside lamps crossing clearcoat.
if(k==4||k==5){
 float streak=1.-smoothstep(.012,.127,abs(R.z-.24));
 float glint=1.-smoothstep(.012,.068,abs(R.z-.54));
 vec3 strip=vec3(.26,.46,.76)*streak+vec3(.98,.67,.37)*glint*(.26+lamp);
 col+=strip*(.32+.68*edge)*smoothstep(-.53,.07,N.z);
 if(k==4){
  col+=base*vec3(.23,.15,.13)*smoothstep(-.6,.24,N.z);
  col+=vec3(.135,.115,.113)*pow(max(0.,N.z),6.)*(.15+.85*lamp);
 }else{
  alpha=max(alpha,.46);
  float horizon=smoothstep(.1,.84,R.z);
  col+=vec3(.08,.16,.255)*horizon;
  col+=vec3(.155,.136,.115)*lamp*smoothstep(.38,.83,N.z);
 }
}
if(k==6)col=mix(col,vec3(1.,.057,.018),.18);
float fog=smoothstep(19.,haze.w,length(eye-w));''')
patch('col=alb*co*(.8+.4*grain)*1.75;', '''// Keep the tire paths drier than the shoulder and ease out subpixel grit.
 float wheelBand=1.-smoothstep(.15,.58,abs(abs(abs(x)-2.35)-.78));
 if(k==1) wet*=1.-.31*wheelBand;
 col=alb*co*(1.+(.4-.36*smoothstep(8.,38.,d))*(grain-.5))*1.65*vec3(.91,.97,1.12);''')
patch('vec3 fc=night(fd,bay,3.);','''vec3 fc=night(fd,bay,3.);
 // Cool waterfront air separates the skyline from foreground lamps.
 float veil=1.-exp(-max(d-15.,0.)*.005);
 fc=mix(fc,vec3(.094,.153,.247),.33);
 col=mix(col,vec3(.118,.177,.277),veil*(.32-.16*emi));
 col=col*(1.06+.10*exp(-d*.038))/(1.+.16*max(col-.54,vec3(0.)));
 col+=vec3(.008,.013,.025)*(1.-clamp(col,0.,1.));''')
patch('emi=on*g;', 'emi=mix((1.-thr)*.75,on,shm)*g;')
(root/'trial').mkdir(exist_ok=True)
(root/'trial/aries.html').write_text(html)
