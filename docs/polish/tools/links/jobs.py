# writes the shoot jobs for the hand-overs and junctions: python3 jobs.py -> jobs-<group>.json
import json,sys
P={'op':'opening/The-13th-Sign-Opening.html','ku':'routes/keep-up/The-13th-Sign-Keep-Up.html','a1':'altair-one/The-13th-Sign-Altair-One.html',
 'ar':'routes/aries/The-13th-Sign-Aries.html','as':'routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html','sb':'siberia/The-13th-Sign-Siberia.html',
 'ge':'routes/gemini/The-13th-Sign-Gemini.html','gh':'routes/going-home/The-13th-Sign-Going-Home.html','rg':'routes/regents/The-13th-Sign-The-Regents.html',
 'ca':'routes/cancer/The-13th-Sign-Cancer.html','ta':'routes/taurus/The-13th-Sign-Taurus.html','sg':'routes/sagittarius/The-13th-Sign-Sagittarius.html',
 'li':'routes/libra/The-13th-Sign-Libra.html','be':'beaumont/The-13th-Sign-Beaumont.html','sc':'routes/scorpio/The-13th-Sign-Scorpio.html','le':'routes/leo/The-13th-Sign-Leo.html',
 'vi':'routes/virgo/The-13th-Sign-Virgo.html','aq':'routes/aquarius/The-13th-Sign-Aquarius.html','rv':'routes/rivalry/The-13th-Sign-Rivalry.html','cp':'routes/capricorn/The-13th-Sign-Capricorn.html',
 'el':'elysium/The-13th-Sign-Elysium.html','or':'observatory/road/The-13th-Sign-Pisces-Road.html','ob':'observatory/The-13th-Sign-Observatory.html','pi':'routes/pisces/The-13th-Sign-Pisces.html'}
def first(name,pg,day,step,settle=5000,extra=()):
    return {'name':name,'url':P[pg]+'#alone&m=%s&s=%s'%(day,step),'settle':settle,'actions':[['shot','first'],['sleep',4000],['shot','first4s'],*extra]}
def fwd(S,n,back=16,h=4.0,ahead=40,x=0): return [['rcam',S,[S-back,x,h],[S+ahead,x,1.5],62],['shot',n]]
def rev(S,n,back=16,h=4.0,ahead=40,x=0): return [['rcam',S,[S+back,x,h],[S-ahead,x,1.5],62],['shot',n]]
def high(S,n,h=60,back=90,ahead=60): return [['rcam',S,[S-back,0,h],[S+ahead,0,0],62],['shot',n]]
def side(S,n,x=40,h=12): return [['rcam',S,[S,x,h],[S,0,1],62],['shot',n]]
def cams(*l):
    out=[['hidehud']]
    for x in l: out+=x
    return out
G={}
G['fri']=[
 first('ku','ku','friday','keep-up',extra=cams(fwd(10,'s0010'),fwd(392,'s0392-lanegate'),fwd(4700,'s4700-ascHead'),high(4760,'s4760-ascHead-high'),fwd(6215,'s6215-bridgePlaza'),high(6260,'s6260-plaza-high'),fwd(8745,'s8745-kessler-x'),fwd(8880,'s8880-altair'),side(8900,'s8900-kerb-side',x=-14,h=3))),
 first('a1-street','a1','friday','altair-street'),first('a1-leaving','a1','friday','leaving'),
 first('ge','ge','friday','gemini',extra=cams(fwd(0,'s0000'),fwd(3990,'s3990-end'),high(0,'s0000-high'))),
 first('sb-sib','sb','friday','siberia'),first('sb-gohome','sb','friday','going-home'),
 first('gh','gh','friday','race-home',extra=cams(fwd(0,'s0000'),fwd(520,'s0520-ramp'),fwd(2420,'s2420-ascHead'),fwd(6860,'s6860-lanegate'),fwd(7250,'s7250-lodge'))),
 first('op-service','op','friday','service-entrance'),
]
G['sat']=[
 first('rg','rg','saturday','regents',extra=cams(fwd(356,'s0356-gates'),fwd(735,'s0735-fork'),high(735,'s0735-fork-high'),fwd(4420,'s4420-cove'),fwd(4800,'s4800-end'))),
 first('rg-crab','rg','saturday','crab-pot'),
 first('ca-road','ca','saturday','coast-road',extra=cams(fwd(-3330,'s-3330-start'),fwd(-2320,'s-2320-bridge-ahead'),high(-2250,'s-2250-bridge-high'),rev(-2150,'s-2150-bridge-back'),fwd(-1100,'s-1100-bigsur-end'),fwd(-60,'s-0060-solarium'))),
 first('ca-race','ca','saturday','cancer',extra=cams(fwd(4040,'s4040-fin'),fwd(4300,'s4300-out'))),
 first('ta-road','ta','saturday','vineyard-road',extra=cams(fwd(-1480,'s-1480-start'),fwd(-340,'s-0340-gate'))),
 first('ta-after','ta','saturday','taurus-after'),
 first('sg-cake','sg','saturday','cake'),
 first('sg-race','sg','saturday','sagittarius',extra=cams(fwd(2390,'s2390-hwy1-junc'),high(2390,'s2390-junc-high'),fwd(7250,'s7250-northbay'),fwd(8000,'s8000-fork'),high(9200,'s9200-fork-high'),fwd(9440,'s9440-gates'))),
 first('sg-after','sg','saturday','sagittarius-after'),
 first('op-btcard','op','saturday','bt-card'),
 first('li-road','li','saturday','libra-road',extra=cams(fwd(392,'s0392-lanegate'),fwd(4700,'s4700-ascHead'),fwd(6215,'s6215-bridgePlaza'),high(6260,'s6260-plaza-high'))),
 first('li-door','li','saturday','libra-door'),
 first('be','be','saturday','libra'),
 first('li-steps','li','saturday','libra-steps'),
 first('li-race','li','saturday','libra-race'),
 first('sc-orph','sc','saturday','scorpio-orpheus'),
 first('sc-race','sc','saturday','scorpio',extra=cams(fwd(0,'s0000-quay'),high(0,'s0000-high'),fwd(3640,'s3640-kessler'),fwd(4330,'s4330-cityhall'))),
 first('le-plaza','le','saturday','leo-plaza'),
 first('le-race','le','saturday','leo',extra=cams(fwd(2300,'s2300-bridge'),fwd(3590,'s3590-ascHead'),high(3660,'s3660-island-high'),fwd(7450,'s7450-altair'))),
 first('le-after','le','saturday','leo-after'),
 first('vi-kerb','vi','saturday','virgo-kerb'),
 first('vi-race','vi','saturday','virgo',extra=cams(fwd(0,'s0000'),fwd(520,'s0520-ramp'),fwd(7250,'s7250-lodge'))),
 first('vi-gates','vi','saturday','virgo-gates'),
 first('op-sathome','op','saturday','sat-home'),
]
G['sun']=[
 first('op-carpark','op','sunday','sun-car-park'),
 first('aq-garage','aq','sunday','garage',extra=cams(fwd(-1250,'s-1250-start'),fwd(-300,'s-0300-corner'),high(-60,'s-0060-yard-high'))),
 first('aq-race','aq','sunday','aquarius',extra=cams(fwd(3990,'s3990-fin'),fwd(5800,'s5800-J-join'),high(5800,'s5800-J-high'),fwd(7220,'s7220-cove'),fwd(7560,'s7560-park'))),
 first('aq-after','aq','sunday','aquarius-after'),
 first('rv-terms','rv','sunday','rivalry-terms'),
 first('rv-race','rv','sunday','rivalry',extra=cams(fwd(0,'s0000'),fwd(4040,'s4040-fork'),fwd(4380,'s4380-gates'))),
 first('rv-after','rv','sunday','rivalry-after'),
 first('cp-gate','cp','sunday','capricorn-gate',extra=cams(fwd(-4240,'s-4240-gates'),fwd(-3985,'s-3985-fork'),high(-3985,'s-3985-fork-high'),fwd(-620,'s-0620-lane'),fwd(4560,'s4560-uppergate'),fwd(6681,'s6681-city'),fwd(7180,'s7180-end'))),
 first('cp-after','cp','sunday','capricorn-after'),
 first('el','el','sunday','elysium'),first('el-stairs','el','sunday','elysium-stairs'),
 first('or','or','sunday','observatory-road',extra=cams(fwd(0,'s0000'),fwd(230,'s0230-bridge'),fwd(2420,'s2420-ascHead'),high(2480,'s2480-ascHead-high'),fwd(2522,'s2522-oldstate'),fwd(4019,'s4019-uppergate'),fwd(4110,'s4110-end'))),
 first('ob','ob','sunday','observatory'),
 first('pi','pi','sunday','long-way-home',extra=cams(fwd(-10780,'s-10780-start'),fwd(-6780,'s-6780-docks'),fwd(-4705,'s-4705-waterfront'),fwd(-2720,'s-2720-beach'),fwd(560,'s0560-bridge'),fwd(2620,'s2620-pass'),fwd(5400,'s5400-end'))),
 first('op-gates','op','sunday','gates'),
]
G['city']=[
 first('ar','ar','friday','aries',extra=cams(fwd(0,'s0000'),fwd(2640,'s2640-bridge'),fwd(3980,'s3980-end'))),
 first('as','as','friday','cruise',extra=cams(fwd(0,'s0000'),fwd(2900,'s2900-end'))),
]
for k,v in G.items(): json.dump(v,open('jobs-%s.json'%k,'w'),indent=0)
print({k:len(v) for k,v in G.items()})
