#!/bin/sh
# ./scripts/ping-music.sh [riff|drums|melody|all]
# Each take gets a full preview and, if the beat is stable, a 48-bar loop.
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
take=${1:-riff}
case "$take" in
  riff|drums|melody|all) ;;
  *) echo "Usage: $0 [riff|drums|melody|all]" >&2; exit 2 ;;
esac

ace=$(command -v acemusic || printf '%s' '/Applications/ACE Music.app/Contents/MacOS/acemusic')
if [ ! -x "$ace" ]; then
  echo 'ACE Music が見つかりません。アプリのインストール先を確認してください。' >&2
  exit 1
fi
base=${LAST_CALL_OUTPUT:-$HOME/Music}
mkdir -p "$base"
out=$(mktemp -d "$base/LastCall-Ping-XXXXXX")
printf '出力先 %s\n' "$out"

band="Original instrumental battle theme for Ping, a fearless hunter and drummer in a late-night Tokyo arcade brawler. Early 2000s Japanese indie post-hardcore quartet in a tiny live house. Strict 192 BPM in 4/4, D minor. Two wiry overdriven guitars panned apart, picked bass with a gritty attack, close-miked acoustic kit up front. Dry, raw and clear. A cold bittersweet melody cuts across a frantic rhythm section. Start on beat one with a distinctive two-bar angular riff. Return to that riff after a short half-time breakdown without changing tempo. Keep playing through the final bar for looping. No vocals, chants, spoken words, synths, crowd sounds, fade or ending."
kit="Crisp sixteenth-note closed hats with offbeat openings, a cracking high snare with ghost notes, sharp cymbal attacks and short bursts of double-pedal kicks. Let the drummer answer guitar stops with fast snare rolls cascading down the rack toms to the floor tom."

render() {
  name=$1
  seed=$2
  prompt="$band $3 $kit"
  stem="$out/ping-$name"
  printf '%s\nseed=%s\n' "$prompt" "$seed" > "$stem.txt"
  if ! "$ace" run "$prompt" --lyrics '[Instrumental]' --duration 72 --seed "$seed" -o "$stem.flac"; then
    echo '生成に失敗しました。ACE Music の起動状態と上のエラーを確認してください。' >&2
    exit 1
  fi
  if ! command -v ffmpeg >/dev/null; then
    echo 'ffmpeg がないため、FLAC のみ保存しました。' >&2
    return
  fi
  ffmpeg -v error -i "$stem.flac" -ar 44100 -ac 2 -b:a 192k "$stem-preview.mp3"
  if ! python3 -c 'import numpy' 2>/dev/null; then
    echo 'ループ作成には Python 3 と NumPy が必要です。試聴用 MP3 を保存しました。' >&2
    return
  fi
  if python3 "$here/arcade-loop.py" "$stem.flac" "$stem-loop.mp3" 192 48 > "$stem-loop.txt"; then
    cat "$stem-loop.txt"
  else
    echo 'ループを作成できませんでした。試聴用 MP3 と原音を残します。' >&2
  fi
}

if [ "$take" = riff ] || [ "$take" = all ]; then
  render riff 19241 "Lead with dry down-picked low D stabs grouped 3+3+2, jagged chromatic octave jumps and sudden unison rests. A second guitar answers in clipped dissonant double stops. Open into a soaring minor refrain over racing eighth-note bass."
fi
if [ "$take" = drums ] || [ "$take" = all ]; then
  render drums 19242 "Make the drums the lead voice. Alternate a charging two-beat groove with syncopated kick runs locked to muted guitar accents. Trade four-bar phrases between bright ride bell and tight hi-hats. Cut both guitars for one beat before each explosive descending tom fill."
fi
if [ "$take" = melody ] || [ "$take" = all ]; then
  render melody 19243 "Evoke a deserted road in a sudden downpour. A lonely high-register guitar hook with a falling minor second and a wide upward leap, answered in contrary motion by the bass. Let ringing open strings clash against a relentless low guitar ostinato. Twin guitars harmonize only on the refrain."
fi
