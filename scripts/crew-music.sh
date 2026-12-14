#!/bin/sh
set -eu
ace=$(command -v acemusic || printf %s "/Applications/ACE Music.app/Contents/MacOS/acemusic")
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
out=$(mktemp -d "${LAST_CALL_OUTPUT:-$HOME/Music}/LastCall-Crew-XXXXXX")
echo "$out"
make_theme(){
 "$ace" run "Instrumental only. Late night Tokyo 16-bit bar brawler arcade soundtrack, $2 BPM D minor steady 4/4 groove. $4 Full energy from first downbeat. Memorable eight bar repeated hook with fills and one contrasting solo. No vocals, no ambient effects, no intro or outro, no tempo changes." --lyrics '[Instrumental]' --duration 44 --seed "$3" -o "$out/$1.flac"
}
make_theme mune 116 80116 "Slap bass takes the lead, popping octaves in conversation with smoky Rhodes chords. Tight jazz funk drums, short bluesy muted trumpet responses."
make_theme megu 136 80136 "Uptempo Japanese garage ska rock, bright twangy overdriven electric guitar riff, fast picked bass, driving drums with a crisp snare and rowdy brass stabs."
make_theme tai 144 80144 "Festival EDM house. Punchy four on the floor kick, sidechained detuned synth chords, syncopated club bass, euphoric octave synth hook and clean filtered snare builds."
python3 "$here/crew-mix.py" "$out" "$out/mune.flac" "$out/megu.flac" "$out/tai.flac"
echo '<!doctype html><meta charset="utf-8"><title>LAST CALL</title><body style="background:#130f24;color:#ffce70;font:18px monospace;max-width:400px;margin:auto">' > "$out/index.html"
for name in mune megu tai; do
  printf '<h2>%s</h2>Battle<br><audio controls loop src="%s.mp3"></audio><br>Super<br><audio controls src="%s-super.mp3"></audio>\n' "$name" "$name" "$name" >> "$out/index.html"
done
echo "Preview: $out/index.html"
