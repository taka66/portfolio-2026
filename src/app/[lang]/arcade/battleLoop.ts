// Decode once per mixer. Only the live game tick may start playback, so a
// late response cannot interrupt a pause, fanfare or a change of venue.
type Theme =
  | "fuji-band"
  | "fuji-hiphop"
  | "ten"
  | "mura"
  | "naoto"
  | "chi"
  | "ping"
  | "asa"
  | "kawa"
  | "mune"
  | "megu"
  | "tai";
export class BattleLoop {
  constructor(
    private readonly file:
      Theme | `${Theme}-super` | "kai-heat" | "kai-thorn" | "SIGNAL-alt" | "tomo-signal-inst" | "tomo-velvet" | "boss" | "alley" | "fever",
    readonly bpm: number,
  ) {}
  private buffer?: AudioBuffer;
  private loading = false;
  private retryAt = 0;
  private offset = 0;
  private playing?: {
    source: AudioBufferSourceNode;
    gain: GainNode;
    start: number;
  };

  get pending() {
    return this.loading;
  }
  preload(ctx: AudioContext) {
    if (!this.buffer) {
      if (!this.loading && ctx.currentTime >= this.retryAt) {
        this.loading = true;
        void fetch(`/arcade/${this.file}.mp3`)
          .then((response) => {
            if (!response.ok) throw Error("Battle audio unavailable");
            return response.arrayBuffer();
          })
          .then((data) => ctx.decodeAudioData(data))
          .then((buffer) => {
            this.buffer = buffer;
          })
          .catch(() => {
            this.retryAt = ctx.currentTime + 30;
          })
          .finally(() => {
            this.loading = false;
          });
      }
    }
  }
  play(ctx: AudioContext, intensity: number, fade = 0.15, cueAge?: number) {
    if (!this.buffer) {
      this.preload(ctx);
      return false;
    }
    const volume = 0.49 + 0.045 * intensity;
    if (!this.playing) {
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      source.buffer = this.buffer;
      source.loop = cueAge === undefined;
      source.connect(gain).connect(ctx.destination);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + fade);
      source.onended = () => {
        // A fading source can end after its replacement has started.
        if (this.playing?.source === source) this.playing = undefined;
        source.disconnect();
        gain.disconnect();
      };
      source.start(0, cueAge ?? this.offset);
      this.playing = { source, gain, start: ctx.currentTime - (cueAge ?? 0) };
    }
    return true;
  }
  // Selection pauses the game clock, but the bar theme keeps playing.
  phase() {
    return this.playing ? this.playbackBeats() % 1 : undefined;
  }
  playbackBeats() {
    const elapsed = this.playing
      ? this.playing.gain.context.currentTime - this.playing.start
      : 0;
    return ((this.offset + elapsed) * this.bpm) / 60;
  }
  level(intensity: number, mix = 1) {
    const node = this.playing?.gain;
    if (node)
      node.gain.setTargetAtTime(
        (0.49 + 0.045 * intensity) * mix,
        node.context.currentTime,
        0.15,
      );
  }
  stop(reset = false, immediate = false, fade = 0.055) {
    if (this.playing && this.buffer) {
      const { source, gain, start } = this.playing;
      const now = gain.context.currentTime;
      this.offset = (this.offset + now - start) % this.buffer.duration;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      const end = now + (immediate ? 0 : fade);
      gain.gain.linearRampToValueAtTime(0, end);
      source.stop(end);
      this.playing = undefined;
    }
    if (reset) this.offset = 0;
  }
}
