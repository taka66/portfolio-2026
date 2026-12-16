// First visible row, collar, sole (exclusive). Keep the head at native scale;
// distribute the extra height below the collar. Knees stay bent on throws.
const bounds = [
  [11, 33, 90],
  [11, 33, 89],
  [17, 38, 89],
  [7, 29, 90],
  [13, 40, 91],
  [7, 29, 91],
  [7, 29, 91],
  [5, 27, 92],
  [7, 29, 91],
  [7, 29, 91],
  [7, 29, 91],
  [9, 31, 91],
] as const;
const roster = [0, 3, 4, 10] as const;

export function drawKaiPose(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  frame: number,
  card?: number,
) {
  const [top, collar, sole] = bounds[frame];
  const sx = card === undefined ? (frame % 6) * 96 : card * 96;
  const sy = card === undefined ? 576 + Math.floor(frame / 6) * 96 : 0;
  const size = card === undefined ? 74 : 96;
  const px = (n: number) => Math.round((n * size) / 96);
  const left =
    card === undefined
      ? px([2, 4, 10, 11].includes(frame) ? 12 : 0) - 37
      : card * 96;
  const origin = card === undefined ? -47 : 0;
  const crown = frame === 2 ? 11 : frame === 4 ? 8 : 4;
  const neck = px(crown + collar - top);
  const bottom = px(92);
  c.drawImage(
    img,
    sx,
    sy + top,
    96,
    collar - top,
    left,
    origin + px(crown),
    size,
    neck - px(crown),
  );
  c.drawImage(
    img,
    sx,
    sy + collar,
    96,
    sole - collar,
    left,
    origin + neck,
    size,
    bottom - neck,
  );
}

// Build the four CSS animation cells from the small selection sheet only.
export function kaiRoster(node: HTMLElement | null) {
  if (!node) return;
  const img = new Image();
  img.onload = () => {
    const sheet = document.createElement("canvas");
    sheet.width = 384;
    sheet.height = 96;
    const c = sheet.getContext("2d");
    if (!c) return;
    c.imageSmoothingEnabled = false;
    roster.forEach((frame, i) => drawKaiPose(c, img, frame, i));
    node.style.backgroundImage = "url(" + sheet.toDataURL() + ")";
  };
  img.src = "/arcade/select-kai.webp";
  return () => {
    img.onload = null;
  };
}
