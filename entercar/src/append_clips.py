"""Adds (or replaces) the clips "carin" and "carout" in a scene's hero files.
python3 src/append_clips.py <media folder>      the folder holding hero.anim and hero.json; every clip already there is left byte for byte as it was.
Run it again after the scene's hero files are exported anew, or after src/clips.py."""
import sys,json
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent.parent;D=Path(sys.argv[1]);J=json.loads((D/'hero.json').read_text());C=json.loads((here/'media'/'entercar.json').read_text());F=19*12
A=np.fromfile(D/'hero.anim','<f4').reshape(-1,F);new=np.fromfile(here/'media'/'entercar.anim','<f4').reshape(-1,F);assert J['bones']==19
for k in ('carin','carout'):                                  # an earlier copy sits at the end of the file: take it off
    if k in J['clips']:A=A[:min(len(A),J['clips'].pop(k)[0])];J['dur'].pop(k,0)
assert len(A)==max(s+n for s,n in J['clips'].values()),'hero.anim and hero.json disagree'
for c in (C['in'],C['out']):J['clips'][c['clip']]=[len(A)+c['first'],c['frames']];J['dur'][c['clip']]=c['dur']
np.concatenate([A,new]).astype('<f4').tofile(D/'hero.anim');(D/'hero.json').write_text(json.dumps(J));print('clips',J['clips'])
