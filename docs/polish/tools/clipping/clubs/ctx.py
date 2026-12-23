# print context around regex matches in long-line JS: python3 ctx.py file regex [before] [after]
import re,sys
f,pat=sys.argv[1],sys.argv[2];b=int(sys.argv[3]) if len(sys.argv)>3 else 60;a=int(sys.argv[4]) if len(sys.argv)>4 else 300
for n,l in enumerate(open(f),1):
    for m in re.finditer(pat,l):
        print(f'{n}:{m.start()}: ...{l[max(0,m.start()-b):m.end()+a]}...');print()
