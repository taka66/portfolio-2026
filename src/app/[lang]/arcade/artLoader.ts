// Keep sprite order stable even when different files finish or retry out of order.
async function decodeSheet(name: string, signal?: AbortSignal) {
  const image = new Image();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = () => image.removeAttribute("src");
  signal?.throwIfAborted();
  signal?.addEventListener("abort", cancel, { once: true });
  try {
    image.src = "/arcade/" + name + ".webp";
    await Promise.race([
      image.decode(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          cancel();
          reject(new Error("Sprite timeout: " + name));
        }, 15000);
      }),
    ]);
    return image;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}

export async function loadSheets(
  names: string[],
  progress?: (percent: number) => void,
  signal?: AbortSignal,
  decode = decodeSheet,
) {
  const unique = [...new Set(names)];
  let done = 0;
  const pending = new Map(
    unique.map((name) => [
      name,
      (async () => {
        let sheet: HTMLImageElement;
        try {
          sheet = await decode(name, signal);
        } catch {
          signal?.throwIfAborted();
          sheet = await decode(name, signal);
        }
        if (!signal?.aborted)
          progress?.(Math.floor((++done * 100) / unique.length));
        return sheet;
      })(),
    ]),
  );
  return Promise.all(names.map((name) => pending.get(name)!));
}
