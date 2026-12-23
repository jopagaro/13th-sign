#!/bin/bash
# check.sh page.html: every inline script of a built page must parse (top-level redeclarations show as SyntaxError)
S=/private/tmp/claude-501/s/722965113166/scratchpad/chk; rm -rf $S; mkdir -p $S
python3 - "$1" "$S" <<'P'
import re,sys
s=open(sys.argv[1]).read()
for i,m in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',s,re.S)):
    open(f'{sys.argv[2]}/s{i}.js','w').write(m)
P
for f in $S/s*.js; do node --check $f 2>&1 | grep -m2 -i "error" ; done; echo checked $(ls $S | wc -l)
