#!/bin/sh
# Generate audition tracks sequentially. Never play audio or replace game assets.
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
ace=$(command -v acemusic || printf '%s' '/Applications/ACE Music.app/Contents/MacOS/acemusic')
dest=$(mktemp -d "${LAST_CALL_OUTPUT:-$HOME/Music}/LastCall-Battle-XXXXXX")
printf 'Output: %s\n' "$dest"
render() {
  name=$1 bpm=$2 seed=$3 description=$4
  "$ace" run "Instrumental only, Japanese 1990s arcade action soundtrack in a late-night Tokyo jazz bar. $bpm BPM, steady 4/4 D minor. $description Start on beat one with the full groove. Repeat an eight-bar riff with variations, no tempo changes, no intro or fade, no voice, no crowd, leave room for game sounds." --lyrics '[Instrumental]' --duration 46 --seed "$seed" -o "$dest/$name.flac"
  python3 "$here/arcade-loop.py" "$dest/$name.flac" "$dest/$name.mp3" "$bpm" 16 || {
    echo "Beat matching failed. Saving the full audition instead." >&2
    ffmpeg -v error -y -i "$dest/$name.flac" -af loudnorm=I=-18:TP=-2:LRA=8 -ar 44100 -b:a 160k "$dest/$name.mp3"
  }
  printf '<h2>%s</h2><audio controls loop preload="metadata" src="%s.mp3"></audio>\n' "$name" "$name" >> "$dest/index.html"
}
echo '<!doctype html><meta charset="utf-8"><title>Last Call</title><style>body{background:#141126;color:#ffda95;font:18px system-ui;margin:8vh auto;max-width:440px}audio{width:100%}</style><h1>LAST CALL</h1>' > "$dest/index.html"
case ${1:-battle} in
stages)
render alley 128 66128 "Neon alley outside a Japanese izakaya, danceable city pop funk. Tight syncopated finger bass, ska upstrokes, punchy rimshot, electric piano stabs. Muted trumpet and alto sax trade short rising hooks over a persistent walking groove."
render club 144 66144 "Basement Tokyo nightclub, four-on-the-floor piano house with filtered disco bass. Chopped Rhodes chords, crisp hi-hats, little FM arpeggios and one unforgettable bright syncopated brass hook. Steady kick throughout, no breakdown."
render fever 144 66244 "A short explosive arcade jackpot dance break. Start instantly at peak energy with a three-note brass fanfare, doubled by octave synths, rolling snare fills, slap bass and rapid syncopated breakbeats. Tight jubilant call and response, one clear motif, no buildup."
;;
battle)
render battle 112 66112 "Driving danceable acid jazz funk. Bouncy slapped electric bass, punchy kick and snare, crisp Rhodes chords on the offbeats. A catchy muted trumpet riff answered by a short sparkling FM synth, energetic and playful."
render boss 156 66156 "Frenetic jazz rock boss battle. Relentless fast breakbeat, overdriven bass ostinato, staccato brass stabs, distorted rhythm guitar, sharp FM synth doubling a defiant trumpet hook, escalating dramatic fills resolving back to the downbeat."
;;
*) echo 'Choose battle or stages' >&2; exit 1;;
esac
printf 'Preview: %s/index.html\n' "$dest"
