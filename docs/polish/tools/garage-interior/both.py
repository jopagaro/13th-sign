# python3 both.py <tag> <page> [<tag> <page> ...] > jobs.json : the garage cameras (plan.mjs) on each page, file names <tag>-<view>
import json,subprocess,sys
a=sys.argv[1:];jobs=[]
for tag,page in zip(a[::2],a[1::2]):
    j=json.loads(subprocess.check_output(['node','plan.mjs',page+'#alone&m=sunday&s=garage']))
    j[0]['actions'].insert(1,['eval','DOOR.up=1;W.doorGo=1;0'])
    j[0]['name']=tag;j[1]['name']=tag;j[1]['url']=page
    jobs+=j
print(json.dumps(jobs))
