#!/bin/sh
# ./scripts/naoto-music.sh [riff|melody|super|all]
# Each take gets a full preview and, if the beat is stable, a 96-bar loop.
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
take=${1:-riff}
case "$take" in
  riff|melody|super|all) ;;
  *) echo "Usage: $0 [riff|melody|super|all]" >&2; exit 2 ;;
esac

ace=${ACE_BIN:-$(command -v acemusic || printf '%s' '/Applications/ACE Music.app/Contents/MacOS/acemusic')}
if [ ! -x "$ace" ]; then
  echo 'ACE Music が見つかりません。アプリのインストール先を確認してください。' >&2
  exit 1
fi
base=${LAST_CALL_OUTPUT:-$HOME/Music}
mkdir -p "$base"
out=$(mktemp -d "$base/LastCall-Naoto-XXXXXX")
printf '出力先 %s\n' "$out"

band="One More Beer. Original instrumental arcade battle theme for Naoto, a heavyweight brawler cheering at the finish line and raising a glass with friends. 1990s Japanese melodic hardcore and skate punk. D major, straight 4/4. A raw three-piece band in a tiny live house. Crunchy distorted guitar, tight palm-muted downstrokes, bright open power chords and a soaring octave hook. Prominent melodic pick bass with walking fills. Fast two-beat punk drums, relentless kicks, cracking snare, racing hi-hats, explosive tom fills and cymbal crashes. Joyful chaos and a bittersweet memory of summer. Start on beat one with a memorable two-bar guitar riff. Let the guitar sing the chorus. Return to the opening groove and play through the last bar for seamless looping. No voices, lyrics, chants, crowd samples, synths, piano, orchestration, electronic beats, metal growls, glossy pop production, fade or final chord."

render() {
  name=$1
  seed=$2
  bpm=$3
  prompt="Steady $bpm BPM throughout. $band $4"
  stem="$out/naoto-$name"
  printf '%s\nseed=%s\n' "$prompt" "$seed" > "$stem.txt"
  if ! "$ace" run "$prompt" --lyrics '[Instrumental]' --duration 150 --seed "$seed" -o "$stem.flac"; then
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
  if python3 "$here/arcade-loop.py" "$stem.flac" "$stem-loop.mp3" "$bpm" 96 > "$stem-loop.txt"; then
    cat "$stem-loop.txt"
  else
    echo 'ループを作成できませんでした。試聴用 MP3 と原音を残します。' >&2
  fi
}

case "$take" in
  riff|all)
    render riff 20001 200 "Punchy stop-start riff answered by the bass. Burst into a double-time verse and a huge, uplifting chorus. Short half-time breakdown at the same tempo, four bars of solo bass, then a fast melodic guitar solo and a reprise of the main riff."
    ;;
esac
case "$take" in
  melody|all)
    render melody 20002 200 "Open with a high octave pickup on the downbeat and a falling four-note answer. Build a nostalgic singalong melody over D, A, B minor and G. Let the bass climb against the descending guitar. Drop to half-time briefly, then bring the hook back over a furious two-beat."
    ;;
esac
case "$take" in
  super|all)
    render super 22001 220 "SUPER mode. A breathless sprint to the finish line. Alternate clipped offbeat ska guitar upstrokes with full-throttle melodic punk. Bouncing bass runs, rapid snare pickups and sharp unison breaks. A triumphant octave refrain every eight bars. No horns."
    ;;
esac
