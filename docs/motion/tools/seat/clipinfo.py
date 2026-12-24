"""motion-seat: where the hips and feet are in a cast set's clips (model space: faces -y, z up).  python3 -B clipinfo.py <set.json> [clip ...]"""
import json,sys,numpy as np
from pathlib import Path
js=Path(sys.argv[1]);I=json.loads(js.read_text());B=I['bones'];A=np.fromfile(str(js)[:-5]+'.anim','<f4').reshape(-1,B,3,4)
N=I['bone_names'];bd=np.array(I['bind'])
def at(f,n):b=N.index(n);return A[f,b,:,:3]@bd[b]+A[f,b,:,3]
clips=sys.argv[2:] or list(I['clips'])
print('cx?',I.get('cx'),'frames',len(A))
for c in clips:
    if c not in I['clips']:print(c,'missing');continue
    s,n=I['clips'][c]
    for f in sorted({s,s+n//2,s+n-1}):
        h=(at(f,'Thigh.L')+at(f,'Thigh.R'))/2;fl=at(f,'Foot.L');fr=at(f,'Foot.R');hd=at(f,'Head')
        print(f'{c:9s} f{f-s:3d} hips {h.round(3)} footL {fl.round(3)} footR {fr.round(3)} head {hd.round(3)}')
