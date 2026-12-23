#!/bin/bash
# mk.sh <jobname> <views-js-lines-file> : makes job-<jobname>.js = lib.js + views
cd "$(dirname "$0")"; cat lib.js "$2" > "job-$1.js"
