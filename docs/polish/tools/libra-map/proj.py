import json,numpy as np,math
from PIL import Image
D='/private/tmp/claude-501/s/722965113166/scratchpad/lm/'
W,H=1600,900
E=np.array([450,5140,900.]);L=np.array([450,5180,-230.]);fov=40
f=L-E;f/=np.linalg.norm(f);up=np.array([0,0,1.]);r=np.cross(f,up);r/=np.linalg.norm(r);t=np.cross(r,f);foc=1/math.tan(fov*math.pi/360)
def P(p):
    p=np.atleast_2d(np.array(p,float));
    if p.shape[1]==2: p=np.c_[p,np.full(len(p),-200.)]
    d=p-E;z=d@f;x=(d@r)*foc*.5625/z;y=(d@t)*foc/z
    px=(x+1)/2*W;py=(1-y)/2*H
    return np.c_[W-px,H-py]   # rotated 180: world north up
lib=json.load(open(D+'data/libra.json'));ku=json.load(open(D+'data/keep-up.json'));ar=json.load(open(D+'data/aries.json'))
HLp=np.array(lib['HL'])[:,1:4]
KUp=np.array([q for q in ku['pts']])
WY=lib['WAYS']
img=Image.open(D+'aerial/top.png').rotate(180)
