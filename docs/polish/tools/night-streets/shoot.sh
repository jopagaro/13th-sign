#!/bin/bash
# night-streets: bash shoot.sh <outdir under shots/night-streets> [ar as ge gh] [extra.json]  — all pages in ONE browser, one slot
cd "$(dirname "$0")/../../../.."; out=$1; shift; ks=(); ex=()
for a in "$@"; do case $a in *.json) ex+=("$a");; *) ks+=("$a");; esac; done
J=/private/tmp/claude-501/s/722965113166/scratchpad/ns-jobs-$out.json
K="${ks[*]}"; python3 - "$J" "${K:-ar as ge gh}" "${ex[@]}" <<'PY'
import json,subprocess,sys
out,ks,ex=sys.argv[1],sys.argv[2].split(),sys.argv[3:]
J=[]
for e in ex: J+=json.load(open(e))
J+=json.loads(subprocess.check_output(['python3','docs/polish/tools/night-streets/jobs.py',*ks])) if ks!=['none'] else []
json.dump(J,open(out,'w'))
PY
OUTDIR=$PWD/docs/polish/shots/night-streets/$out bash docs/polish/tools/slot.sh node docs/polish/tools/links/shoot.mjs "$J"
