#!/bin/bash
# check.sh page.html: every inline script of a built page must parse (top-level redeclarations show as SyntaxError). Exits 1 on any error
S=/private/tmp/claude-501/s/722965113166/scratchpad/chk-$$; rm -rf $S; mkdir -p $S
python3 - "$1" "$S" <<'P'
import re,sys
s=open(sys.argv[1]).read()
for i,m in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',s,re.S)):
    open(f'{sys.argv[2]}/s{i}.js','w').write(m)
P
bad=0; for f in $S/s*.js; do if ! node --check $f >/dev/null 2>$S/err; then grep -m2 -i error $S/err; bad=1; fi; done; echo checked $(ls $S/s*.js | wc -l) bad=$bad; rm -rf $S; exit $bad
