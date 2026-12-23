import json,math,collections
S='../../../shots/clipping/clubs/'
def fc(x,y,z,dx,dy,h=1.8,az=.9):return {"eye":[x+dx,y+dy,z+h],"at":[x,y,z+az],"fov":.9}
static={
'beaumont':[('b-stands',3.52,10.0,-.3,0,(-1.6,-1.7)),('b-palm-nw',-2.4,17.9,0,0,(1.9,-2.0)),('b-palm-stairfoot',-2.0,5.3,1.5,0,(2.2,-1.4)),('b-commode',7.6,14.38,0,.3,(1.2,-2.0)),('b-dining-endchair',9.0,10.1,0,.3,(1.4,-1.3))],
'elysium':[('e-stair-outer',7.0,17.9,.87+1.57,None,(-2.6,-2.2))],
'siberia':[('s-stair-rail',6.75,5.0,0,None,(-2.0,.6)),('s-speaker',-3.0,2.82,3.14,0,(1.8,-1.8)),('s-doorman-podium',-.35,-2.2,1.57,0,(1.6,-1.3))],
'altair':[('a-booth',-2.8,3.35,-1.57,0,(1.8,-1.4))],
'observatory':[('o-steps-cheek',4.2,-10.15,0,None,(2.3,-1.4)),('o-telescope',.55,.8,0,0,(1.9,-1.6)),('o-chair',-4.2,-2.25,0,0,(1.8,-1.6))],
'altair-street':[('as-lamppost',5.9,20.1,0,.15,(-2.1,-1.6)),('as-board',5.95,37.2,0,.15,(-2.1,-1.6))]}
for n,L in static.items():
    out=[]
    for name,x,y,h,z,(dx,dy) in L:
        o={"name":name,"x":x,"y":y,"h":h,"steps":40}
        if z is not None:o["cam"]=fc(x,y,z,dx,dy)
        else:o["camAuto"]=[dx,dy]
        out.append(o)
    try:
        d=json.load(open(S+n+'.json'));b=d['cam']['bad']
        # worst camera spots: near-plane cuts first, one per 1 m cell
        seen=set();k=0
        for x in sorted(b,key=lambda x:(x['near'] is None,x['dist'])):
            c=(round(x['x']),round(x['y']))
            if c in seen:continue
            seen.add(c);yaw=x['yaw']*math.pi/180
            out.append({"name":'%s-cam%d'%(n[:3],k),"x":x['x'],"y":x['y'],"h":yaw,"yaw":yaw,"pitch":x['pit'],"steps":90,"info":x});k+=1
            if k>=4:break
    except Exception as e:print(n,e)
    json.dump(out,open('shots-%s.json'%n,'w'),indent=0)
print('ok')
