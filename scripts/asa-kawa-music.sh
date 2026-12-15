#!/bin/sh
# 深夜の共作 — ギターとベースが主旋律を交代する3ピース。既存曲は変更しない。
set -eu
ace=${ACE_BIN:-$(command -v acemusic || printf %s "/Applications/ACE Music.app/Contents/MacOS/acemusic")}
[ -x "$ace" ] || { echo "ACE Music が見つかりません。ACE_BIN を指定してください。" >&2; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg が必要です" >&2; exit 1; }
out=$(mktemp -d "${LAST_CALL_OUTPUT:-$HOME/Music}/Asa-Kawa-Groove-XXXXXX")
echo "$out"
band="Guitar-driven Japanese indie pop, instrumental three-piece: ONE bright clean electric guitar, ONE very audible melodic electric bass guitar and tight live drums ONLY. Upbeat, nimble and breezy, slightly wistful. Straight 4/4, 120 BPM. Start in the middle of a catchy groove, both string instruments up front from the first beat. Short high-register guitar phrases leave gaps for the round, punchy picked bass to answer with a bouncing counter-melody. The guitar mutes while the bass moves, the bass holds while the guitar sings. Light dry snare, crisp closed hi-hat, no fills over the hook. Natural amp tone, subtle chorus, intimate live band. No keys, piano, Rhodes, synth, pads, horns, vocals or swing."
case "${TAKE:-1}" in
  1) hook="Springy offbeat guitar chops and a playful descending bass reply. Repeat the hook with a small twist." ;;
  2) hook="Bass leads with skipping octaves and a quick melodic pickup. A thin twangy electric guitar answers with a rising three-note motif." ;;
  *) echo 'TAKE=1 または TAKE=2 を指定してください' >&2; exit 1 ;;
esac
"$ace" run "$band $hook" --lyrics '[Instrumental]' --duration 32 --seed "${SEED:-$((66330 + ${TAKE:-1}))}" -o "$out/asa-duet.flac"
cat > "$out/render.sh" <<'RENDER'
#!/bin/sh
set -eu
cd "$(dirname "$0")"
# 好きなフレーズの開始秒を START=8 sh render.sh のように指定
start=${START:-0}
awk -v n="$start" 'BEGIN {exit !(n ~ /^[0-9]+([.][0-9]+)?$/ && n<=26)}' || { echo 'START は0〜26秒で指定してください' >&2; exit 1; }
ffmpeg -v error -y -ss "$start" -i asa-duet.flac -af 'atrim=end=6,asetpts=PTS-STARTPTS,loudnorm=I=-15:TP=-1.5:LRA=8,aresample=44100,afade=t=in:d=0.005,afade=t=out:st=5.86:d=0.14' -ac 2 -b:a 192k asa-super.mp3
RENDER
sh "$out/render.sh"
printf '全体 %s/asa-duet.flac\nゲーム用 %s/asa-super.mp3\n' "$out" "$out"
