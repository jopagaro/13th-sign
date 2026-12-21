"""Copies the town car alone out of racekit/media/cars.*, for media/cars.bin and cars.json of this road.
Run from the route folder:  python3 src/towncar.py"""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[3];out=Path(__file__).resolve().parents[1]/'media'
o=json.loads((root/'racekit/media/cars.json').read_text())['towncar'];B=(root/'racekit/media/cars.bin').read_bytes();a,n=o['v'];i,t,g=o['i']
v=B[a:a+18*n];v+=bytes(-len(v)%4);(out/'cars.bin').write_bytes(v+B[i:i+4*(t+g)])
(out/'cars.json').write_text(json.dumps({'towncar':{'v':[0,n],'i':[len(v),t,g]}},separators=(',',':')))
