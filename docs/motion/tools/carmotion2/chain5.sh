#!/bin/bash
cd "$(dirname "$0")"
while [ ! -f chain4.done ]; do sleep 10; done
bash run.sh before vi-before.log vi-in
bash run.sh after riv-after2.log riv-arrive riv-out
echo ok > chain5.done
