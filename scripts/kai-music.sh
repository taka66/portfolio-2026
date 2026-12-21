#!/bin/sh
# ./scripts/kai-music.sh [brass|chants|chance|all]
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
take=${1:-brass}
case "$take" in
  brass|chants|chance|all) ;;
  *) echo "Usage: $0 [brass|chants|chance|all]" >&2; exit 2 ;;
esac
ace=${ACE_BIN:-$(command -v acemusic || printf '%s' '/Applications/ACE Music.app/Contents/MacOS/acemusic')}
[ -x "$ace" ] || { echo 'ACE Music が見つかりません。ACE_BIN で指定できます。' >&2; exit 1; }
base=${LAST_CALL_OUTPUT:-$HOME/Music}
mkdir -p "$base"
out=$(mktemp -d "$base/LastCall-Kai-XXXXXX")
printf '出力先 %s\n' "$out"

theme="Compose an original Japanese baseball cheering song for Kai, a batter stepping up in the bottom of the ninth. A small live oendan brass band in the outfield bleachers of a Japanese summer night game. Straight 4/4 at a steady 148 BPM. Bright slightly ragged unison trumpets in a comfortable singing range, short trombone answers, tuba on downbeats. A deep Japanese odaiko, snare rolls and pairs of plastic megaphones clacking in sync. A very catchy four-bar tune with rests for two sharp claps, repeated with a rising answer. Start on beat one. Keep a constant pulse and return to the opening phrase in the last four bars for looping. No commentary, existing team songs, stadium organ, electronic dance drops, fade or final cadence."
lyrics=$(cat <<'LYRICS'
[Intro]
[Instrumental]

[Chant]
かっとばせー！ カイ！
かっとばせー！ カイ！

[Chorus]
今だ　振り抜け　カイ！
夜空をこえて
看板こえて　商店街
うちの店まで　飛ばせ！

[Instrumental Break]

[Chant]
もう一本！ もう一本！
カイ！ カイ！ カイ！ カイ！

[Chorus]
今だ　振り抜け　カイ！
夜空をこえて
看板こえて　商店街
うちの店まで　飛ばせ！

[Instrumental]
LYRICS
)

render() {
  stem="$out/kai-$1"
  prompt="$theme $3"
  printf '%s\nseed=%s\n%s\n' "$prompt" "$2" "$4" > "$stem.txt"
  if ! "$ace" run "$prompt" --lyrics "$4" --duration 72 --seed "$2" -o "$stem.flac"; then
    echo '生成できませんでした。ACE Music の起動状態と上のエラーを確認してください。' >&2
    exit 1
  fi
  if ! command -v ffmpeg >/dev/null; then
    echo 'ffmpeg がないため FLAC のみ保存しました。' >&2
    return
  fi
  ffmpeg -v error -i "$stem.flac" -ar 44100 -ac 2 -b:a 192k "$stem-preview.mp3"
  # Preserve whole sung phrases. Choose the vocal cut by ear after auditioning.
  if [ "$1" = chants ]; then return; fi
  if ! python3 -c 'import numpy' 2>/dev/null; then
    echo 'ループ作成には Python 3 と NumPy が必要です。' >&2
    return
  fi
  if python3 "$here/arcade-loop.py" "$stem.flac" "$stem-loop.mp3" 148 32 > "$stem-loop.txt"; then
    cat "$stem-loop.txt"
  else
    echo '拍を検出できませんでした。試聴用 MP3 と原音を残します。' >&2
  fi
}


if [ "$take" = brass ] || [ "$take" = all ]; then
  render brass 14801 "Instrumental player anthem in B flat major. A lone trumpet pickup, then the whole brass section plays a buoyant octave leap and a descending three-note answer. Alternate four bars of melody with four bars of bouncing low brass. No voices." '[Instrumental]'
fi
if [ "$take" = chants ] || [ "$take" = all ]; then
  render chants 14802 "A Japanese crowd of men and women sings the words together, loudly and rhythmically, with an enthusiastic chant leader and a huge unison response on Kai. Alternate voices with trumpet-only phrases. No solo pop vocal." "$lyrics"
fi
if [ "$take" = chance ] || [ "$take" = all ]; then
  render chance 14803 "Instrumental bases-loaded chance theme. Tense D minor, clipped brass stabs on the offbeats, an insistent low ostinato and doubled drum strokes. Build into a triumphant F major trumpet countermelody before the minor riff returns. No vocals." '[Instrumental]'
fi
