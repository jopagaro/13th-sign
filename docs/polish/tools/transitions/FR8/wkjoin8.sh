#!/bin/bash
# transitions (FR fork): FR8's join in the Mac app's WebKit (new bundle, B opened ahead and parked), A's step ended by hand as wkall.sh does.
R="$(cd "$(dirname "$0")/../../../../.." && pwd)"; cd "$R"
bash docs/polish/tools/transitions/wkjoin.sh new "siberia/The-13th-Sign-Siberia.html#alone&m=friday&s=going-home" 'Sign13.goal();Sign13.mission.complete(undefined,{force:true});1' parked 2>&1 | grep -E "JOIN READY|JOIN DONE|JOIN ADOPT|PRELOAD|SKIP|PLAYED SCENE|JOIN MEMORY|ERROR|REJECTED|CRASH|UNTIL TIMEOUT|\"page\"" | cut -c1-260
