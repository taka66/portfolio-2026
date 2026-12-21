#!/bin/sh
# ./scripts/mura-music.sh [vocal|rhodes|coast|all]
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
take=${1:-vocal}
case "$take" in
  vocal|rhodes|coast|all) ;;
  *) echo "Usage: $0 [vocal|rhodes|coast|all]" >&2; exit 2 ;;
esac
ace=${ACE_BIN:-$(command -v acemusic || printf '%s' '/Applications/ACE Music.app/Contents/MacOS/acemusic')}
[ -x "$ace" ] || { echo 'ACE Music が見つかりません。ACE_BIN で指定できます。' >&2; exit 1; }
base=${LAST_CALL_OUTPUT:-$HOME/Music}
mkdir -p "$base"
out=$(mktemp -d "$base/LastCall-Mura-XXXXXX")
printf '出力先 %s\n' "$out"

theme="Original late-night lo-fi chill pop for Mura. A mellow blend of American indie pop, alternative R&B and neo-soul. Constant 88 BPM in 4/4, F sharp minor with a warm lift to A major. Watching amber streetlights glide across the back seat of a taxi after the last train. Intimate, quietly euphoric, a little wistful. A soft rounded kick, dry rim clicks just behind the beat, lightly swung sixteenth-note hats and a warm syncopated electric bass keep the car rolling. Velvet electric piano ninth chords, muted clean guitar and a hazy analog pad. A distinct three-note pickup returns every four bars with a different ending. Warm tape color, clear low end, gentle highs. Groove from the first beat. No street sounds, vinyl crackle, rap, EDM drops or tempo changes."
lyrics=$(cat <<'LYRICS'
[Intro]
[Instrumental]

[Verse]
Just one glass, I promised you
Now the chairs are on the bar
You pick a thread off my sleeve
I watch you flag a car

[Pre-Chorus]
Cardamom on my coat
Your street coming up too soon

[Chorus]
Take the long way, take the long way
Let the meter run
Every time the light turns green
I wish we'd hit another one

[Instrumental Break]

[Verse]
First train crossing overhead
Silver windows turning gold
Your hand slips into mine
Half a block from home

[Chorus]
Take the long way, take the long way
Let the meter run
Every time the light turns green
I wish we'd hit another one

[Instrumental]
LYRICS
)

render() {
  stem="$out/mura-$1"
  prompt="$theme $3"
  printf '%s\nseed=%s\n%s\n' "$prompt" "$2" "$4" > "$stem.txt"
  if ! "$ace" run "$prompt" --lyrics "$4" --duration 98 --seed "$2" -o "$stem.flac"; then
    echo '生成できませんでした。ACE Music の起動状態と上のエラーを確認してください。' >&2
    exit 1
  fi
  if ! command -v ffmpeg >/dev/null; then
    echo 'ffmpeg がないため FLAC のみ保存しました。' >&2
    return
  fi
  ffmpeg -v error -i "$stem.flac" -ar 44100 -ac 2 -b:a 192k "$stem-preview.mp3"
  # Preserve whole sung phrases. Choose the vocal cut by ear after auditioning.
  if [ "$1" = vocal ]; then return; fi
  if ! python3 -c 'import numpy' 2>/dev/null; then
    echo 'ループ作成には Python 3 と NumPy が必要です。' >&2
    return
  fi
  if python3 "$here/arcade-loop.py" "$stem.flac" "$stem-loop.mp3" 88 32 > "$stem-loop.txt"; then
    cat "$stem-loop.txt"
  else
    echo '拍を検出できませんでした。試聴用 MP3 と原音を残します。' >&2
  fi
}

if [ "$take" = vocal ] || [ "$take" = all ]; then
  render vocal 8801 "English female alto singing close to the mic in a warm low register. Conversational phrasing, unhurried vowels and a smile in the voice. Sing Take the long way twice on a falling three-note hook, with airy doubled harmonies on the repeat. Leave space for little guitar replies. No belting. Two bars intro, eight bars verse, four bars pre-chorus, six bars chorus, four bars instrumental, four bars second verse, six bars chorus, two bars instrumental." "$lyrics"
fi
if [ "$take" = rhodes ] || [ "$take" = all ]; then
  render rhodes 8802 "Instrumental game loop. A close, slightly detuned Rhodes carries a simple hummable melody above a lazy bass pocket. Short octave guitar answers on the offbeats. Let the hook bloom into wide major seventh chords, then settle back to the opening vamp. Keep the pulse audible throughout. No vocals or vocal chops. Finish in the opening groove without fading." '[Instrumental]'
fi
if [ "$take" = coast ] || [ "$take" = all ]; then
  render coast 8803 "Instrumental coastal night drive. A clean electric guitar with slow chorus and short stereo echoes plays a lyrical upper-register hook. Low synth bass and a gently pumping pad under a crisp two-step beat. Add a shimmering high guitar harmony like the first pale sunrise across the bay. Bring back the opening riff for the final four bars. No voices, breakdown or fade." '[Instrumental]'
fi
