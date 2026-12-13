// Sparse trees leave room for captions. Dense trees fill tapering tiers.
export function placement(index: number, count: number) {
  if (count <= 8) {
    const u = (index + 0.5) / count,
      side = index % 2 ? 1 : -1;
    return {
      x: 50 + side * (7 + u * 19),
      y: 24 + u * 57,
      size: count < 6 ? 10.6 : 9,
    };
  }
  const rows = count <= 12 ? 4 : count <= 20 ? 5 : 6;
  const sizes = Array.from({ length: rows }, (_, i) => i + 1);
  let diff = count - sizes.reduce((a, b) => a + b, 0);
  for (let i = 0; diff !== 0; i++) {
    const row = rows - 1 - (i % rows);
    sizes[row] += Math.sign(diff);
    diff -= Math.sign(diff);
  }
  let row = 0;
  while (index >= sizes[row]) index -= sizes[row++];
  const step = Math.min(12, (27 + row * 9) / sizes[row]);
  return {
    x: 50 + (index - (sizes[row] - 1) / 2) * step,
    y: 26 + (row * 55) / (rows - 1),
    size: Math.min(8.8, step * 0.84),
  };
}
