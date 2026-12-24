#!/bin/bash
# before (left) | after (right), 640x360 a half, H.264 yuv420p, 30 fps: sbs.sh before.mp4 after.mp4 out.mp4 [before start s] [after start s] [seconds]
ffmpeg -y -loglevel error -ss ${4:-0} -i "$1" -ss ${5:-0} -i "$2" -filter_complex "[0:v]tpad=stop_mode=clone:stop_duration=4,scale=640:360,setsar=1[a];[1:v]tpad=stop_mode=clone:stop_duration=4,scale=640:360,setsar=1[b];[a][b]hstack=inputs=2,scale=out_range=tv,format=yuv420p[v]" -map "[v]" -t ${6:-6} -r 30 -c:v libx264 -crf 20 -pix_fmt yuv420p "$3"
