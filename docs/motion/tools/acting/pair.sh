#!/bin/bash
# side by side: before | after, 640x360 each half, H.264 yuv420p, 30 fps, into docs/motion/shots/showcase/w3-acting-<moment>.mp4
#   bash docs/motion/tools/acting/pair.sh <before-name> <after-name> <moment> [start-frame-before] [start-frame-after] [frames]
R="$(cd "$(dirname "$0")/../../../.." && pwd)";A=$R/docs/motion/shots/acting;O=$R/docs/motion/shots/showcase;mkdir -p "$O"
b=$1;a=$2;m=$3;sb=${4:-0};sa=${5:-0};n=${6:-240}
ffmpeg -y -loglevel error -framerate 30 -start_number $sb -i "$A/before/$b/%04d.jpg" -framerate 30 -start_number $sa -i "$A/after/$a/%04d.jpg" \
 -filter_complex "[0:v]scale=640:360[l];[1:v]scale=640:360[r];[l][r]hstack=inputs=2" \
 -frames:v $n -c:v libx264 -pix_fmt yuv420p -crf 21 -r 30 "$O/w3-acting-$m.mp4" && echo "$O/w3-acting-$m.mp4"
