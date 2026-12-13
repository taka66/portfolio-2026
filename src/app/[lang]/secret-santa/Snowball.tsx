import type { useMusic } from "./useMusic";
import {
  useEffectEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { View, Person } from "@/lib/santa/game";
import {
  avatars,
  character,
  portraits,
  type Character,
} from "@/lib/santa/avatars";
import { Avatar } from "./Avatar";
import { Attract, Portrait, Spotlight, Stages } from "./Cabinet";
import { Cup } from "./Cup";
import { sit, type Seat } from "./stands";
import { connect, type Sync } from "./link";
import { rewardForWin, moves, descriptions, type Fighter } from "./skills";
import type { Fight } from "./fight";
import { traits } from "./traits";
import { features, maps, blocked, theme, fields, shuffleBanks } from "./field";
import { createCpu } from "./snowCpu";
import {
  lastCallSeconds,
  chargeMs,
  initial,
  step,
  snapshot,
  over,
  type ThrowTap,
} from "./fight";
import { badge } from "./bartender";
import { rink } from "./rink";
import { play } from "./sound";
import s from "./snowball.module.css";

const codes: Record<string, number> = {
  ArrowLeft: 1,
  KeyA: 1,
  ArrowRight: 2,
  KeyD: 2,
  ArrowUp: 4,
  KeyW: 4,
  ArrowDown: 8,
  KeyS: 8,
  KeyF: 16,
};
type Battle = {
  round?: number;
  map: number;
  real: boolean;
  side: number;
  cast: Fighter[];
  channel?: RTCDataChannel;
};
export default function Snowball({
  en,
  view,
  close,
  sync,
  player,
  sound,
  toggleEffects,
}: {
  en: boolean;
  view: View | null;
  close: () => void;
  sync: Sync;
  sound: boolean;
  toggleEffects: () => void;
  player: ReturnType<typeof useMusic>;
}) {
  const t = (ja: string, enText: string) => (en ? enText : ja);
  const [pads, configure] = useState(() => {
    const base = {
      stick: 102,
      action: 56,
      flip: false,
      offset: 0,
      swap: false,
    };
    try {
      const v = JSON.parse(localStorage.getItem("snowball.controls") ?? "null");
      if (
        v &&
        v.stick >= 78 &&
        v.stick <= 146 &&
        v.action >= 44 &&
        v.action <= 70 &&
        Math.abs(v.offset) <= 32
      )
        return { ...base, ...v } as typeof base;
    } catch {}
    return base;
  });
  useEffect(() => {
    try {
      localStorage.setItem("snowball.controls", JSON.stringify(pads));
    } catch {}
  }, [pads]);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [wide, expand] = useState(false),
    [map, selectMap] = useState(0),
    [real, setReal] = useState(false);
  useEffect(() => {
    const change = () => {
      expand(document.fullscreenElement === stage.current);
    };
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  async function toggleWide() {
    if (wide) {
      expand(false);
      if (document.fullscreenElement === stage.current)
        await document.exitFullscreen().catch(() => {});
      return;
    }
    expand(true);
    try {
      await stage.current!.requestFullscreen({ navigationUI: "hide" });
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      await orientation?.lock?.("landscape");
    } catch {
      /* The viewport layout also works without native fullscreen. */
    }
  }
  const [help, setHelp] = useState(false);
  const [setup, setSetup] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [seat, setSeat] = useState<Seat>();
  const [viewer, selectViewer] = useState("");
  const [wins, record] = useState<string[]>([]);
  const streamCanvas = useRef<HTMLCanvasElement>(null);
  const exitSeat = useRef<() => void>(() => {});
  const [rematch, reply] = useState<"sent" | "asked" | "gone" | "idle">("idle");
  const requestAgain = useRef<() => void>(() => {});
  const [roster, setRoster] = useState(view?.people ?? []);
  const me = roster.find((p) => p.id === view?.me);
  const [bot, setBot] = useState<Character>("penguin");
  const [unlocked, unlock] = useState(() => {
    try {
      return localStorage.getItem("snowball.bar") === "1";
    } catch {
      return false;
    }
  });
  const [royal, setRoyal] = useState(() => {
    try {
      return localStorage.getItem("snowball.royal") === "1";
    } catch {
      return false;
    }
  });
  const [gallery, showGallery] = useState(false);
  const [earned, setEarned] = useState<"royal" | "bar" | null>(null);
  const [encore, setEncore] = useState(false);
  const special = useRef<HTMLButtonElement>(null);
  const fighters: Fighter[] = [...avatars];
  if (unlocked) fighters.push("bar");
  if (royal) fighters.push("royal");
  function label(id: Fighter) {
    return id === "royal"
      ? t("皇帝ペンギン", "Emperor Penguin")
      : id === "bar"
        ? t("とあるbarの店長", "The Bartender")
        : portraits[id][Number(en)];
  }
  function face(id: Fighter) {
    return id === "royal" ? (
      <Portrait id={id} />
    ) : id === "bar" ? (
      <canvas width={96} height={96} ref={badge} />
    ) : (
      <Avatar id={id} />
    );
  }
  const [hero, choose] = useState<Fighter>(character(me?.avatar ?? "pigeon"));
  const [opponent, pick] = useState<Person>(),
    [match, start] = useState<Battle>(),
    [error, setError] = useState(false);
  const [waiting, wait] = useState(false),
    [done, finish] = useState("");
  const disconnect = useRef<() => void>(() => {}),
    finished = useRef(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    touch = useRef(0);
  const [previewBoss] = useState(
    () =>
      process.env.NODE_ENV === "development" &&
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("preview") ===
        "bartender",
  );
  const [previewCounter] = useState(
    () =>
      previewBoss &&
      new URLSearchParams(window.location.search).get("show") === "counter",
  );
  const lastTap = useRef({ direction: 0, time: 0 });
  const dash = useRef<(() => void) | null>(null),
    dashButton = useRef<HTMLButtonElement>(null);
  const [won, setWon] = useState(false);
  const [level, setLevel] = useState<"easy" | "normal" | "hard">("normal");
  const held = useRef<number | null>(null);
  function release() {
    const since = held.current;
    held.current = null;
    if (since !== null)
      fire.current?.(performance.now() - since >= chargeMs ? "fast" : "auto");
  }
  const fire = useRef<((tap: Exclude<ThrowTap, undefined>) => void) | null>(
    null,
  );
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => {
      disconnect.current();
      exitSeat.current();
      el.close();
    };
  }, []);
  const back = useCallback(() => {
    disconnect.current();
    disconnect.current = () => {};
    reply("idle");
    start(undefined);
    pick(undefined);
    wait(false);
    setEncore(false);
    setEarned(null);
    finish("");
    finished.current = false;
    touch.current = 0;
    setError(false);
  }, [setEncore, setEarned, pick, setError]);
  const lost = useCallback(() => {
    if (!finished.current) {
      back();
      setError(true);
    }
  }, [back, setError]);
  function leaveSeat() {
    exitSeat.current();
    streamCanvas.current?.getContext("2d")?.clearRect(0, 0, 440, 264);
    setSeat(undefined);
  }
  function seatAs(mode: Seat["mode"]) {
    if (!me || !viewer || !streamCanvas.current || !canvas.current) return;
    setError(false);
    streamCanvas.current.getContext("2d")?.clearRect(0, 0, 440, 264);
    const next = { id: viewer, mode, live: false };
    pick(undefined);
    setSeat(next);
    exitSeat.current = sit(
      me.id,
      next,
      sync,
      canvas.current,
      streamCanvas.current,
      () => setSeat({ ...next, live: true }),
      () => {
        setSeat(undefined);
        setError(true);
      },
    );
  }
  const controlsMap =
    !opponent ||
    roster.find((p) => p.id === me?.id || p.id === opponent.id)?.id === me?.id;
  function solo(round: number) {
    const pool = avatars.filter((a) => a !== hero && a !== bot);
    const rival =
      round === 1
        ? bot
        : round === 3
          ? "snow"
          : pool[Math.floor(Math.random() * pool.length)];
    setEncore(false);
    setEarned(null);
    finish("");
    setWon(false);
    finished.current = false;
    start({
      round,
      map:
        round === 3
          ? 0
          : round === 1
            ? map
            : shuffleBanks((map + round - 1) % maps.length),
      real,
      side: 0,
      cast: [hero, rival],
    });
  }
  function battle() {
    if (!opponent || !me) {
      solo(previewBoss ? 3 : 1);
      return;
    }
    const host = me.id < opponent.id;
    wait(true);
    disconnect.current = connect(
      host,
      opponent.id,
      sync,
      (channel) => {
        // Repeat the character selection until both views have entered play.
        const announce = () => {
          if (channel.readyState === "open")
            channel.send(["pick9", hero, map, Number(real)].join(":"));
        };
        const timer = setInterval(announce, 250);
        const expiry = setTimeout(lost, 10000);
        const stop = disconnect.current;
        disconnect.current = () => {
          clearInterval(timer);
          clearTimeout(expiry);
          stop();
        };
        channel.onmessage = (event) => {
          if (typeof event.data !== "string" || event.data.length > 40) return;
          const [tag, id, field, mode] = event.data.split(":");
          if (
            tag !== "pick9" ||
            !fields.some((_, i) => String(i) === field) ||
            !["0", "1"].includes(mode)
          )
            return;
          const other =
            id === "royal"
              ? "royal"
              : id === "bar"
                ? "bar"
                : avatars.find((name) => name === id);
          if (!other) return;
          clearInterval(timer);
          clearTimeout(expiry);
          announce();
          channel.onmessage = null;
          wait(false);
          start({
            map: controlsMap ? map : Number(field),
            real: controlsMap ? real : mode === "1",
            side: host ? 0 : 1,
            cast: host ? [hero, other] : [other, hero],
            channel,
          });
        };
        announce();
      },
      lost,
    );
  }
  const title = !match && !waiting && !setup && !seat && !error;
  const launchRef = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(-1);
  const togglePause = useRef(() => {});
  const holdMusic = useEffectEvent((value: boolean) => player.hold(value));
  useEffect(() => {
    const el = canvas.current;
    if (!el || title) return;
    const cast = match?.cast ?? [hero, character(opponent?.avatar ?? bot)];
    const sheet = new Image();
    sheet.src = "/secret-santa/runners.png";
    const draw = rink(el, sheet, cast, match?.map ?? map, en);
    const cpu = createCpu(level);
    let state = initial(
      match?.map ?? map,
      match?.real ?? real,
      match?.round === 3,
    );
    if (state.boss) state.time = -3.6;
    if (previewBoss && state.boss) {
      state.players[0].score = 2;
      if (previewCounter) {
        state.time = 0;
        state.players[0].score = 3;
      }
    }
    const side = match?.side ?? 0,
      channel = match?.channel;
    draw(state, side, 0, !match);
    if (!match) {
      sheet.onload = () => draw(state, side, 0, true);
      return () => {
        sheet.onload = null;
      };
    }
    play("start");
    // Preserve a press even when pointerup arrives before the next game tick
    // or the next 32 ms network sample. Keep at most one pending throw.
    const taps: ThrowTap[] = [];
    fire.current = (tap) => {
      if (
        state.pausedBy >= 0 ||
        state.drink ||
        state.time < 0 ||
        over(state) ||
        (tap === "special"
          ? state.players[side].meter < 100
          : !state.players[side].ammo)
      )
        return;
      if (side === 1) {
        if (channel?.readyState === "open")
          channel.send(JSON.stringify({ tap }));
      } else taps[0] = tap;
    };
    function throwAt(e: PointerEvent) {
      if (e.button !== 0 || state.time < 0 || over(state)) return;
      e.preventDefault();
      const p = state.players[side];
      if (!p.ammo) return;
      const rect = el!.getBoundingClientRect();
      const dx =
        ((e.clientX - rect.left - el!.clientLeft) * 440) / el!.clientWidth -
        20 -
        p.x;
      const dy =
        ((e.clientY - rect.top - el!.clientTop) * 264) / el!.clientHeight -
        12 -
        p.y;
      if (Math.hypot(dx, dy) < 4) return;
      fire.current?.(Math.atan2(dy, dx));
    }
    el.addEventListener("pointerdown", throwAt);
    let burst = 0,
      otherBurst = 0;
    let near = -10,
      drank = false;
    const volleys = [0, 0];
    dash.current = () => {
      if (
        state.pausedBy >= 0 ||
        state.drink ||
        state.time < 0 ||
        over(state) ||
        state.players[side].rest
      )
        return;
      if (side === 0) burst = 32 | ((keys | touch.current) & 15);
      else if (channel?.readyState === "open")
        channel.send(JSON.stringify({ dash: (keys | touch.current) & 15 }));
    };
    let keys = 0,
      remote = 0,
      last = performance.now(),
      heard = last,
      sent = 0,
      frame = 0,
      acc = 0,
      total = state.players[0].score,
      received = -3;
    const clear = () => {
      held.current = null;
      burst = 0;
      lastTap.current.direction = 0;
      taps[0] = undefined;
      keys = 0;
      touch.current = 0;
    };
    // Host owns the clock. Only the participant who stopped it can restart it.
    function syncPause(owner: number) {
      clear();
      otherBurst = remote = 0;
      taps.length = 0;
      state.pausedBy = owner;
      last = performance.now();
      acc = sent = 0;
      setPaused(owner);
      holdMusic(owner >= 0);
    }
    togglePause.current = () => {
      if (over(state) || (state.pausedBy >= 0 && state.pausedBy !== side))
        return;
      const stop = state.pausedBy < 0;
      if (!side) syncPause(stop ? 0 : -1);
      else if (channel?.readyState === "open")
        channel.send(JSON.stringify({ pause: stop }));
    };
    const key = (e: KeyboardEvent) => {
      if (e.code === "KeyP" && !e.altKey && !e.metaKey && !e.ctrlKey) {
        if (e.type === "keydown" && !e.repeat) togglePause.current();
        return;
      }
      if (state.pausedBy >= 0) return;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
        if (e.type === "keydown" && !e.repeat) dash.current?.();
        return;
      }
      if (["Space", "KeyV", "KeyQ", "KeyB"].includes(e.code)) {
        if (e.type === "keyup") {
          if (e.code === "Space") release();
          return;
        }
        if (
          e.altKey ||
          e.metaKey ||
          e.ctrlKey ||
          (e.code === "Space" &&
            e.target instanceof HTMLButtonElement &&
            !e.target.hasAttribute("data-throw"))
        )
          return;
        e.preventDefault();
        if (e.repeat) return;
        if (e.code === "KeyB") fire.current?.("special");
        else if (e.code !== "Space") fire.current?.("lob");
        else held.current = performance.now();
        return;
      }
      const bit = codes[e.code];
      if (e.type === "keyup") {
        keys &= ~bit;
        return;
      }
      if (!bit || e.altKey || e.metaKey || e.ctrlKey) return;

      e.preventDefault();
      keys |= bit;
      if (bit < 16 && !e.repeat) doubleTap(keys & 15);
    };
    dialog.current
      ?.querySelector<HTMLButtonElement>("[data-throw]")
      ?.focus({ preventScroll: true });
    window.addEventListener("blur", clear);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    let mine = false,
      theirs = false,
      restarting = false;
    const restart = () => {
      if (
        !channel ||
        !match ||
        !mine ||
        !theirs ||
        restarting ||
        channel.readyState !== "open"
      )
        return;
      restarting = true;
      finished.current = false;
      reply("idle");
      finish("");
      setWon(false);
      start({ ...match });
    };
    requestAgain.current = () => {
      if (channel?.readyState !== "open") {
        reply("gone");
        return;
      }
      mine = true;
      channel.send("again9");
      reply("sent");
      restart();
    };
    const gone = () => {
      if (finished.current) reply("gone");
    };
    channel?.addEventListener("close", gone);
    const listen = ({ data }: MessageEvent) => {
      if (data === "again9" && finished.current) {
        theirs = true;
        reply("asked");
        restart();
        return;
      }
      if (finished.current) return;
      if (typeof data !== "string" || data.length > 10000) return;
      if (data.startsWith("pick9:")) return;
      try {
        const v = JSON.parse(data);
        if (side === 0 && typeof v?.pause === "boolean") {
          if (v.pause && state.pausedBy === -1) syncPause(1);
          else if (!v.pause && state.pausedBy === 1) syncPause(-1);
          heard = performance.now();
          return;
        }
        if (side === 0 && state.pausedBy >= 0) {
          if (v === 0) heard = performance.now();
          return;
        }
        if (
          side === 1 &&
          snapshot(v) &&
          v.map === match?.map &&
          v.real === match.real &&
          v.time >= received
        ) {
          received = v.time;
          if (v.pausedBy !== state.pausedBy) syncPause(v.pausedBy);
          state = v;
          if (over(state)) finished.current = true;
        } else if (
          side === 0 &&
          (v?.tap === "auto" ||
            v?.tap === "fast" ||
            v?.tap === "lob" ||
            v?.tap === "special" ||
            (Number.isFinite(v?.tap) && Math.abs(v.tap) <= Math.PI)) &&
          state.time >= 0 &&
          (v.tap === "special"
            ? state.players[1].meter >= 100
            : state.players[1].ammo)
        ) {
          taps[1] = v.tap;
        } else if (
          side === 0 &&
          Number.isInteger(v?.dash) &&
          v.dash >= 0 &&
          v.dash <= 31
        ) {
          otherBurst = 32 | (v.dash & 15);
        } else if (
          side === 0 &&
          Number.isInteger(v) &&
          v >= 0 &&
          v <= 2015 &&
          !(v & 32)
        )
          remote = v;
        else return;
        heard = performance.now();
      } catch {
        return;
      }
    };
    channel?.addEventListener("message", listen);
    let started = false,
      shirtOff = false,
      secondPhase = false,
      uses = 0;
    const recent: Fight[] = [];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    function result() {
      const a = state.players[side].score,
        b = state.players[1 - side].score;
      const bonus = rewardForWin(state, !!match?.round, previewBoss);
      let celebrate = false;
      if (bonus) {
        if (bonus === "bar") unlock(true);
        else setRoyal(true);
        const key = "snowball." + bonus;
        let fresh = true;
        try {
          fresh = localStorage.getItem(key) !== "1";
          localStorage.setItem(key, "1");
        } catch {}
        if (fresh) {
          setEarned(bonus);
          celebrate = true;
        }
      }
      setWon(a > b);
      finish(a + " – " + b);
      play(celebrate ? "unlock" : "join");
    }
    function run(now: number) {
      const input = keys | touch.current;
      if (channel && now - heard > 7500 && !over(state)) {
        lost();
        return;
      }
      if (state.pausedBy >= 0) {
        if (
          channel?.readyState === "open" &&
          now - sent > 400 &&
          channel.bufferedAmount < 32000
        ) {
          channel.send(JSON.stringify(side ? 0 : state));
          sent = now;
        }
        frame = requestAnimationFrame(run);
        return;
      }
      acc += Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!channel || side === 0) {
        while (acc >= 1 / 60) {
          if (
            !channel &&
            !state.boss &&
            level === "hard" &&
            state.players[1].meter === 100 &&
            !blocked(state, state.players[0], state.players[1]) &&
            !state.players[0].hit
          )
            taps[1] = "special";
          step(
            state,
            [
              burst ? burst | (input & 16) : input,
              channel
                ? otherBurst
                  ? otherBurst | (remote & 16)
                  : remote
                : state.drink
                  ? 0
                  : cpu(state),
            ],
            1 / 60,
            cast,
            taps,
          );
          burst = otherBurst = 0;
          acc -= 1 / 60;
        }
      }
      if (
        channel?.readyState === "open" &&
        now - sent >= 32 &&
        channel.bufferedAmount < 32000
      ) {
        channel.send(JSON.stringify(side ? input : state));
        sent = now;
      }
      const own = state.players[side];
      if (state.drink && !shirtOff && state.drink <= lastCallSeconds - 1.2) {
        shirtOff = true;
        play("paper");
      }
      if (
        state.drink &&
        !secondPhase &&
        state.drink <= lastCallSeconds - 2.05
      ) {
        play("glass");
        secondPhase = true;
        setEncore(true);
      }
      if (special.current) {
        const ready = own.meter >= 100;
        special.current.disabled = !ready;
        const caption = ready ? (en ? "★ SP" : "★ 必殺") : own.meter + "%";
        if (special.current.textContent !== caption)
          special.current.textContent = caption;
      }
      if (own.used > uses) {
        uses = own.used;
        play("join");
      }
      if (dashButton.current) {
        const rest = state.players[side].rest;
        const label = rest ? rest.toFixed(1) + "s" : en ? "Dash" : "ダッシュ";
        if (dashButton.current.textContent !== label)
          dashButton.current.textContent = label;
        dashButton.current.disabled = rest > 0;
      }
      state.players.forEach((p, i) => {
        if (
          p.volleys > volleys[i] &&
          (i === side || !state.real || !blocked(state, p, state.players[side]))
        )
          play("throw", Number(i !== side));
        volleys[i] = p.volleys;
      });
      if (state.players[side].near > near) {
        near = state.players[side].near;
        if (!state.players[side].hit) play("near");
      }
      if (state.raging && !drank) {
        drank = true;
        play("join");
      }
      const score = state.players[0].score + state.players[1].score;
      if (score !== total) {
        play("glass", score);
        total = score;
      }
      if (!started && state.time >= 0) {
        started = true;
        play("join");
      }
      // Replay only the last fraction of a second locally. Never slow the host clock.
      if (
        !reduce.matches &&
        !over(state) &&
        state.players.some((p) => p.score === 4) &&
        state.time - (recent.at(-1)?.time ?? -10) >= 0.023
      ) {
        recent.push(structuredClone(state));
        while (recent.length > 1 && recent[0].time < state.time - 0.26)
          recent.shift();
      }
      if (over(state)) {
        finished.current = true;
        if (!side && channel?.readyState === "open")
          for (let i = 0; i < 3; i++) channel.send(JSON.stringify(state));
        const slow =
          state.players.some((p) => p.score === 5) &&
          !reduce.matches &&
          recent.length >= 2;
        const end = (at: number) => {
          const f = (at - now) / 780;
          if (slow && f < 1) {
            draw(
              recent[Math.max(0, Math.floor(f * recent.length))],
              side,
              at / 1000,
              false,
              0,
              true,
            );
            frame = requestAnimationFrame(end);
            return;
          }
          draw(state, side, at / 1000);
          result();
        };
        end(now);
        return;
      }
      draw(
        state,
        side,
        now / 1000,
        false,
        held.current === null
          ? 0
          : Math.min(1, (performance.now() - held.current) / chargeMs),
      );

      frame = requestAnimationFrame(run);
    }
    frame = requestAnimationFrame(run);
    return () => {
      togglePause.current = () => {};
      holdMusic(false);
      setPaused(-1);
      dash.current = null;
      fire.current = null;
      el.removeEventListener("pointerdown", throwAt);
      cancelAnimationFrame(frame);
      window.removeEventListener("blur", clear);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      channel?.removeEventListener("message", listen);
      channel?.removeEventListener("close", gone);
      requestAgain.current = () => {};
      clear();
    };
  }, [
    match,
    hero,
    opponent,
    lost,
    bot,
    map,
    real,
    en,
    previewBoss,
    previewCounter,
    title,
    level,
  ]);

  useEffect(() => {
    if (title && !selecting) launchRef.current?.focus({ preventScroll: true });
    dialog.current?.scrollTo(0, 0);
    stage.current?.scrollTo(0, 0);
  }, [match, title, waiting, selecting, gallery, help]);
  const inGame = !!match && !done;
  const switchMusic = useEffectEvent((stage: number | null) =>
    player.game(stage),
  );
  const arena = inGame
    ? match.round === 3
      ? maps.length + Number(encore)
      : theme(match.map)
    : title || (setup && !match)
      ? maps.length + 2
      : null;
  useEffect(() => {
    switchMusic(arena);
  }, [arena]);
  useEffect(() => () => switchMusic(null), []);
  const lineup = match?.cast ?? [hero, character(opponent?.avatar ?? bot)];
  const side = match?.side ?? 0;
  const king = match?.round === 3;
  const cleared = king && won;
  const retry = () => {
    if (match?.round) {
      setEncore(false);
      setEarned(null);
      finish("");
      setWon(false);
      finished.current = false;
      start({ ...match });
    }
  };
  const selection = (
    <div className={s.fighters}>
      {fighters.map((id) => (
        <button
          key={id}
          aria-label={label(id)}
          aria-pressed={hero === id}
          onClick={() => {
            choose(id);
            play("glass", fighters.indexOf(id));
          }}
        >
          {face(id)}{" "}
        </button>
      ))}
    </div>
  );
  const startButton = (
    <button
      disabled={!!seat && (!seat.live || seat.id === opponent?.id)}
      className={s.go}
      onClick={battle}
    >
      ▶　
      {opponent
        ? t("対戦スタート", "Start match")
        : t(
            previewBoss
              ? previewCounter
                ? "店長の変身を試す"
                : "店長戦を試す（2点から）"
              : "1P スタート ・ 第3戦はボス！",
            previewBoss
              ? previewCounter
                ? "Preview transformation"
                : "Preview boss · start with 2 points"
              : "1P Start · Boss in round 3",
          )}
    </button>
  );
  function cycle(delta: number) {
    play("glass", fighters.indexOf(hero));
    choose(
      fighters[
        (fighters.indexOf(hero) + delta + fighters.length) % fighters.length
      ],
    );
  }
  const fighterName = label(hero);
  function changeStage(i: number) {
    selectMap(i);
    play("glass", i);
  }
  function quickStart() {
    showGallery(false);
    setHelp(false);
    setSelecting(false);
    solo(previewBoss ? 3 : 1);
  }
  return (
    <dialog
      ref={dialog}
      aria-label={t("雪合戦", "Snowball fight")}
      data-wide={wide}
      className={s.game}
      onCancel={close}
    >
      <div
        ref={stage}
        className={s.stage}
        style={
          {
            "--reach": Math.max(pads.stick, pads.action * 2 + 8) + "px",
          } as React.CSSProperties
        }
        data-title={title}
        data-playing={inGame}
        data-setup={!title && !match && !waiting && !seat}
        onKeyDown={(e) => {
          if (!title || e.altKey || e.metaKey || e.ctrlKey) return;
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            cycle(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onContextMenu={(e) => {
          if (inGame) e.preventDefault();
        }}
      >
        <div className={s.top}>
          <b>
            {match
              ? (match.round
                  ? king
                    ? "BOSS · "
                    : match.round + "/3 · "
                  : "") +
                (king
                  ? t("深夜のカウンター", "After Midnight")
                  : maps[theme(match.map)][Number(en)]) +
                (match.real ? " · REAL" : "")
              : title
                ? "❄ ARCADE"
                : "❄ SNOWBALL CLUB"}
          </b>
          {inGame && (
            <button
              className={s.pause}
              disabled={paused >= 0 && paused !== match.side}
              onClick={(e) => {
                e.currentTarget.blur();
                togglePause.current();
              }}
              aria-label={
                paused < 0 ? t("一時停止", "Pause") : t("再開", "Resume")
              }
              title="P"
            >
              {paused < 0 ? "Ⅱ" : "▶"}
            </button>
          )}
          <button
            className={s.effects}
            aria-label={t("効果音", "Sound effects")}
            aria-pressed={sound}
            onClick={(e) => {
              toggleEffects();
              e.currentTarget.blur();
            }}
          >
            SE {sound ? "ON" : "OFF"}
          </button>
          <button
            disabled={paused >= 0}
            className={s.music}
            title={player.title}
            aria-label={t("BGM", "Music")}
            aria-pressed={player.playing}
            onClick={(e) => {
              player.toggle();
              e.currentTarget.blur();
            }}
          >
            ♫{" "}
            {player.pending
              ? "…"
              : player.failed
                ? "↻"
                : player.playing
                  ? "ON"
                  : "OFF"}
          </button>
          <button
            aria-pressed={wide}
            onClick={(e) => {
              void toggleWide();
              e.currentTarget.blur();
            }}
          >
            {wide ? t("縮小", "Exit full") : t("⛶ 全画面", "⛶ Fullscreen")}
          </button>
          {seat?.live && seat.mode === "share" && inGame && (
            <button
              className={s.onAir}
              onClick={leaveSeat}
              aria-label={t("配信を止める", "Stop sharing")}
            >
              ● LIVE ×
            </button>
          )}
          <button onClick={close}>{t("閉じる", "Close")} ×</button>
        </div>
        {title && (
          <>
            {gallery ? (
              <Stages map={map} en={en} select={changeStage} />
            ) : selecting ? (
              <Spotlight id={hero} name={fighterName} en={en} />
            ) : help ? (
              <div className={s.manual}>
                <strong>HOW TO PLAY</strong>
                {[
                  [
                    t("移動", "MOVE"),
                    t(
                      "パッドか矢印キーで移動。雪棚に近づくと雪玉を補充。",
                      "Move with the pad or arrows. Refill near snowbanks.",
                    ),
                  ],
                  [
                    t("投げる", "FIRE"),
                    t(
                      "相手が見えれば自動照準。タップで狙い撃ち。長押しで速球。",
                      "Auto-aim in sight. Tap to aim or hold Fire for speed.",
                    ),
                  ],
                  [
                    t("山なり", "LOB"),
                    t(
                      "雪棚を越えて投げる。PCではVキー。",
                      "Throw over cover with Lob or V.",
                    ),
                  ],
                  [
                    t("ダッシュ", "DASH"),
                    t(
                      "方向を2回入力するかShift。ぎりぎりで避けると即回復。",
                      "Double-tap or Shift. A close dodge restores your dash.",
                    ),
                  ],
                  [
                    t("必殺技", "SPECIAL"),
                    t(
                      "100%で必殺ボタンかBキー。",
                      "At 100% press Special or B.",
                    ),
                  ],
                ].map(([key, value]) => (
                  <div key={key}>
                    <strong>{key}</strong>
                    {value}
                  </div>
                ))}
              </div>
            ) : (
              <button
                className={s.poster}
                onClick={quickStart}
                aria-label={t(
                  "タイトルをタップして1Pスタート",
                  "Tap title to start solo",
                )}
              >
                <Attract
                  hero={hero}
                  rival={previewBoss ? "bar" : bot}
                  map={map}
                  en={en}
                />
              </button>
            )}
            <div className={s.lobby}>
              <button
                ref={launchRef}
                className={s.startNow}
                onClick={quickStart}
              >
                {previewBoss
                  ? previewCounter
                    ? t("店長の変身を試す", "Preview transformation")
                    : t("店長戦を試す（2点から）", "Preview boss")
                  : t("▶　1P スタート", "▶　1P START")}
              </button>
              <div className={s.pickRow}>
                <button
                  aria-label={t("前のキャラ", "Previous fighter")}
                  onClick={() => cycle(-1)}
                >
                  ◀
                </button>
                <button
                  aria-expanded={selecting}
                  onClick={() => {
                    setHelp(false);
                    showGallery(false);
                    setSelecting(!selecting);
                  }}
                >
                  <span>{face(hero)} </span>
                  <span aria-live="polite">
                    {fighterName}
                    <small>
                      {selecting
                        ? t("一覧を閉じる", "Hide roster")
                        : t("キャラ選択 ▾", "Select fighter ▾")}
                    </small>
                  </span>
                </button>
                <button
                  aria-label={t("次のキャラ", "Next fighter")}
                  onClick={() => cycle(1)}
                >
                  ▶
                </button>
              </div>
              {selecting && (
                <>
                  {selection}
                  {!royal && (
                    <small>
                      {t(
                        "？ 星くず急行かだるま神社で1P勝利",
                        "? Win solo on Express or Shrine",
                      )}
                    </small>
                  )}
                </>
              )}
              <div className={s.skill}>{traits[hero][Number(en)]}</div>
              {!previewBoss && (
                <button
                  className={s.openStages}
                  aria-expanded={gallery}
                  onClick={() => {
                    setSelecting(false);
                    setHelp(false);
                    showGallery(!gallery);
                  }}
                >
                  {gallery
                    ? t("✓ 決定", "✓ Confirm")
                    : t("ステージ選択", "Stage select")}
                  　·　{maps[theme(map)][Number(en)]}
                </button>
              )}
              <div className={s.links}>
                <button
                  onClick={() => {
                    setSelecting(false);
                    setHelp(false);
                    showGallery(false);
                    setSetup(true);
                  }}
                >
                  {me
                    ? t("対戦・ゲーム設定", "VS & settings")
                    : t("ゲーム設定", "Settings")}
                </button>
                <button
                  onClick={() => {
                    setSelecting(false);
                    showGallery(false);
                    setHelp(!help);
                  }}
                >
                  {help ? t("タイトルへ", "Title") : t("遊び方", "How to play")}
                </button>
              </div>
              <small>
                {t(
                  "60秒で5点先取　·　第3戦はボス！",
                  "First to 5 · 60s · Boss in round 3",
                )}
              </small>
            </div>
          </>
        )}
        <div className={s.preview} data-watch={seat?.mode === "watch"}>
          <canvas
            className={s.broadcast}
            width={440}
            height={264}
            ref={streamCanvas}
            aria-label={t("観戦画面", "Live stream")}
          />
          <div className={s.lineup}>
            {lineup.map((id, i) => (
              <div key={i}>
                <div data-face="">{face(king && i === 1 ? "bar" : id)} </div>
                <span>
                  {i === side ? t("あなた", "YOU") : (opponent?.name ?? "CPU")}
                  <small>
                    {(king && i === 1) || id === "bar"
                      ? t("とあるbarの店長", "the Bartender")
                      : label(id)}
                  </small>
                </span>
              </div>
            ))}
          </div>
          <canvas
            width={440}
            height={264}
            ref={canvas}
            aria-label={t("雪合戦のフィールド", "Snowball arena")}
          />
          {paused >= 0 && match && (
            <div className={s.stopped} role="status">
              <strong>PAUSE</strong>
              {paused === match.side ? (
                <button
                  onClick={(e) => {
                    e.currentTarget.blur();
                    togglePause.current();
                  }}
                >
                  ▶ {t("再開", "Resume")} · P
                </button>
              ) : (
                t("相手が一時停止中です", "Waiting for opponent")
              )}
              <button onClick={back}>
                {t("メニューに戻る", "Quit to menu")}
              </button>
            </div>
          )}
        </div>
        <div className={s.options}>
          {seat && !inGame && (
            <div className={s.live}>
              {seat.live
                ? seat.mode === "watch"
                  ? t("観戦中", "Watching")
                  : t("配信中", "Sharing")
                : t("観戦接続中…", "Connecting…")}{" "}
              · {roster.find((p) => p.id === seat.id)?.name}{" "}
              <button onClick={leaveSeat}>{t("切断", "Disconnect")}</button>
            </div>
          )}
          {seat?.mode === "watch" ? null : match ? (
            <>
              {done && earned && (
                <Spotlight id={earned} name={label(earned)} en={en} unlock />
              )}
              {done ? (
                <div className={s.bottom}>
                  <b>
                    {cleared ? "★ CLEAR! " : ""}
                    {done}
                  </b>
                  {match.channel && (
                    <button
                      disabled={rematch === "sent" || rematch === "gone"}
                      onClick={() => requestAgain.current()}
                    >
                      {rematch === "sent"
                        ? t("返事待ち", "Waiting…")
                        : rematch === "gone"
                          ? t("退出しました", "Disconnected")
                          : rematch === "asked"
                            ? t("再戦を受ける", "Accept rematch")
                            : t("再戦を申し込む", "Rematch")}
                    </button>
                  )}
                  {match.round && !cleared && (
                    <button
                      className={s.go}
                      onClick={won ? () => solo(match.round! + 1) : retry}
                    >
                      {won
                        ? match.round === 2
                          ? t("ボス戦へ", "Face the Bartender")
                          : t("第2戦へ", "Round 2")
                        : t("再挑戦", "Retry")}
                    </button>
                  )}
                  <button onClick={back}>{t("メニュー", "Menu")}</button>
                </div>
              ) : (
                <div
                  inert={paused >= 0}
                  className={s.pad}
                  data-flip={pads.flip}
                  data-swap={pads.swap}
                  style={
                    {
                      "--stick": pads.stick + "px",
                      "--action": pads.action + "px",
                      "--lift": pads.offset + "px",
                    } as React.CSSProperties
                  }
                >
                  <div
                    role="group"
                    aria-label={t("移動", "Move")}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      move(e);
                      doubleTap(touch.current & 15);
                    }}
                    onPointerMove={(e) => {
                      if (e.currentTarget.hasPointerCapture(e.pointerId))
                        move(e);
                    }}
                    onLostPointerCapture={(e) => {
                      touch.current &= 16;
                      e.currentTarget.style.removeProperty("--x");
                      e.currentTarget.style.removeProperty("--y");
                    }}
                  >
                    <span>✥</span>
                  </div>
                  <button onClick={back}>{t("やめる", "Quit")}</button>
                  <section>
                    <button
                      ref={special}
                      data-sp=""
                      title={moves[hero].name[Number(en)]}
                      aria-label={t("必殺技", "Special")}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        fire.current?.("special");
                      }}
                      onClick={(e) => {
                        if (!e.detail) fire.current?.("special");
                      }}
                    >
                      SP
                    </button>
                    <button
                      data-lob=""
                      onPointerDown={(e) => {
                        e.preventDefault();
                        fire.current?.("lob");
                      }}
                      onClick={(e) => {
                        if (!e.detail) fire.current?.("lob");
                      }}
                    >
                      {t("山なり", "Lob")}
                    </button>
                    <button
                      ref={dashButton}
                      data-dash=""
                      aria-label={t("ダッシュ", "Dash")}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        dash.current?.();
                      }}
                      onClick={(e) => {
                        if (!e.detail) dash.current?.();
                      }}
                    >
                      {t("ダッシュ", "Dash")}
                    </button>
                    <button
                      data-throw=""
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.currentTarget.setPointerCapture(e.pointerId);
                        held.current = performance.now();
                      }}
                      onPointerUp={release}
                      onLostPointerCapture={() => {
                        held.current = null;
                      }}
                      onPointerCancel={() => {
                        held.current = null;
                      }}
                      onClick={(e) => {
                        if (!e.detail) fire.current?.("auto");
                      }}
                    >
                      {t("投げる", "Fire")}
                    </button>
                  </section>
                </div>
              )}
              <p>
                {traits[lineup[0]][Number(en)]}　/　
                {king
                  ? t(
                      "店長は3点取られると一杯飲んで大暴れ！",
                      "The bartender goes wild after three hits!",
                    )
                  : traits[lineup[1]][Number(en)]}
              </p>
            </>
          ) : waiting ? (
            <div className={s.bottom}>
              <p role="status">
                {t(
                  "対戦相手を待っています。相手にもあなたを選んでもらってください。",
                  "Waiting for your opponent to select you…",
                )}
              </p>
              <button onClick={back}>{t("戻る", "Back")}</button>
            </div>
          ) : title ? null : (
            <>
              {!seat && (
                <button
                  className={s.returnTitle}
                  onClick={() => {
                    pick(undefined);
                    setError(false);
                    setSetup(false);
                    setHelp(false);
                  }}
                >
                  {t("◀ タイトルへ", "◀ Title")}
                </button>
              )}
              <details className={s.config}>
                <summary>{t("遊び方", "How to play")}</summary>
                <p>
                  {t(
                    "方向パッドか矢印キーで移動。雪棚のそばで雪玉を補充できます。ⅡボタンかPキーで一時停止。",
                    "Move with the pad or arrow keys. Refill near a snowbank. Pause with Ⅱ or P.",
                  )}
                </p>
                <p>
                  {t(
                    "60秒で5点先取。同点なら延長戦。雪棚は5球で壊れます。「投げる」かスペースを長押しして離すと速球。山なり（V / Q）で雪棚越え。タップで狙い撃ち、Fで連投。方向2回かShiftでダッシュ。CLOSEで即回復！ 被弾や回避で100%になると必殺技（B）が使えます。",
                    "First to 5 in 60s. Ties go to overtime. Five regular hits break a bank. Hold Fire or Space and release for speed. Lob (V / Q) over banks. Tap to aim, F for rapid fire. Double-tap or Shift to dash. Close calls reset dash! At 100% press B for your special.",
                  )}
                </p>
              </details>{" "}
              {me && (
                <div className={s.bottom}>
                  <select
                    aria-label={t("対戦相手", "Opponent")}
                    value={opponent?.id ?? ""}
                    onChange={(e) =>
                      pick(roster.find((p) => p.id === e.target.value))
                    }
                  >
                    <option value="">{t("1Pモード", "1P mode")}</option>
                    {roster
                      .filter((p) => p.id !== me.id)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                  <button
                    onClick={() => {
                      setError(false);
                      sync()
                        .then((v) => {
                          if (
                            v.people.map((p) => p.id).join() !==
                            roster.map((p) => p.id).join()
                          )
                            record([]);
                          setRoster(v.people);
                          pick(undefined);
                        })
                        .catch(() => setError(true));
                    }}
                  >
                    {t("更新", "Refresh")}
                  </button>
                </div>
              )}
              {!me && (
                <small>
                  {t(
                    "対人戦は同じ招待リンクから参加した2人で遊べます。",
                    "Join the same invitation to play a friend.",
                  )}
                </small>
              )}
              {opponent && (
                <p>
                  {t(
                    "お互いに相手を選んでスタート。直接通信のため相手にIPアドレスが伝わる場合があります。",
                    "Select each other and start. Direct play may expose your IP address to your opponent.",
                  )}
                </p>
              )}
              <div className={s.launch}>{startButton}</div>
              {controlsMap && <Stages map={map} en={en} select={changeStage} />}
              {controlsMap ? (
                <div className={s.settings}>
                  <select
                    aria-label={t("フィールド", "Field")}
                    value={theme(map)}
                    onChange={(e) => selectMap(Number(e.target.value))}
                  >
                    {maps.map((m, i) => (
                      <option value={i} key={i}>
                        {m[Number(en)]}
                      </option>
                    ))}
                  </select>
                  <button onClick={() => selectMap(shuffleBanks(map))}>
                    {t("雪棚を混ぜる", "Shuffle")}
                  </button>
                  <button aria-pressed={real} onClick={() => setReal(!real)}>
                    {t("リアル", "Real")} {real ? "ON" : "OFF"}
                  </button>
                </div>
              ) : (
                <p>
                  {t(
                    "フィールドとモードは相手が選びます。",
                    "Your opponent chooses the field and mode.",
                  )}
                </p>
              )}
              {controlsMap && <small>{features[theme(map)][Number(en)]}</small>}
              {!opponent && (
                <label className={s.difficulty}>
                  CPU
                  <select
                    aria-label={t("CPU難易度", "CPU difficulty")}
                    value={level}
                    onChange={(e) => setLevel(e.target.value as typeof level)}
                  >
                    <option value="easy">{t("やさしい", "Easy")}</option>
                    <option value="normal">{t("ふつう", "Normal")}</option>
                    <option value="hard">{t("むずかしい", "Hard")}</option>
                  </select>
                </label>
              )}
              {controlsMap && real && (
                <small>
                  {t(
                    "雪壁の向こうにいる相手は見えません。足跡を探そう。",
                    "Snowbanks hide rivals. Follow their tracks.",
                  )}
                </small>
              )}
              <details className={s.config}>
                <summary>
                  {t("操作設定", "Controls")}　·　{pads.stick}px / {pads.action}
                  px
                </summary>
                {(["stick", "action", "offset"] as const).map((key, j) => (
                  <label key={key}>
                    {
                      [
                        t("移動パッド", "Move pad"),
                        t("ボタン", "Buttons"),
                        t("上下位置", "Height"),
                      ][j]
                    }
                    <input
                      type="range"
                      min={[78, 44, -32][j]}
                      max={[146, 70, 32][j]}
                      step={2}
                      value={pads[key]}
                      onChange={(e) =>
                        configure({ ...pads, [key]: Number(e.target.value) })
                      }
                    />
                    {pads[key]} px
                  </label>
                ))}
                <button
                  aria-pressed={pads.flip}
                  onClick={() => configure({ ...pads, flip: !pads.flip })}
                >
                  {t("左右反転", "Lefty")}
                </button>
                <button
                  aria-pressed={pads.swap}
                  onClick={() => configure({ ...pads, swap: !pads.swap })}
                >
                  {t("投球とダッシュを交換", "Swap dash & fire")}
                </button>
                <button
                  onClick={() =>
                    configure({
                      stick: 102,
                      action: 56,
                      flip: false,
                      offset: 0,
                      swap: false,
                    })
                  }
                >
                  {t("初期化", "Reset")}
                </button>
                <div
                  className={s.padDemo}
                  style={{ flexDirection: pads.flip ? "row-reverse" : "row" }}
                >
                  <span style={{ width: pads.stick * 0.8 }}>✥</span>
                  <section
                    style={{
                      gridTemplateColumns:
                        "repeat(2," + pads.action * 0.8 + "px)",
                    }}
                  >
                    <span>★</span>
                    <span>↗</span>
                    <span>{pads.swap ? "●" : "»"}</span>
                    <span>{pads.swap ? "»" : "●"}</span>
                  </section>
                </div>
              </details>
              {selection}{" "}
              <div className={s.choose}>
                <button
                  aria-label={t("前のキャラ", "Previous fighter")}
                  onClick={() =>
                    choose(
                      fighters[
                        (fighters.indexOf(hero) + fighters.length - 1) %
                          fighters.length
                      ],
                    )
                  }
                >
                  ◀
                </button>
                <span>
                  {traits[hero][Number(en)]}
                  <br />
                  <b className={s.skill}>
                    ★ {moves[hero].name[Number(en)]} ·{" "}
                    {descriptions[hero][Number(en)]}
                  </b>
                </span>
                <button
                  aria-label={t("次のキャラ", "Next fighter")}
                  onClick={() =>
                    choose(
                      fighters[(fighters.indexOf(hero) + 1) % fighters.length],
                    )
                  }
                >
                  ▶
                </button>
              </div>
              <div className={s.stats}>
                {[
                  [
                    t("移動", "Move"),
                    ["deer", "rabbit", "penguin", "pigeon"].includes(hero)
                      ? 5
                      : 3,
                  ],
                  [
                    t("球速", "Speed"),
                    hero === "radish"
                      ? 5
                      : hero === "shrimp" || hero === "capy"
                        ? 2
                        : 3,
                  ],
                  [
                    t("補充", "Refill"),
                    hero === "capy" ? 5 : hero === "shrimp" ? 2 : 3,
                  ],
                ].map(([title, level]) => (
                  <span key={title}>
                    {title}
                    <i style={{ "--bars": level } as React.CSSProperties} />
                  </span>
                ))}
              </div>
              {unlocked && hero !== "bar" && (
                <button className={s.skill} onClick={() => choose("bar")}>
                  {t("★ 店長を使う", "★ Play as Bartender")}
                </button>
              )}
              {!opponent && (
                <div className={s.choose}>
                  <button
                    aria-label={t("前のCPU", "Previous CPU")}
                    onClick={() =>
                      setBot(avatars[(avatars.indexOf(bot) + 15) % 16])
                    }
                  >
                    ◀
                  </button>
                  <span>CPU　{traits[bot][Number(en)]}</span>
                  <button
                    aria-label={t("次のCPU", "Next CPU")}
                    onClick={() =>
                      setBot(avatars[(avatars.indexOf(bot) + 1) % 16])
                    }
                  >
                    ▶
                  </button>
                </div>
              )}
              {me && roster.length > 1 && !seat && (
                <details className={s.config}>
                  <summary>{t("観戦席", "Spectator")}</summary>
                  <p>
                    {t(
                      "お互いを選び、選手は「見せる」、観客は「観る」を押します。切断までゲーム画面だけを1人に送ります。直接接続でIPアドレスが相手に伝わる場合があります。",
                      "Select each other, then Share or Watch. Only the game canvas is shared with one person until disconnect. A peer may see your IP address.",
                    )}
                  </p>
                  <select
                    aria-label={t("観戦の相手", "Spectator peer")}
                    value={viewer}
                    onChange={(e) => selectViewer(e.target.value)}
                  >
                    <option value="">{t("相手を選択", "Choose")}</option>
                    {roster
                      .filter((p) => p.id !== me.id)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                  <button disabled={!viewer} onClick={() => seatAs("share")}>
                    {t("見せる", "Share")}
                  </button>
                  <button disabled={!viewer} onClick={() => seatAs("watch")}>
                    {t("観る", "Watch")}
                  </button>
                </details>
              )}
              {me && roster.length >= 3 && (
                <Cup
                  key={roster.map((p) => p.id).join()}
                  people={roster}
                  wins={wins}
                  record={record}
                  me={me.id}
                  en={en}
                  pick={pick}
                />
              )}
              {error && (
                <p role="alert">
                  {t(
                    "接続できませんでした。両方の画面を開いたまま再試行するか、CPUと遊んでください。",
                    "Connection failed. Keep both windows open and retry, or try 1P mode.",
                  )}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
  function doubleTap(direction: number) {
    if (!direction) return;
    const now = performance.now();
    if (
      lastTap.current.direction === direction &&
      now - lastTap.current.time < 280
    ) {
      dash.current?.();
      lastTap.current.direction = 0;
    } else lastTap.current = { direction, time: now };
  }
  function move(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    const length = Math.hypot(x, y);
    const scale = Math.min(1, (r.width * 0.23) / Math.max(1, length));
    e.currentTarget.style.setProperty("--x", x * scale + "px");
    e.currentTarget.style.setProperty("--y", y * scale + "px");
    touch.current =
      (touch.current & 16) |
      (Math.min(
        31,
        Math.max(7, Math.round((31 * length) / (r.width * 0.36))),
      ) <<
        6) |
      (Math.abs(x) > Math.max(5, Math.abs(y) * 0.41) ? (x < 0 ? 1 : 2) : 0) |
      (Math.abs(y) > Math.max(5, Math.abs(x) * 0.41) ? (y < 0 ? 4 : 8) : 0);
  }
}
