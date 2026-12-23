#!/bin/bash
# runs geo.mjs on every drivable page, one at a time, inside the slot limiter
cd "$(dirname "$0")/../../../../.."
while read -r page hash name; do
  [ -z "$page" ] && continue
  [ -f "docs/polish/tools/clipping/roads/out/$name.json" ] && continue
  echo "### $name"; bash docs/polish/tools/slot.sh node docs/polish/tools/clipping/roads/geo.mjs "$page" "$hash" "$name"
done <<'L'
routes/keep-up/The-13th-Sign-Keep-Up.html alone&m=friday&s=keep-up keep-up
routes/gemini/The-13th-Sign-Gemini.html alone&m=friday&s=gemini gemini
routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html alone&m=friday&s=cruise altair-to-siberia
routes/going-home/The-13th-Sign-Going-Home.html alone&m=friday&s=race-home going-home
routes/leo/The-13th-Sign-Leo.html alone&m=saturday&s=leo leo
routes/libra/The-13th-Sign-Libra.html alone&m=saturday&s=libra-race libra
routes/regents/The-13th-Sign-The-Regents.html alone&m=saturday&s=regents regents
routes/cancer/The-13th-Sign-Cancer.html alone&m=saturday&s=cancer cancer
routes/taurus/The-13th-Sign-Taurus.html alone&m=saturday&s=taurus taurus
routes/sagittarius/The-13th-Sign-Sagittarius.html alone&m=saturday&s=sagittarius sagittarius
routes/virgo/The-13th-Sign-Virgo.html alone&m=saturday&s=virgo virgo
routes/scorpio/The-13th-Sign-Scorpio.html alone&m=saturday&s=scorpio scorpio
routes/rivalry/The-13th-Sign-Rivalry.html alone&m=sunday&s=rivalry rivalry
routes/capricorn/The-13th-Sign-Capricorn.html alone&m=sunday&s=capricorn capricorn
routes/aquarius/The-13th-Sign-Aquarius.html alone&m=sunday&s=aquarius aquarius
routes/pisces/The-13th-Sign-Pisces.html alone&m=sunday&s=long-way-home pisces
observatory/road/The-13th-Sign-Pisces-Road.html alone&m=sunday&s=observatory-road observatory-road
L
