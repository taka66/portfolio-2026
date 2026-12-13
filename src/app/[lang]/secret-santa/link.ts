import type { View } from "@/lib/santa/game";
export type Sync = (fields?: Record<string, unknown>) => Promise<View>;

// Lower public ID offers. A new nonce prevents a stale answer from joining a rematch.
export function connect(
  host: boolean,
  opponent: string,
  sync: Sync,
  ready: (channel: RTCDataChannel) => void,
  fail: () => void,
) {
  let stopped = false,
    connected = false,
    peer: RTCPeerConnection | undefined,
    retry = 0,
    nonce = "";
  const timeout = window.setTimeout(lost, 55000);
  function stop() {
    stopped = true;
    clearTimeout(timeout);
    clearTimeout(retry);
    peer?.close();
  }
  function lost() {
    if (!stopped) {
      stop();
      fail();
    }
  }
  function attach(pc: RTCPeerConnection, ch: RTCDataChannel) {
    if (pc !== peer || stopped || ch.label !== "flurry") {
      ch.close();
      return;
    }
    ch.onopen = () => {
      if (stopped || pc !== peer || connected) return;
      connected = true;
      clearTimeout(timeout);
      clearTimeout(retry);
      ready(ch);
    };
    ch.onclose = () => {
      if (pc === peer && connected) lost();
    };
  }
  function create() {
    const old = peer;
    const pc = (peer = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    }));
    old?.close();
    pc.onconnectionstatechange = () => {
      if (pc === peer && pc.connectionState === "failed") lost();
    };
    if (host) attach(pc, pc.createDataChannel("flurry", { ordered: true }));
    else pc.ondatachannel = (e) => attach(pc, e.channel);
    return pc;
  }
  async function publish(pc: RTCPeerConnection) {
    await pc.setLocalDescription(
      host ? await pc.createOffer() : await pc.createAnswer(),
    );
    if (pc.iceGatheringState !== "complete")
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 3000);
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === "complete") {
            clearTimeout(timer);
            resolve();
          }
        };
      });
    if (!stopped && !connected)
      await sync({ opponent, sdp: pc.localDescription!.sdp, nonce });
  }
  async function poll() {
    if (stopped || connected) return;
    const { signal } = await sync({ opponent });
    if (stopped || connected) return;
    if (signal && host && signal.nonce === nonce) {
      await peer!.setRemoteDescription({ type: "answer", sdp: signal.sdp });
      return;
    }
    if (signal && !host && signal.nonce !== nonce) {
      nonce = signal.nonce;
      const pc = create();
      await pc.setRemoteDescription({ type: "offer", sdp: signal.sdp });
      await publish(pc);
    }
    if (!stopped && !connected)
      retry = window.setTimeout(() => poll().catch(lost), 1800);
  }
  async function start() {
    if (host) {
      nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (v) =>
        v.toString(16).padStart(2, "0"),
      ).join("");
      await publish(create());
    }
    await poll();
  }
  void start().catch(lost);
  return stop;
}
