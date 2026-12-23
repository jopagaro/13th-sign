#!/bin/bash
# r-drive: repack every race page after a racekit change, in the order OWNERS.md gives, each with its README's own build line
cd "$(dirname "$0")/../../../.."
P="python3 -B ../../racekit/pack.py"
(cd routes/going-home && python3 -B kroad-src/gen.py) || echo "gen.py FAILED"
pk(){ d=$1; shift; (cd "$d" && eval "$*" 2>&1 | tail -1 | sed "s|^|$d: |") || echo "$d FAILED"; }
pk routes/altair-to-siberia "$P --out The-13th-Sign-Altair-to-Siberia.html"
pk routes/aquarius "$P"
pk routes/aries "$P --skip hall"
pk routes/cancer "$P"
pk routes/capricorn "$P --skip hall,forest,bark"
pk routes/gemini "$P"
pk routes/going-home "$P"
pk routes/keep-up "$P"
pk routes/leo "$P && python3 -B squeeze.py"
pk routes/libra "$P"
pk routes/pisces "$P --out The-13th-Sign-Pisces.html"
pk routes/regents "$P && python3 -B ../leo/squeeze.py ../regents/The-13th-Sign-The-Regents.html"
pk routes/rivalry "$P --out The-13th-Sign-Rivalry.html && python3 -B ../leo/squeeze.py ../rivalry/The-13th-Sign-Rivalry.html"
pk routes/sagittarius "$P --skip hall,forest,bark"
pk routes/scorpio "$P"
pk routes/taurus "$P --skip hall,forest,bark"
pk routes/virgo "$P"
pk observatory/road "$P --skip hall --out The-13th-Sign-Pisces-Road.html"
(cd racekit && python3 -B pack.py | tail -1)
echo repacked
