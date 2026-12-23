#!/bin/bash
# cars-shade shots: SUB=before|after bash run.sh [roads...]
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
SUB=${SUB:-before}
run(){ SUB=$SUB ONLY="$1" bash docs/polish/tools/slot.sh node docs/polish/tools/cars2/shots.mjs "${@:2}"; }
for r in ${@:-leo rivalry keepup goinghome}; do case $r in
leo) run '^chase|me-close|me-rclose|me-34front|me-side|Leo-v10-34front|Grant-tourer-34front' routes/leo/The-13th-Sign-Leo.html 'alone&m=saturday&s=leo' leo 400;;
rivalry) run '^chase|me-close|me-rclose|me-34front|me-side|Julian-coupe-34front|Tripp-v10-34front|Hollis-aria-34front' routes/rivalry/The-13th-Sign-Rivalry.html 'alone&m=sunday&s=rivalry' rivalry 400;;
keepup) run '^chase|me-close|me-rclose|me-34front|me-side|Vera-996-34front|pack-wide' routes/keep-up/The-13th-Sign-Keep-Up.html 'alone&m=friday&s=keep-up' keepup 300;;
goinghome) run '^chase|me-close|me-rclose|me-34front|me-side' routes/going-home/The-13th-Sign-Going-Home.html 'alone&m=friday&s=race-home' goinghome 600;;
cancer) run '^chase|me-close|me-rclose|me-34front|me-side' routes/cancer/The-13th-Sign-Cancer.html 'alone&m=saturday&s=cancer' cancer 1900;;
pisces) run '^chase|me-close|me-rclose|me-low|me-34front|me-side' routes/pisces/The-13th-Sign-Pisces.html 'alone&m=sunday&s=long-way-home' pisces 800;;
virgo) run '^chase|me-close|me-rclose|me-low|me-34front|me-side' routes/virgo/The-13th-Sign-Virgo.html 'alone&m=saturday&s=virgo' virgo 600;;
a2s) run '^chase|me-close|me-rclose|me-low|me-34front|me-side' routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html 'alone&m=friday&s=cruise' a2s 600;;
esac; done
