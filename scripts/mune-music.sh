#!/bin/sh
set -eu

ace=$(command -v acemusic || printf '%s' '/Applications/ACE Music.app/Contents/MacOS/acemusic')
out=$(mktemp -d "${LAST_CALL_OUTPUT:-$HOME/Music}/LastCall-Mune-XXXXXX")
printf 'Output: %s\n' "$out"

render() {
  "$ace" run "Original instrumental battle loop for Mune in a late-night Tokyo bar arcade game. Steady 160 BPM, 4/4, 32 bars (48 seconds). $2 Start on the first downbeat with the main riff; return to that same groove in the final bar for a seamless loop. No vocals, spoken words, crowd noise, intro, fade, or outro." \
    --lyrics '[Instrumental]' --duration 48 --seed "$3" -o "$out/$1.flac"
}

# Fast, scrappy guitar rock: inspired by the energy of the first reference.
render mune-angel "A reckless Japanese indie rock quartet playing in a cramped live house. Bright, slightly ragged overdriven electric guitar plays a short, upward-leaping melodic hook over charging eighth-note picked bass. Live drums sound breathless and human: busy snare fills, open hi-hat, crash accents, and a punchy double-time feel. Alternate clipped, almost stumbling verses with a wide, bittersweet major-key guitar refrain. Keep the instrumental hook memorable and the rhythm urgent; let the bass answer the guitar between phrases." 16101

# Night-drive groove: inspired by the atmosphere of the second reference.
render mune-night "A nocturnal Japanese indie rock trio with a patient, danceable 80 BPM half-time feel over the 160 BPM grid. A warm, round electric bass ostinato leads from the first beat. Dry live kick and snare, lightly ticking hi-hats, muted clean guitar offbeats and small delayed guitar replies leave generous space. Add a faint hazy analog keyboard bed and a wistful, simple guitar melody that slowly opens into a restrained chorus. Urban night air, quietly uplifting but still a little lonely. Keep the bass and drum pocket steady throughout." 16082
