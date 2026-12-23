#!/bin/bash
# w3-links: repack road pages and syntax-check each built page. build.sh page ...
R="/Users/johnpaulroche/coding projects/Racing/wt-master/routes"; T=/private/tmp/claude-501/s/722965113166/scratchpad
for q in ${@:-regents rivalry sagittarius capricorn keep-up going-home virgo libra leo pisces}; do cd "$R/$q" || exit 1
 case $q in
  regents) python3 -B ../../racekit/pack.py >/dev/null && python3 -B ../leo/squeeze.py ../regents/The-13th-Sign-The-Regents.html >/dev/null; H=The-13th-Sign-The-Regents.html;;
  rivalry) python3 -B ../../racekit/pack.py --out The-13th-Sign-Rivalry.html >/dev/null && python3 -B ../leo/squeeze.py ../rivalry/The-13th-Sign-Rivalry.html >/dev/null; H=The-13th-Sign-Rivalry.html;;
  sagittarius|capricorn) python3 -B ../../racekit/pack.py --skip hall,forest,bark >/dev/null; H=$(ls The-13th-Sign-*.html|head -1);;
  leo) python3 -B ../../racekit/pack.py >/dev/null && python3 -B squeeze.py >/dev/null; H=The-13th-Sign-Leo.html;;
  scorpio) python3 -B kcity-src/gen.py >/dev/null && python3 -B ../../racekit/pack.py >/dev/null; H=The-13th-Sign-Scorpio.html;;
  pisces) python3 -B ../../racekit/pack.py --out The-13th-Sign-Pisces.html >/dev/null; H=The-13th-Sign-Pisces.html;;
  *) python3 -B ../../racekit/pack.py >/dev/null; H=$(ls The-13th-Sign-*.html|head -1);;
 esac; rc=$?
 chk=$(python3 - "$H" "$T/chk-$q.js" <<'PY'
import re,sys,subprocess
h=open(sys.argv[1],encoding='utf8',errors='replace').read();bad=[]
for i,s in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',h,re.S)):
    if len(s)<1000:continue
    open(sys.argv[2],'w').write(s);r=subprocess.run(['node','--check',sys.argv[2]],capture_output=True,text=True)
    if r.returncode:bad.append(r.stderr.split('\n')[0][-80:]+' '+r.stderr.split('\n')[4][:80])
print('syntax ok' if not bad else 'SYNTAX '+' | '.join(bad))
PY
)
 echo "$q build=$rc $(ls -la "$H" | awk '{print $5}') $chk"; done
