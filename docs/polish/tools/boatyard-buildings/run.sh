#!/bin/bash
# run.sh <jobs.json> <outdir under shots/boatyard-buildings>: one page at a time, through the slot limiter
cd "/Users/johnpaulroche/coding projects/Racing/wt-master"
OUT=../../shots/boatyard-buildings/$2 bash docs/polish/tools/slot.sh node docs/polish/tools/boatyard-buildings/jshoot.mjs docs/polish/tools/boatyard-buildings/$1
