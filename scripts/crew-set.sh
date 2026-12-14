#!/bin/sh
set -eu
ace=$(command -v acemusic || printf %s "/Applications/ACE Music.app/Contents/MacOS/acemusic")
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
out=$(mktemp -d "${LAST_CALL_OUTPUT:-$HOME/Music}/LastCall-Set-XXXXXX")
echo "$out"
make_theme(){
  "$ace" run "Original instrumental soundtrack for a late-night Tokyo bar arcade game. Steady $2 BPM, 4/4. $4 A repeating sixteen-bar form, first downbeat right at the start, strong melodic identity. No vocals, no spoken words, no crowd, no fade out." --lyrics '[Instrumental]' --duration "$5" --seed "$3" -o "$out/$1.flac"
}
make_theme mune 160 661160 "Japanese indie punk and alternative rock trio in a tiny basement live house, E minor. Two bars of scratchy overdriven guitar hooks answered by a gritty melodic pick bass, urgent live drums with a cracking snare. Loose downstrokes, stop-start rests, off-kilter octave jumps and rough feedback tails. Explode into wide open chords midway, end on a tight drum pickup to the riff. Dry, human, restless." 40
make_theme megu 100 661100 "Japanese sophisticated pop with a laid back soul shuffle, warm major sevenths, surprising chromatic passing chords and a wistful singable instrumental melody. Bars 1-4: sparse soft Rhodes and syncopated round bass, lazy cross-stick half-time feel. Bars 5-8: add swung hats and chanky clean rhythm guitar. Bars 9-12: full backbeat, layered bright strings, electric piano climbs. Bars 13-15: soaring brass response and lush full band climax. Bar 16 strips back to the opening Rhodes pickup. Build energy by layering, never accelerate." 52
make_theme tai 144 661144 "Festival EDM, punchy four-on-the-floor house kick, pumping sidechained sub, bright pitched synth stabs in D minor. A short catchy rising pluck hook opens into a snare roll, one beat of air, then a huge wide euphoric supersaw drop with an octave bass answer. Filter back to the pluck groove in the last bar. Clean club production, no acoustic band." 40
python3 "$here/crew-mix.py" --set "$out" "$out/mune.flac" "$out/megu.flac" "$out/tai.flac"
printf 'Preview: %s/index.html\n' "$out"
