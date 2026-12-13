import { connect, type Sync } from "./link";
export type Seat = { id: string; mode: "watch" | "share"; live: boolean };
// Share the game canvas alone. Never send the room, DOM or hidden positions.
export function sit(
  me: string,
  seat: Seat,
  sync: Sync,
  canvas: HTMLCanvasElement,
  screen: HTMLCanvasElement,
  ready: () => void,
  fail: () => void,
) {
  let active = true,
    linked = false,
    busy = false,
    loop = 0,
    hello = 0;
  const stop = () => {
    active = false;
    clearInterval(loop);
    clearInterval(hello);
    leave();
  };
  const lost = () => {
    if (!active) return;
    stop();
    fail();
  };
  const leave = connect(
    me < seat.id,
    seat.id,
    sync,
    (ch) => {
      ch.binaryType = "arraybuffer";
      const greet = () => {
        if (ch.readyState === "open") ch.send("seat1:" + seat.mode);
      };
      const limit = Date.now() + 7000;
      hello = window.setInterval(() => {
        if (Date.now() > limit) lost();
        else greet();
      }, 300);
      ch.onmessage = async ({ data }) => {
        if (!active) return;
        if (!linked) {
          if (data !== "seat1:" + (seat.mode === "watch" ? "share" : "watch")) {
            lost();
            return;
          }
          linked = true;
          clearInterval(hello);
          greet();
          ready();
          if (seat.mode === "share")
            loop = window.setInterval(() => {
              if (busy || ch.readyState !== "open" || ch.bufferedAmount > 32000)
                return;
              busy = true;
              canvas.toBlob(
                (blob) => {
                  busy = false;
                  if (
                    active &&
                    blob &&
                    blob.size <= 60000 &&
                    ch.readyState === "open"
                  )
                    ch.send(blob);
                },
                "image/jpeg",
                0.78,
              );
            }, 100);
          return;
        }
        if (
          seat.mode !== "watch" ||
          busy ||
          !(data instanceof ArrayBuffer) ||
          data.byteLength > 60000
        )
          return;
        busy = true;
        try {
          const img = await createImageBitmap(
            new Blob([data], { type: "image/jpeg" }),
          );
          if (active && img.width === 440 && img.height === 264)
            screen.getContext("2d")?.drawImage(img, 0, 0);
          img.close();
        } catch {
          /* Ignore an unreadable frame. */
        } finally {
          busy = false;
        }
      };
      greet();
    },
    lost,
  );
  return stop;
}
