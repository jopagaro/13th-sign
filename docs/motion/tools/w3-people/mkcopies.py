# w3-people: verification copies of built pages with the current people/npcstep.js (and steer.js) swapped in, under docs/motion/shots/build/ (git-ignored)
import os,sys,re
R='/Users/johnpaulroche/coding projects/Racing/wt-master/'
SRC=os.environ.get('NPCSRC',R+'people/npcstep.js');DST=os.environ.get('DST','docs/motion/shots/build/')
cur=open(SRC).read().rstrip('\n')
import os
pages=sys.argv[1:] or ['beaumont/The-13th-Sign-Beaumont.html','elysium/The-13th-Sign-Elysium.html','observatory/The-13th-Sign-Observatory.html','altair/The-13th-Sign-Altair.html','altair-street/The-13th-Sign-Altair-Street.html','siberia/The-13th-Sign-Siberia.html','beaumont-street/The-13th-Sign-Beaumont-Street.html','altair-one/The-13th-Sign-Altair-One.html']
head='// ---------- motion-npc-clubs: how everyone who is not Eli steps'
for p in pages:
  s=open(R+p).read();n=0
  while True:
    i=s.find(head);
    if i<0 or n>3:break
    j=s.index("return {step,pose,turn,walkTo,face,pace,beats,me,wrap,CFG}})();",i)+len("return {step,pose,turn,walkTo,face,pace,beats,me,wrap,CFG}})();")
    s=s[:i]+'\x00'+s[j:];n+=1
  s=s.replace('\x00',cur);out=R+DST+p;os.makedirs(os.path.dirname(out),exist_ok=True);open(out,'w').write(s);print(p,'npcstep copies replaced',n)
