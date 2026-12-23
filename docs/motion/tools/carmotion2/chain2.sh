#!/bin/bash
cd "$(dirname "$0")"
while [ ! -f chain1.done ]; do sleep 10; done
bash run.sh after sc-after.log sc-car sc-bikes
bash run.sh before li-before.log li-start
bash run.sh after li-after.log li-start
bash run.sh before vi-before.log vi-in
bash run.sh after vi-after.log vi-in
echo done > chain2.done
