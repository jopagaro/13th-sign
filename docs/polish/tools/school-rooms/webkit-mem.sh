#!/bin/bash
# webkit-mem.sh <page> <hash> : as webkit.sh, and samples the peak footprint of the WebContent process(es) that start during the run. Run through slot.sh.
S=/private/tmp/claude-501/s/722965113166/scratchpad/srapp/T13.app; G="$S/Contents/Resources/Game/opening"; R="$(cd "$(dirname "$0")/../../../.." && pwd)"
cp "$R/opening/$1" "$G/$1"
before=" $(pgrep -f com.apple.WebKit.WebContent | tr '\n' ' ') "
"$S/Contents/MacOS/ThirteenthSign" --check "opening/$1#$2" "until window.ready===true" "wait 20" "JSON.stringify({ready:window.ready,scenes:Object.keys(scenes||{})})" > /private/tmp/claude-501/s/722965113166/scratchpad/sr/wkmem.out 2>&1 &
app=$!; peak=0
while kill -0 $app 2>/dev/null; do
 for p in $(pgrep -f com.apple.WebKit.WebContent); do case "$before" in *" $p "*) continue;; esac
  m=$(footprint -p $p 2>/dev/null | awk '/phys_footprint_peak|Peak/ {for(i=1;i<=NF;i++) if($i ~ /^[0-9.]+$/){v=$i; u=$(i+1); if(u ~ /GB/) v=v*1024; if(u ~ /KB/) v=v/1024; print int(v); exit}}')
  [ -n "$m" ] && [ "$m" -gt "$peak" ] && peak=$m; done; sleep 2; done
tail -3 /private/tmp/claude-501/s/722965113166/scratchpad/sr/wkmem.out; echo "PEAK_MB $peak"
