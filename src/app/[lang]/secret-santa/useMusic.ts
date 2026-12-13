import { useEffect, useRef, useState } from "react";

const tracks = [
  "snowfall",
  "afterhours",
  "flurry",
  "prism",
  "timber",
  "polar",
  "lantern",
  "express",
  "shrine",
  "lastcall",
  "overtime",
  "insertcoin",
] as const;
const titles = [
  "Snowfall Waltz",
  "After Hours",
  "Flurry Rush",
  "Prism Skates",
  "Timber Swing",
  "Polar Lights",
  "Lantern Hop",
  "Starlight Express",
  "Lucky Seven",
  "Last Call",
  "Overtime!",
  "Insert Snow",
];
export function useMusic() {
  const [arena, setArena] = useState<number | null>(null);
  const [track, setTrack] = useState(0);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const native = useRef<HTMLAudioElement | null>(null);
  const wanted = useRef(false);
  const [pending, setPending] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const current = useRef<{
    source: AudioBufferSourceNode;
    gain: GainNode;
  } | null>(null);
  const held = useRef(false),
    refresh = useRef(() => {});
  const serial = useRef(0);
  const cache = useRef(new Map<number, AudioBuffer>());
  useEffect(() => {
    const generation = serial;
    const visibility = () => {
      if (!wanted.current) return;
      const el = native.current;
      if (el) {
        if (document.hidden || held.current) el.pause();
        else if (el.paused) {
          const ticket = serial.current;
          void el
            .play()
            .then(() => {
              if (ticket === serial.current) setPlaying(true);
            })
            .catch(() => {
              if (
                ticket === serial.current &&
                !document.hidden &&
                !held.current
              ) {
                wanted.current = false;
                setFailed(true);
                setPlaying(false);
                setPending(false);
              }
            });
        }
      } else if (ctx.current) {
        const act =
          document.hidden || held.current
            ? ctx.current.suspend()
            : ctx.current.resume();
        void act.catch(() => {});
      }
    };
    refresh.current = visibility;
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      generation.current++;
      wanted.current = false;
      native.current?.pause();
      native.current = null;
      void ctx.current?.close().catch(() => {});
      ctx.current = null;
      current.current = null;
    };
  }, []);
  function fade() {
    const active = current.current;
    if (!active) return;
    current.current = null;
    const now = active.gain.context.currentTime;
    active.gain.gain.cancelScheduledValues(now);
    active.gain.gain.setTargetAtTime(0, now, 0.09);
    active.source.stop(now + 0.5);
  }
  async function start(index: number) {
    const ticket = ++serial.current;
    setFailed(false);
    if (index < 2) setTrack(index);
    setPending(true);
    wanted.current = true;
    const file = "/secret-santa/" + tracks[index] + ".mp3";
    let timer = 0;
    try {
      const timeout = new Promise<never>((_, reject) => {
        timer = window.setTimeout(
          () => reject(Error("Playback timeout")),
          12000,
        );
      });
      // Reuse a single native player on iOS. First play runs in the tap handler.
      if (
        /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
      ) {
        const el = (native.current ??= new Audio());
        el.loop = true;
        el.volume = 0.38;
        el.src = file;
        await Promise.race([el.play(), timeout]);
        if (ticket === serial.current) setPlaying(true);
        return;
      }
      const audio = (ctx.current ??= new AudioContext());
      await Promise.race([audio.resume(), timeout]);
      let buffer = cache.current.get(index);
      if (!buffer) {
        const res = await Promise.race([fetch(file), timeout]);
        if (!res.ok) throw Error();
        buffer = await Promise.race([
          res.arrayBuffer().then((data) => audio.decodeAudioData(data)),
          timeout,
        ]);
        if (ticket !== serial.current || audio !== ctx.current) return;
        // Keep one decoded battle track alongside the two Santa tracks.
        if (index >= 2)
          for (const key of cache.current.keys())
            if (key >= 2) cache.current.delete(key);
        cache.current.set(index, buffer);
      }
      if (ticket !== serial.current || audio !== ctx.current) return;
      fade();
      const source = audio.createBufferSource(),
        gain = audio.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain).connect(audio.destination);
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(0.38, audio.currentTime, 0.19);
      source.start();
      setPlaying(true);
      current.current = { source, gain };
    } catch {
      if (ticket === serial.current) {
        if ((document.hidden || held.current) && native.current) {
          native.current.pause();
          return;
        }
        wanted.current = false;
        native.current?.pause();
        fade();
        setFailed(true);
        setPlaying(false);
      }
    } finally {
      clearTimeout(timer);
      if (ticket === serial.current) setPending(false);
    }
  }
  function toggle() {
    if (wanted.current) {
      wanted.current = false;
      setPending(false);
      native.current?.pause();
      serial.current++;
      fade();
      setPlaying(false);
    } else void start(arena ?? track);
  }
  return {
    hold(value: boolean) {
      if (value !== held.current) {
        held.current = value;
        refresh.current();
      }
    },
    game: (stage: number | null) => {
      const index = stage === null ? null : stage + 2;
      if (arena === index) return;
      setArena(index);
      if (wanted.current) void start(index ?? track);
    },
    title: titles[arena ?? track],
    pending,
    failed,
    playing,
    toggle,
    next: () => void start((track + 1) % 2),
  };
}
