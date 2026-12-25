import json, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from PIL import Image
from matplotlib.patches import FancyArrowPatch
R='/Users/johnpaulroche/coding projects/Racing/wt-master/'
im=np.asarray(Image.open(R+'docs/polish/map/world-proposed-v2b.png').convert('RGB'))
# v2b axes: x px = 28.8 + (x+5.9)*k, y px = 336 + (4.55-y)*k
k=153.2; x0p=28.8; y0p=336.0
def crop(X0,X1,Y0,Y1):
    a=int(x0p+(X0+5.9)*k); b=int(x0p+(X1+5.9)*k); c=int(y0p+(4.55-Y1)*k); d=int(y0p+(4.55-Y0)*k)
    return im[c:d,a:b], [-5.9+(a-x0p)/k, -5.9+(b-x0p)/k, 4.55-(d-y0p)/k, 4.55-(c-y0p)/k]
P=np.load('data/pis_campus.npy'); KC=np.load('data/ku_campus.npy')
CL=json.load(open(R+'map3d/data/city-lines.json')); PL={k:np.array(v) for k,v in CL['places'].items()}
