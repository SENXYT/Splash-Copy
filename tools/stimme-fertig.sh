#!/usr/bin/env bash
# Rohaufnahmen (stimme-roh/*.wav) angleichen und als mp3 nach public/stimme legen
set -euo pipefail; cd "$(dirname "$0")/.."; mkdir -p public/stimme
still='silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.08'
for f in stimme-roh/*.wav; do n=$(basename "$f" .wav)
  ffmpeg -v error -y -i "$f" -af "$still,areverse,$still,afade=t=in:d=0.12,areverse,highpass=f=55,loudnorm=I=-17:TP=-1.5:LRA=11,apad=pad_dur=0.15" -ar 44100 -ac 1 -b:a 72k "public/stimme/$n.mp3" </dev/null; done
ls public/stimme | wc -l; du -sh public/stimme
