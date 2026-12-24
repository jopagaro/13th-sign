#!/bin/bash
# mk.sh: job-<name>.js = first line of views-<name>.js (const NEED=...) + lib.js + the rest
cd "$(dirname "$0")"; for j in "$@"; do (head -1 views-$j.js; cat lib.js; tail -n +2 views-$j.js) > job-$j.js; done
