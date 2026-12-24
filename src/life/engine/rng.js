// 可重現的亂數：狀態存在遊戲存檔裡，同一顆種子加上同樣的選擇會得到同樣的人生。
export function next(s) {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const chance = (s, p) => next(s) < p;
export const between = (s, lo, hi) => lo + (hi - lo) * next(s);
export const pick = (s, list) => list[Math.floor(next(s) * list.length)];

/** 近似常態分布（平均 0、標準差 1），用 Box–Muller。 */
export function gauss(s) {
  const u = Math.max(next(s), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next(s));
}

export function weighted(s, items, weightOf) {
  const weights = items.map((item) => Math.max(0, weightOf(item)));
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  let r = next(s) * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r < 0) return items[i];
  }
  return items.at(-1);
}
