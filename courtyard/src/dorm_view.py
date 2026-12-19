"""Makes the view from the dorm's windows match this courtyard.

The dorm traces the grounds per pixel in outside() from a few tables (boxes, trees, lamps, paths). This writes the courtyard's own
layout into those tables. Courtyard (X, Y, Z) is dorm (-30.5 - X, 18 - Y, Z - 4.3).
Run:  python3 src/dorm_view.py <dorm.js to read> <file to write>      (it never changes the file it reads)
"""
import re,sys
src,dst=sys.argv[1:3];t=open(src).read()
def put(pat,new):
    global t
    t,n=re.subn(pat,lambda m:new,t,count=1,flags=re.S);assert n==1,'not found: '+pat[:60]
D=lambda X,Y:(round(-30.5-X,2),round(18-Y,2));f=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')+('.' if f'{v:.2f}'.endswith('00') else '')
# 0 main building, 1 clock tower, 2 cloister range, 3 gatehouse wings, 4 the block behind the dorm, 5 gatehouse, 6 and 7 hedges, 8 lodge, 9 car park wall
B=[(22,-20,34.5,20,13.2),(20.4,-4.2,28.8,4.2,25),(-22,20,22,33,11.6),(-22,-28,22,-20,8.6),(-76.5,-12,-60.5,14,7.3),(-4.6,-28.7,4.6,-19.3,13),(-17.4,2.75,-6.9,3.4,.82),(6.9,-3.4,17.4,-2.75,.82),(9.2,-56.9,14.9,-51.6,4.4),(-15.4,-57,-15,-28,2.6)]
lo,hi=[],[]
for a,b,c,d,h in B:
    x1,y1=D(a,b);x0,y0=D(c,d);lo.append(f'vec3({f(x0)},{f(y0)},GR)');hi.append(f'vec3({f(x1)},{f(y1)},{f(h-4.3)})')
n=len(B)
put(r'const vec3 BA\[7\]=.*?;\n?const vec3 BB\[7\]=.*?;',f'const vec3 BA[{n}]=vec3[{n}]('+','.join(lo)+f');\nconst vec3 BB[{n}]=vec3[{n}]('+','.join(hi)+');')
put(r'for\(int i=0;i<7;i\+\+\)\{vec3 t0=\(BA',f'for(int i=0;i<{n};i++){{vec3 t0=(BA')
# the three redwoods in the quad and the forest round the car park, then the trees on the other side of the dorm as they were
m=re.search(r'const vec4 TR\[20\]=vec4\[20\]\((.*?)\);',t,re.S);old=re.findall(r'vec4\([^)]*\)',m[1])
T=[(-11,10.6,23,3.9),(11.6,-9.8,20,3.5),(11.2,10.8,15,3.1),(-19,-33,36,4.6),(-20,-41,31,4.4),(-19,-50,38,4.8),(-8,-64,35,4.6),(8,-66,24,4.)]
new=[f'vec4({f(D(x,y)[0])},{f(D(x,y)[1])},{f(h)},{f(r)})' for x,y,h,r in T]+[o for o in old[5:17]];assert len(new)==20
put(r'const vec4 TR\[20\]=vec4\[20\]\(.*?\);','const vec4 TR[20]=vec4[20]('+','.join(new)+');')
L=[(-4.5,4.5),(4.5,4.5),(-4.5,-4.5),(4.5,-4.5),(-13,3.05),(13,-3.05),(-3.05,-11.8),(3.05,11.8),(0,-42.5),(-14.2,-44.9),(-14.2,-33.2)]
put(r'const vec3 LP\[11\]=vec3\[11\]\(.*?\);','const vec3 LP[11]=vec3[11]('+','.join(f'vec3({f(D(x,y)[0])},{f(D(x,y)[1])},3.2)' for x,y in L)+');')
# paving, lawns and the car park
put(r'float dp=min\(min\(abs\(q\.y-18\.\).*?smoothstep\(1\.0,1\.25,dp\)\);',
 'vec2 c=vec2(-30.5-q.x,18.-q.y),ac=abs(c);float lw=min(min(ac.x-2.4,18.2-ac.x),min(ac.y-2.4,16.4-ac.y));lw=min(lw,length(c)-5.5);'
 'if(ac.x<22.&&ac.y<20.)g=mix(vec3(.085,.08,.072)*(.8+.3*fbm(q*5.)),g,smoothstep(-.1,.1,lw));else if(ac.x<15.&&c.y<-28.&&c.y>-57.)g=vec3(.04,.041,.045)*(.8+.3*fbm(q*3.));')
# the clock, on the tower's new centre and height, and the belfry left dark above it
t=t.replace('vec2(u-23.5,v-20.2)','vec2(u-18.,v-16.2)*1.15');t=t.replace('!(id==1&&v>15.)','!(id==1&&v>11.5)');t=t.replace('if(id==6)return','if(id==6||id==7)return')
# the same moon
put(r'MOON=vec3\(-\.622,\.501,\.602\)','MOON=vec3(-.575,.463,.674)')
open(dst,'w').write(t);print('wrote',dst)
