#!/bin/sh
# LAST CALL / 深夜の共作 — Asa × Kawa
# sh asa-kawa-esper.sh          ギター主導
# TAKE=2 sh asa-kawa-esper.sh   ベース主導
# 既存のゲーム音源や前回のテイクは変更しない。
set -eu
take=${TAKE:-1}
case "$take" in
  1) phrase="The electric guitar starts a bright, singable two-bar question on the high strings. Leave the last two beats empty for a springy descending bass answer. Repeat with a tiny change to the last note. The acoustic guitar slips in with two dry, clipped upstrokes." ;;
  2) phrase="The bass leads with a nimble rising pickup, a leap and a little slide back down. The electric guitar answers a beat late with a short falling phrase. The acoustic guitar lets a high open string ring across the bar line. On the repeat, bass and electric guitar briefly land together." ;;
  *) echo 'TAKE は 1 または 2 を指定してください。' >&2; exit 1 ;;
esac
seed=${SEED:-$((76140 + take))}
ace=${ACE_BIN:-$(command -v acemusic || printf %s '/Applications/ACE Music.app/Contents/MacOS/acemusic')}
[ -x "$ace" ] || { echo 'ACE Music が見つかりません。ACE_BIN を指定してください。' >&2; exit 1; }
command -v ffmpeg >/dev/null || { echo 'ffmpeg が必要です。' >&2; exit 1; }
out=$(mktemp -d "${LAST_CALL_OUTPUT:-$HOME/Music}/Asa-Kawa-Esper-XXXXXX")
echo "$out"
prompt="Original instrumental Japanese indie guitar pop. A clean electric guitar and a melodic picked electric bass share the lead, equally clear and up front. A lightly muted steel-string acoustic guitar answers from the other side. Small live drum kit. These four instruments only. Straight eighth-note rock beat at 120 BPM, dry snare on two and four, light closed hi-hat, steady kick. Keep the beat simple and let the strings create the syncopation. $phrase The lead tone is thin, glassy and gently wavering with a hint of chorus. The bass is warm with a clear pick attack. Relaxed, slightly deadpan, breezy with a wistful undertone. Start directly on the hook. In the middle eight bars, let the two guitars briefly harmonize, then return to the hook. Small-room recording with space between notes. No piano, keyboards, synths, horns, vocals, slap bass, swing or heavy distortion."
printf '%s\n' "$prompt" > "$out/prompt.txt"
printf 'TAKE=%s SEED=%s\n' "$take" "$seed" > "$out/settings.txt"
"$ace" run "$prompt" --lyrics '[Instrumental]' --duration 40 --seed "$seed" -o "$out/asa-duet.flac"
cat > "$out/render.sh" <<'RENDER'
#!/bin/sh
set -eu
cd "$(dirname "$0")"
# START は好きなフレーズの開始秒。小数も指定可能。
start=${START:-0}
awk -v n="$start" 'BEGIN {exit !(n ~ /^[0-9]+([.][0-9]+)?$/ && n<=34)}' || { echo 'START は0〜34秒で指定してください。' >&2; exit 1; }
ffmpeg -v error -y -ss "$start" -i asa-duet.flac -af 'atrim=end=6,asetpts=PTS-STARTPTS,loudnorm=I=-15:TP=-1.5:LRA=8,aresample=44100,afade=t=in:d=0.005,afade=t=out:st=5.86:d=0.14' -ac 2 -b:a 192k "clip-$start.mp3"
cp "clip-$start.mp3" asa-super.mp3
RENDER
for offset in 0 8 16 24; do START=$offset sh "$out/render.sh"; done
cp "$out/clip-0.mp3" "$out/asa-super.mp3"
printf '全体　%s/asa-duet.flac\n6秒候補　clip-0 / 8 / 16 / 24.mp3\n選び直す例　START=8 sh "%s/render.sh"\n' "$out" "$out"
