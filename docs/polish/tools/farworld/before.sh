#!/bin/bash
# w3-farworld: far views of the road pages. bash docs/polish/tools/farworld/before.sh <before|after> [page ...]
cd "$(dirname "$0")/../../../.."
W=${1:-before};shift
S="docs/polish/tools/slot.sh"; [ -n "$FW_INSLOT" ] && S=/dev/null
J="node docs/polish/tools/farworld/page.mjs"
O=docs/polish/shots/farworld/$W
want(){ [ $# -eq 0 ] && return 0; for p in $PAGES; do [ "$p" = "$1" ] && return 0; done; return 1; }
PAGES="$*"
run(){ want "$1" || return 0; if [ -n "$FW_INSLOT" ]; then $J "$2" "$O/$1" "$3" "$4"; return; fi; bash $S $J "$2" "$O/$1" "$3" "$4"; }
run regents 'routes/regents/The-13th-Sign-The-Regents.html#alone&m=saturday&s=regents' '[["r1250-ese",1250,118,3,0,55],["r2700-ese",2700,120,3,1,55],["r2700-sse",2700,150,3,0,55],["r4400-ese",4400,128,3,1,55],["r4400-sw",4400,200,3,0,55]]'
run rivalry 'routes/rivalry/The-13th-Sign-Rivalry.html#alone&m=sunday&s=rivalry' '[["v700-ese",700,123,3,1,55],["v700-wnw",700,290,3,1,55],["v2000-ese",2000,118,3,1,55],["v2000-wnw",2000,290,3,1,55]]'
run aquarius 'routes/aquarius/The-13th-Sign-Aquarius.html#alone&m=sunday&s=aquarius' '[["a3160-bridge",3160,119,3,-1,55],["a3160-sse",3160,150,3,-1,55],["a4000-ese",4000,110,3,0,55]]'
run cancer 'routes/cancer/The-13th-Sign-Cancer.html#alone&m=saturday&s=coast-road' '[["c-3000-nw",-3000,320,3,1,55],["c-1500-sw",-1500,250,3,1,55],["c-1500-e",-1500,80,3,1,55],["c500-sw",500,240,3,0,55],["c1500-s",1500,180,3,0,55]]'
run capricorn 'routes/capricorn/The-13th-Sign-Capricorn.html#alone&m=sunday&s=capricorn' '[["p4465-ne",4465,60,3,-2,55],["p4465-w",4465,250,3,-2,55],["p6900-e",6900,75,3,0,55],["p3000-sw",3000,230,3,-1,55]]'
run sagittarius 'routes/sagittarius/The-13th-Sign-Sagittarius.html#alone&m=saturday&s=sagittarius' '[["g1500-ne",1500,60,3,0,55],["g3500-n",3500,0,3,0,55],["g3500-e",3500,80,3,0,55],["g6000-ese",6000,110,3,0,55],["g8800-se",8800,125,3,0,55]]'
run taurus 'routes/taurus/The-13th-Sign-Taurus.html#alone&m=saturday&s=taurus' '[["t0-ne",0,45,3,1,55],["t0-n",0,0,3,1,55],["t800-e",800,75,3,1,55]]'
run keep-up 'routes/keep-up/The-13th-Sign-Keep-Up.html#alone&m=friday&s=keep-up' '[["k2205-bay",2205,12,3,-2,55],["k2296-bay",2296,18,3,-2,55],["k4700-bridge",4700,2,3,0,55],["k5500-west",5500,280,3,0,55],["k5500-east",5500,90,3,0,55],["k6100-heights",6100,30,3,2,55]]'
run scorpio 'routes/scorpio/The-13th-Sign-Scorpio.html#alone&m=saturday&s=scorpio' '[["s900-e",900,90,3,1,55],["s900-bridge",900,193,3,2,55]]'
run libra 'routes/libra/The-13th-Sign-Libra.html#alone&m=saturday&s=libra-road' '[["l5500-west",5500,280,3,0,55],["l5500-east",5500,95,3,0,55]]'
run gemini 'routes/gemini/The-13th-Sign-Gemini.html#alone&m=friday&s=gemini' '[["m900-e",900,90,3,1,55],["m900-se",900,140,3,1,55],["m3900-s",3900,180,3,2,55],["m900-bridge",900,193,3,2,55],["m900-light",900,129,3,1,55],["m3900-bridge",3900,192,3,2,55]]'
run pisces 'routes/pisces/The-13th-Sign-Pisces.html#alone&m=sunday&s=long-way-home' '[["i300-bridge",300,297,3,1,55],["i1500-dome",1500,252,3,2,55],["i3000-city",3000,104,3,1,55]]'
run obsroad 'observatory/road/The-13th-Sign-Pisces-Road.html#alone&m=sunday&s=observatory-road' '[["o100-bridge",100,354,3,1,55],["o1650-city",1650,192,3,2,55],["o3000-city",3000,203,3,-3,55],["o4300-city",4300,215,4,-6,55]]'
run aries 'routes/aries/The-13th-Sign-Aries.html#alone&m=friday&s=aries' '[["a500-bridge",500,222,3,1,55],["a2500-dome",2500,181,3,2,55],["a2500-light",2500,108,3,1,55]]'
run siberia 'routes/altair-to-siberia/The-13th-Sign-Altair-to-Siberia.html#alone&m=friday&s=cruise' '[["z500-dome",500,161,3,1,55],["z2500-north",2500,180,3,1,55],["z4400-light",4400,146,3,1,55]]'
