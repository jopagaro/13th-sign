#!/usr/bin/env python3
# motion-cars audit: python3 ana.py <shots/cars/name> [sheetEvery]  -> per-vehicle motion report from tel.json + contact sheet sheet.jpg
# For each tracked car: speed, side-slip (velocity vs nose), wheel roll ratio (d(wheel source)/d(path); 1 = rolling, 0 = wheels still, <0 backwards),
# steer value vs the steer the path's curvature needs (wheelbase 2.3 m, kit steer 1 = .23 rad), yaw jumps, z jumps, hard stops.
import sys,json,math,glob,os
from PIL import Image,ImageDraw
D=sys.argv[1];T=json.load(open(os.path.join(D,'tel.json')))
def track(frames,key):
    # key 'me' or nearest-neighbour across 'cars'
    pass
def rep(name,seq):
    # seq: list of (t, p[9], s, steer, extra)
    out=[];prev=None;worst={'slip':0,'yawjump':0,'zjump':0,'decel':0,'roll_bad':0,'steer_bad':0,'moving':0}
    v0=None
    for i in range(2,len(seq)):
        t0,a,_,_,_=seq[i-2];t1,b,sb,stb,_=seq[i-1];t2,c,sc,stc,ex=seq[i]
        dt=(t2-t1)/1000
        if dt<=0:continue
        dx,dy,dz=c[0]-b[0],c[1]-b[1],c[2]-b[2];d=math.hypot(dx,dy);v=d/dt
        if v<.3:
            if v0 is not None and v0>3 and dt<.1: worst['decel']=max(worst['decel'],(v0-v)/dt)
            v0=v;continue
        worst['moving']+=1
        fx,fy=c[3],c[4];fn=math.hypot(fx,fy) or 1
        slip=math.degrees(math.asin(max(-1,min(1,(fx*dy-fy*dx)/(fn*d)))))
        fwd=(fx*dx+fy*dy)/(fn*d)
        # reversing: asin already gives the angle off the tail (motion-cars: it used to report 180 minus it)
        ya=math.atan2(b[4],b[3]);yb=math.atan2(fy,fx);yr=(yb-ya+math.pi)%(2*math.pi)-math.pi
        ds=sc-sb;roll=ds/d if d>1e-3 else 0
        dirsign=1 if fwd>=0 else -1
        want=-math.atan(2.3*yr/d)/.23*dirsign if d>1e-3 else 0   # motion-cars: the kit's steer is + to the right (rz(-steer*.23)), a clockwise (negative) yaw rate; the audit's copy had it the other way
        if v0 is not None and dt<.1: worst['decel']=max(worst['decel'],(v0-v)/dt)
        v0=v
        if d>=.02: worst['slip']=max(worst['slip'],abs(slip) if abs(slip)<90 else 0)   # (carmotion-2: positions are logged to the centimetre: a step under 2 cm gives no slip worth the name)
        worst['yawjump']=max(worst['yawjump'],abs(math.degrees(yr)))
        worst['zjump']=max(worst['zjump'],abs(dz))
        if abs(roll*dirsign-1)>.35: worst['roll_bad']+=1
        if abs(want)>.3 and abs(stc-want)>.5*abs(want): worst['steer_bad']+=1
        out.append(f"{(t2-seq[0][0])/1000:6.2f}s v={v:5.2f} slip={slip:6.1f} yawrate={math.degrees(yr)/dt:6.1f}d/s roll={roll:5.2f} steer={stc:5.2f} want={want:5.2f} z={c[2]:7.3f} pitch={math.degrees(math.asin(max(-1,min(1,c[5]/fn if fn else 0)))):5.2f} {ex}")
    return worst,out
res={}
me=[(f['t'],f['me']['p'],f['me']['s'],f['me']['steer'],f"ph={f.get('ph')} br={f['me']['br']}") for f in T if f.get('me') and f['me'].get('p')]
if me: res['me']=rep('me',me)
# others: nearest neighbour
tracks=[]
for f in T:
    for q in f['cars']:
        if not q['p']:continue
        best=None
        for tr in tracks:
            l=tr[-1]
            if f['t']-l[0]>400:continue
            dd=math.dist(l[1][:3],q['p'][:3])
            if dd<3 and (best is None or dd<best[0]):best=(dd,tr)
        item=(f['t'],q['p'],q['s'],q['steer'],f"who={q['who']} dir={q['dir']} br={q['br']}")
        if best and best[1][-1][0]!=f['t']:best[1].append(item)
        else:tracks.append([item])
for i,tr in enumerate(tracks):
    if len(tr)<5:continue
    moved=math.dist(tr[0][1][:3],tr[-1][1][:3])
    if moved<.5:continue
    res[f'car{i}({tr[0][4].split()[0]})']=rep(str(i),tr)
for k,(w,lines) in res.items():
    print('==',k,json.dumps(w))
    step=max(1,len(lines)//int(os.environ.get('NL','40')))
    for l in lines[::step]:print('  ',l)
fs=sorted(glob.glob(os.path.join(D,'f*.jpg')))
ev=int(sys.argv[2]) if len(sys.argv)>2 else max(1,len(fs)//16)
fs=fs[::ev][:24]
if fs:
    w,h=480,270;cols=4;rows=(len(fs)+cols-1)//cols;im=Image.new('RGB',(w*cols,h*rows));d=ImageDraw.Draw(im)
    for i,f in enumerate(fs):
        im.paste(Image.open(f).convert('RGB').resize((w,h)),((i%cols)*w,(i//cols)*h));d.rectangle([(i%cols)*w,(i//cols)*h,(i%cols)*w+70,(i//cols)*h+14],fill='black');d.text(((i%cols)*w+2,(i//cols)*h+1),os.path.basename(f),fill='yellow')
    im.save(os.path.join(D,'sheet.jpg'),quality=82);print('sheet',os.path.join(D,'sheet.jpg'))
