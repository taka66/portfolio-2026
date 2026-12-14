#!/bin/sh
# Generate an audition copy only. No playback or changes to published audio.
set -eu
ace=$(command -v acemusic || printf '%s' '/Applications/ACE Music.app/Contents/MacOS/acemusic')
dest=$(mktemp -d "$HOME/Music/LastCall-XXXXXX")
printf 'Output: %s\n' "$dest"
"$ace" run "Instrumental only, late night Tokyo cocktail bar, jazz funk arcade title theme. 96 BPM, 4/4, D minor. Start immediately with tight syncopated warm electric bass, brushed rim clicks and mellow Rhodes ninth chords. Catchy muted trumpet call and FM synth response, playful electric piano solo, reprise the riff. Warm clear mix, space for game sound effects. No singing or speech." --lyrics '[Instrumental]' --duration 40 --seed 66096 -o "$dest/lounge.flac"
if command -v ffmpeg >/dev/null; then
  ffmpeg -nostdin -v error -i "$dest/lounge.flac" -af loudnorm=I=-18:TP=-2:LRA=8 -ar 44100 -b:a 160k "$dest/lounge.mp3"
fi
