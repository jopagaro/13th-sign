"""Copies the game's own superbike mesh (the one raced in ../bike) into media/bike.bin for the parked bikes.
Only the wheels, forks, body and screen are taken; the maker's name and model number outlines are left out.
Run from anywhere:  python3 src/bike_extract.py   (needs ../bike/media/parts.json and 3d.dat)"""
import json
from pathlib import Path
r=Path(__file__).resolve().parent.parent;src=r.parent/'bike'/'media'
parts=json.loads((src/'parts.json').read_text());dat=(src/'3d.dat').read_bytes()
want=[(24,'s','rear',[0,-.704,.304],0),(25,'s','front',[0,.704,.304],1),(26,'s','forks',[0,.704,.304],1),(27,'s','body',[0,0,0],0),(27,'g','screen',[0,0,0],0)]
out=bytearray();index=[]
for i,key,name,at,steer in want:
    st,n,t=parts[i][key];b=dat[st:st+18*n+2*t]
    index.append({'n':name,'o':len(out),'v':n,'t':t,'at':at,'steer':steer});out+=b;out+=b'\0'*(len(out)%2)
(r/'media'/'bike.bin').write_bytes(out);(r/'media'/'bike.json').write_text(json.dumps(index,separators=(',',':')))
print(len(out),'bytes',sum(p['t'] for p in index)//3,'triangles')
