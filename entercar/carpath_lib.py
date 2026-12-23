"""motion-entry: ../routes/shared/carpath.js (read only, unchanged) for a page outside the road kit, in a closure that gives it the few kit helpers it
uses (racekit/engine.js's own definitions), so its one global CARPATH can be packed beside entercar.js: EnterCar takes CARPATH.body for the 911's
idle shake. The Altair Street pages (../altair-street/build.py, ../altair-one/build.py) add lib(root) to their scripts."""
from pathlib import Path
HELP=('const {sin,cos,tan,atan,atan2,hypot,abs,min,max,sqrt,floor,ceil,round,exp,sign,pow,PI}=Math,TAU=2*PI;'
      'const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)},ease=(x,t,k,d)=>mix(x,t,1-exp(-d*k));'
      'const tr=([x,y,z])=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],rx=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1],ry=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1],rz=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];'
      'function mm(a,b){let t=[];for(let j=0;j<16;j+=4)for(let i=0;i<4;i++)t.push(a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3]);return t}')
def lib(root):
    src=(Path(root)/'routes'/'shared'/'carpath.js').read_text()
    return 'const CARPATH=(()=>{'+HELP+'\n'+src+'\nreturn CARPATH})();\n'
if __name__=='__main__':
    import sys;print(len(lib(sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parent.parent)))
