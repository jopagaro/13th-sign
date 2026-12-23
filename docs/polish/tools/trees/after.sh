cd "/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/tools/trees"
./run.sh after can "routes/cancer/The-13th-Sign-Cancer.html#alone&m=saturday&s=cancer" cancer.json
./run.sh after riv "routes/rivalry/The-13th-Sign-Rivalry.html#alone&m=sunday&s=rivalry" rivalry.json
./run.sh after cap "routes/capricorn/The-13th-Sign-Capricorn.html#alone&m=sunday&s=capricorn" capricorn.json
./run.sh after sag "routes/sagittarius/The-13th-Sign-Sagittarius.html#alone&m=saturday&s=sagittarius" sag.json
./run.sh after reg "routes/regents/The-13th-Sign-The-Regents.html#alone&m=saturday&s=regents" school-day.json
for p in "pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home" "leo/The-13th-Sign-Leo.html#alone&m=saturday&s=leo" "libra/The-13th-Sign-Libra.html#alone&m=saturday&s=libra-race" "aquarius/The-13th-Sign-Aquarius.html#alone&m=sunday&s=aquarius"; do echo "== $p"; ./run.sh load x "routes/$p" load.json; done
