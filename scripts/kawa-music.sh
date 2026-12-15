#!/bin/sh
# Generate audition takes. The game assets are never overwritten here.
set -eu
ace=${ACE_BIN:-$(command -v acemusic || printf %s "/Applications/ACE Music.app/Contents/MacOS/acemusic")}
out=$(mktemp -d "${LAST_CALL_OUTPUT:-$HOME/Music}/Kawa-XXXXXX")
echo "$out"
seed=${SEED:-4794}
band="Original instrumental Japanese indie rock quartet in a small live house. Breezy, cheeky, bittersweet, infectious Osaka guitar pop. Two bright clean electric guitars trading palm-muted offbeat sixteenth-note chops and short slightly frayed melodic hooks, fat melodic picked bass with octave skips, dry punchy live drums and crisp snare. Straight 4/4, no jazz, no swing, no piano, no horns, no vocals or crowd. Tight band playing from beat one. No fade."
take(){
  "$ace" run "$band $4" --lyrics '[Instrumental]' --duration "$2" --seed "$3" -o "$out/$1.flac"
}
take kawa 48 "$seed" "94 BPM with busy double-time energy. A 16 bar loop in A major. Start with a two-bar guitar call answered by a descending bass run. Open up into ringing chorus chords at bar nine. Return to the first downbeat after a short snare pickup in bar sixteen."
take kawa-super 15 "$((seed+1))" "158.25 BPM. A punchy live encore, immediate unison guitar hook, double-tracked crunchy chords, tambourine, driving eighths, big group stop on the downbeat after four bars."
# Override these offsets after listening to the raw takes if the downbeats drift.
cat > "$out/render.sh" <<'RENDER'
#!/bin/sh
set -eu
cd "$(dirname "$0")"
ffmpeg -v error -y -ss "${LOOP_START:-0}" -i kawa.flac -af 'atrim=end=40.851064,afade=t=in:d=0.005,afade=t=out:st=40.836:d=0.015,loudnorm=I=-15:TP=-1.5:LRA=8' -ar 44100 -ac 2 -b:a 192k kawa.mp3
ffmpeg -v error -y -ss "${SUPER_START:-0}" -i kawa-super.flac -af 'atrim=end=6,afade=t=out:st=5.8:d=0.2,loudnorm=I=-15:TP=-1.5:LRA=8' -ar 44100 -ac 2 -b:a 192k kawa-super.mp3
RENDER
sh "$out/render.sh"
printf 'Preview in %s\n' "$out"
