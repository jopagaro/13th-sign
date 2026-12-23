#!/bin/bash
# fix-render: repack every racekit road page with its README's command. Run from anywhere.
R="/Users/johnpaulroche/coding projects/Racing/wt-master"; K="python3 -B ../../racekit/pack.py"; fail=0
p(){ local d="$1"; shift; (cd "$R/$d" && eval "$@" 2>&1 | grep -v '^note:' | tail -2 | cut -c1-90) || fail=1; echo "  [$d]"; }
p routes/keep-up "$K"
p routes/aries "$K --skip hall"
p routes/altair-to-siberia "$K --out The-13th-Sign-Altair-to-Siberia.html"
p routes/gemini "$K"
p routes/going-home "$K"
p routes/regents "$K && python3 -B ../leo/squeeze.py ../regents/The-13th-Sign-The-Regents.html"
p routes/cancer "$K"
p routes/taurus "$K --skip hall,forest,bark"
p routes/sagittarius "$K --skip hall,forest,bark"
p routes/libra "$K"
p routes/scorpio "$K"
p routes/leo "$K && python3 -B squeeze.py"
p routes/virgo "$K"
p routes/aquarius "$K"
p routes/rivalry "$K --out The-13th-Sign-Rivalry.html && python3 -B ../leo/squeeze.py ../rivalry/The-13th-Sign-Rivalry.html"
p routes/capricorn "$K --skip hall,forest,bark"
p routes/pisces "$K --out The-13th-Sign-Pisces.html"
p observatory/road "$K --skip hall --out The-13th-Sign-Pisces-Road.html"
(cd "$R/racekit" && python3 -B pack.py 2>&1 | tail -1 | cut -c1-90); echo "  [racekit Ridge Gate]"
exit $fail
