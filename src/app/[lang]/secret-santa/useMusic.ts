import { useEffect, useRef, useState } from "react";

const tracks = ["snowfall", "afterhours", "flurry"] as const;
const titles = ["Snowfall Waltz", "After Hours", "Flurry Rush"];
export function useMusic() {
  const [gameMode, setGameMode] = useState(false);
  const [track, setTrack] = useState(0);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const current = useRef<{
    source: AudioBufferSourceNode;
    gain: GainNode;
  } | null>(null);
  const serial = useRef(0);
  const cache = useRef(new Map<number, AudioBuffer>());
  useEffect(() => {
    const visibility = () => {
      const audio = ctx.current;
      if (!audio) return;
      if (document.hidden) void audio.suspend();
      else void audio.resume();
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      serial.current = 0;
      void ctx.current?.close();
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
    if (index !== 2) setTrack(index);
    setPlaying(true);
    try {
      const audio = (ctx.current ??= new AudioContext());
      await audio.resume();
      let buffer = cache.current.get(index);
      if (!buffer) {
        const res = await fetch("/secret-santa/" + tracks[index] + ".mp3");
        if (!res.ok) throw Error();
        buffer = await audio.decodeAudioData(await res.arrayBuffer());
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
      current.current = { source, gain };
    } catch {
      if (ticket === serial.current) {
        fade();
        setFailed(true);
        setPlaying(false);
      }
    }
  }
  function toggle() {
    if (playing) {
      serial.current++;
      fade();
      setPlaying(false);
    } else void start(gameMode ? 2 : track);
  }
  return {
    game: (active: boolean) => {
      if (gameMode === active) return;
      setGameMode(active);
      if (playing) void start(active ? 2 : track);
    },
    title: titles[gameMode ? 2 : track],
    failed,
    playing,
    toggle,
    next: () => void start((track + 1) % 2),
  };
}
