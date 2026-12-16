export const W = 860,
  H = 550;
export const clamp = (v: number, l: number, h: number) =>
  Math.max(l, Math.min(h, v));

export const fieldZoom = (w: number, h: number) =>
  Math.max(w / 1150, h / 790, Math.min(w, h) / 465);
export const viewLeft = (x: number, width: number) =>
  clamp(x - width / 2, -145, W + 145 - width);
