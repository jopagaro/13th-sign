#!/bin/bash
set -e
python3 mix.py
ffmpeg -hide_banner -loglevel error -y -framerate 24 -start_number 0 -i frames/%05d.jpg -i mix.wav -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,fade=t=out:st=75.29:d=0.69' -c:v libx264 -preset veryfast -crf 16 -threads 6 -pix_fmt yuv420p -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:a aac -b:a 192k -movflags +faststart -metadata title="The 13th Sign  /  Ridge Gate" -shortest Ridge-Gate.mp4
ffprobe -loglevel error -show_entries stream=codec_name,duration,width,height,nb_frames,sample_rate -of csv Ridge-Gate.mp4
