#!/bin/bash
# after shots for done-cars.md (same views as the audit's before shots in docs/polish/shots/cars/)
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
run(){ SUB=after ONLY="$1" bash docs/polish/tools/slot.sh node docs/polish/tools/cars/fixshots.mjs "${@:2}"; }
run '^chase|me-34front|me-side|Leo-v10-34front|Grant-tourer-34front|Aria-aria-34front|Gemma-996-34rear' routes/leo/The-13th-Sign-Leo.html 'alone&m=saturday&s=leo' leo 400
run '^chase|me-34front|me-side|Vera-996-34front|pack-wide' routes/keep-up/The-13th-Sign-Keep-Up.html 'alone&m=friday&s=keep-up' keepup 300
run '^chase|me-side|Theo-996-34rear|Aria-aria-34front' routes/gemini/The-13th-Sign-Gemini.html 'alone&m=friday&s=gemini' gemini 400
run '^chase|me-34front|me-side|Julian-coupe-34front|Darius-tourer-34front|Tripp-v10-34front|Hollis-aria-34front' routes/rivalry/The-13th-Sign-Rivalry.html 'alone&m=sunday&s=rivalry' rivalry 400
