#!/bin/sh
# ./scripts/chi-music.sh [vocal|prism|coast|all]
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
take=${1:-vocal}
case "$take" in
  vocal|prism|coast|all) ;;
  *) echo "Usage: $0 [vocal|prism|coast|all]" >&2; exit 2 ;;
esac
ace=${ACE_BIN:-$(command -v acemusic || printf '%s' '/Applications/ACE Music.app/Contents/MacOS/acemusic')}
[ -x "$ace" ] || { echo 'ACE Music が見つかりません。ACE_BIN で指定できます。' >&2; exit 1; }
base=${LAST_CALL_OUTPUT:-$HOME/Music}
mkdir -p "$base"
out=$(mktemp -d "$base/LastCall-Chi-XXXXXX")
printf '出力先 %s\n' "$out"

theme="Original early-2000s Japanese summer dance-pop for Chi, a joyful karaoke-loving heroine. Constant 122 BPM, straight 4/4, bright A major with a brief turn to F sharp minor. Clear blue sky, sunlight sparkling on the sea, the little ache of knowing summer will end. Start on the downbeat with a memorable rising four-note hook. Bouncy four-on-the-floor kick, crisp snare on two and four, syncopated octave bass, offbeat clean electric guitar chops and sparkling synth arpeggios. Keep the verse light and close. Build through a rising bass line, leave a half-beat of air, then open the chorus wide with sustained high notes, lush strings and a bittersweet descending reply. Return to the opening hook over a steady beat. No tempo changes, festival drops, fade or final stop."
lyrics=$(cat <<'LYRICS'
[Intro]
[Instrumental]

[Verse]
炭酸のふたを開けたら
白いシャツまで夏になった
はしゃぎすぎだよって言うから
もっと大きな声で笑った

[Pre-Chorus]
帰りのバスが　坂をのぼる
ねえ　一本見送ろうか

[Chorus]
青が弾けた　君が笑った
海まで続く　長い下り坂
いつかこの日を　懐かしむなら
今はもう少し　風を追い越そう

[Instrumental Break]

[Chorus]
青が弾けた　君が笑った
あの日の歌の　続きが聴きたい
明日のことは　まだ知らないで
もう一度だけ　夏を歌おう

[Instrumental]
LYRICS
)

render() {
  stem="$out/chi-$1"
  prompt="$theme $3"
  printf '%s\nseed=%s\n%s\n' "$prompt" "$2" "$4" > "$stem.txt"
  if ! "$ace" run "$prompt" --lyrics "$4" --duration 79 --seed "$2" -o "$stem.flac"; then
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
  if python3 "$here/arcade-loop.py" "$stem.flac" "$stem-loop.mp3" 122 32 > "$stem-loop.txt"; then
    cat "$stem-loop.txt"
  else
    echo '拍を検出できませんでした。試聴用 MP3 と原音を残します。' >&2
  fi
}

if [ "$take" = vocal ] || [ "$take" = all ]; then
  render vocal 12261 "Japanese lyrics. Warm, clear female lead with a smiling conversational verse and long, effortless open vowels in the chorus. Sing the title phrase on the rising hook. Natural breaths, light vibrato at phrase ends and delicate high harmonies on the last refrain. No shouting. Four bars of instrumental hook, eight-bar verse, four-bar lift, eight-bar chorus, four-bar guitar answer, eight-bar final chorus and four bars of instrumental hook." "$lyrics"
fi
if [ "$take" = prism ] || [ "$take" = all ]; then
  render prism 12262 "Purely instrumental arcade battle loop. A clear glassy bell synth doubles a warm singing saw lead in octaves. Let the hook soar in the chorus over bright piano chords and answering string runs. Keep the low end clean and the beat propulsive. No voices or vocal samples." '[Instrumental]'
fi
if [ "$take" = coast ] || [ "$take" = all ]; then
  render coast 12263 "Purely instrumental. A bright chorus-treated electric guitar sings the melody in long bends over brisk acoustic strumming and a buoyant live bass. Shimmering synth echoes fill the gaps. A brief wistful minor bridge gives way to a sunlit full-band chorus. No voices or vocal samples." '[Instrumental]'
fi
