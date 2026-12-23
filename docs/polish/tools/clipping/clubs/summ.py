import json,sys,collections
for n in sys.argv[1:]:
    d=json.load(open('../../../shots/clipping/clubs/%s.json'%n))
    print('=====',n,d.get('geo'))
    for L in d['levels']:
        print(' level',L['lz'],'allowed',L['allowed'])
        for c in L['clusters'][:25]:
            if c['n']>=3:print('   %4d %s z%.2f mats %s tags %s'%(c['n'],c['box'],c['ztop'],c['mats'],c['tags']))
        for f in L['floors'][:8]:print('   FLOOR',f)
    if d.get('props'):print(' props not walk-solid:',[(p['name'],p['lo'],p['hi'],p['walk']) for p in d['props']])
    if d.get('ghosts'):print(' drawn people not in npcs:',len(d['ghosts']),d['ghosts'][:12])
    cam=d.get('cam')
    if cam and 'bad' in cam:
        b=cam['bad'];print(' cam samples',cam['n'],'bad',len(b))
        hits=collections.Counter(); nears=collections.Counter()
        for x in b:
            if x['hit']:hits[x['hit']['m']]+=1
            if x['near']:nears[x['near']['m']]+=1
        print('  head->eye blocked by mat',hits.most_common(8));print('  near-plane cut mat',nears.most_common(8))
        # cluster positions
        g=collections.Counter((round(x['x']),round(x['y'])) for x in b if x['near'])
        print('  near-cut hot spots',g.most_common(12))
        g=collections.Counter((round(x['x']),round(x['y'])) for x in b if x['hit'])
        print('  blocked hot spots',g.most_common(12))
