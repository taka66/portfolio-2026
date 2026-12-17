export const W = 860,
  H = 550;
export const clamp = (v: number, l: number, h: number) =>
  Math.max(l, Math.min(h, v));

export const fieldZoom = (w: number, h: number) =>
  Math.max(w / 1150, h / 790, Math.min(w, h) / 465);
export const viewLeft = (x: number, width: number) =>
  clamp(x - width / 2, -145, W + 145 - width);

// Preserve the logical viewport and cap the extra fill cost on large screens.
export function tomoDensity(w: number, h: number, dpr: number) {
  return Math.max(1, Math.min(2, dpr, Math.sqrt(2_500_000 / (w * h))));
}

export const guestSize = 56;
