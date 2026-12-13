// QR Model 2, version 6-M, byte mode, mask 0. Four RS(43,27) blocks.
// Return null for long preview domains so the ordinary share link stays usable.
export function inviteMatrix(url: string) {
  const data = new TextEncoder().encode(url);
  if (data.length > 106) return null;
  const words = new Uint8Array(108);
  words[0] = 0x40 | (data.length >> 4);
  words[1] = data.length << 4;
  data.forEach((v, i) => {
    words[i + 1] |= v >> 4;
    words[i + 2] = v << 4;
  });
  for (let i = data.length + 2; i < 108; i++)
    words[i] = (i - data.length) % 2 ? 17 : 236;
  const blocks = Array.from({ length: 4 }, (_, i) =>
    parity(words.slice(i * 27, i * 27 + 27)),
  );
  const bits = Array.from({ length: 172 }, (_, i) => blocks[i % 4][i >> 2]);
  const n = 41,
    grid = Array.from({ length: n }, () => Array<number>(n).fill(-1));
  for (let i = 0; i < n; i++) grid[6][i] = grid[i][6] = 1 - (i % 2);
  function mark(x: number, y: number, r: number) {
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const d = Math.max(Math.abs(i), Math.abs(j));
        if (grid[y + j]?.[x + i] !== undefined)
          grid[y + j][x + i] = Number(d !== (r === 4 ? 2 : 1) && d !== 4);
      }
  }
  mark(3, 3, 4);
  mark(37, 3, 4);
  mark(3, 37, 4);
  mark(34, 34, 2);
  for (let i = 0; i < 15; i++) {
    const bit = (0x5412 >> i) & 1;
    if (i < 8) grid[i < 6 ? i : i + 1][8] = grid[8][40 - i] = bit;
    else grid[8][i === 8 ? 7 : 14 - i] = grid[26 + i][8] = bit;
  }
  grid[33][8] = 1;
  let cursor = 0,
    up = true;
  for (let right = 40; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let row = 0; row < n; row++) {
      const y = up ? 40 - row : row;
      for (const x of [right, right - 1]) {
        if (grid[y][x] !== -1) continue;
        const bit = (bits[cursor >> 3] >> (7 - (cursor % 8))) & 1;
        grid[y][x] = bit ^ Number((x + y) % 2 === 0);
        cursor++;
      }
    }
    up = !up;
  }
  return grid;
}
function multiply(a: number, b: number) {
  let v = 0;
  for (; b; b >>= 1) {
    if (b & 1) v ^= a;
    a = (a << 1) ^ (a & 128 ? 0x11d : 0);
  }
  return v;
}
function parity(data: Uint8Array) {
  const generator = new Uint8Array(17);
  generator[0] = 1;
  for (let i = 0, root = 1; i < 16; i++, root = multiply(root, 2)) {
    for (let k = i + 1; k > 0; k--)
      generator[k] ^= multiply(generator[k - 1], root);
  }
  const out = new Uint8Array(43);
  out.set(data);
  for (let i = 0; i < data.length; i++) {
    const lead = out[i];
    for (let j = 0; j <= 16; j++) out[i + j] ^= multiply(generator[j], lead);
  }
  out.set(data);
  return out;
}
