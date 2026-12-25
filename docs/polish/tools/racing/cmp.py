# compare player and opponent speed at the same road distance: python3 cmp.py out.json [opp index] [step m]
import json,sys
d=json.load(open(sys.argv[1]));j=int(sys.argv[2]) if len(sys.argv)>2 else 0;st=int(sys.argv[3]) if len(sys.argv)>3 else 200
P={t[0]//10*10:t[3] for t in d['trace']};O={t[0]//10*10:t[1] for t in d['ot'][j]}
for s in range(0,d['finish'],st):
  a=P.get(s//10*10);b=O.get(s//10*10)
  print(s,a,b,'' if a is None or b is None else round(b-a,1))
