# bash ba.sh SET VIEW...: before|after pairs per car into docs/polish/shots/r-cars/ba/<SET>-<VIEW>.jpg
cd "/Users/johnpaulroche/coding projects/Racing/wt-master/docs/polish/shots/r-cars"; S=../../tools/r-cars/sheet.py; set=$1; shift
for v in "$@"; do rm -rf ba/tmp; mkdir -p ba/tmp; L=()
 for f in before/$set-*-$v.jpg; do b=$(basename $f .jpg); [ -f after/$b.jpg ] || continue; n=${b#$set-}; cp $f "ba/tmp/before ${n}.jpg"; cp after/$b.jpg "ba/tmp/AFTER ${n}.jpg"; L+=("ba/tmp/before ${n}.jpg" "ba/tmp/AFTER ${n}.jpg"); done
 python3 $S ba/$set-$v.jpg 4 480 "${L[@]}"; done; rm -rf ba/tmp
