import { CITIES } from "./params";
import { chance, gauss, weighted } from "./rng";
import { clamp } from "./util";

// 景氣循環：每一季依機率換到下一個階段。報酬為單季平均與標準差 [假設]，
// 長期平均刻意設得比 0050 過去二十多年的年化 12.6% 保守。
export const REGIMES = {
  boom: { name: "熱絡", stay: 0.8, next: { normal: 0.6, slow: 0.4 }, tw: [0.046, 0.055], bond: [0.003, 0.02], crypto: [0.11, 0.24], house: 0.012, hire: 1.3, layoff: 0.4, wage: 0.009 },
  normal: { name: "平穩", stay: 0.82, next: { boom: 0.5, slow: 0.42, crisis: 0.08 }, tw: [0.027, 0.055], bond: [0.007, 0.018], crypto: [0.03, 0.2], house: 0.006, hire: 1, layoff: 1, wage: 0.0065 },
  slow: { name: "趨緩", stay: 0.68, next: { normal: 0.7, crisis: 0.3 }, tw: [-0.01, 0.07], bond: [0.009, 0.02], crypto: [-0.09, 0.2], house: 0, hire: 0.75, layoff: 1.8, wage: 0.004 },
  crisis: { name: "衰退", stay: 0.45, next: { recovery: 1 }, tw: [-0.145, 0.07], bond: [0.012, 0.035], crypto: [-0.28, 0.2], house: -0.022, hire: 0.4, layoff: 4, wage: 0.001 },
  recovery: { name: "復甦", stay: 0.62, next: { normal: 0.65, boom: 0.35 }, tw: [0.095, 0.07], bond: [0.008, 0.02], crypto: [0.15, 0.26], house: 0.003, hire: 0.95, layoff: 1.2, wage: 0.005 },
};

export function newEconomy() {
  return {
    regime: "normal",
    lastRegime: "normal",
    since: 0,
    cpi: 1,
    wage: 1,
    policy: 0.02125,
    house: Object.fromEntries(Object.keys(CITIES).map((c) => [c, 1])),
    px: { tw: 100, global: 100, div: 100, bond: 100, stock: 100, crypto: 100 },
    ret: { tw: 0, global: 0, div: 0, bond: 0, stock: 0, crypto: 0 },
    path: [100],
    crises: 0,
  };
}

export function stepEconomy(s) {
  const e = s.eco;
  e.lastRegime = e.regime;
  // 前四季給玩家一點適應時間，不會直接進入衰退
  const from = REGIMES[e.regime];
  if (!chance(s, from.stay)) {
    const options = Object.entries(from.next).filter(([k]) => k !== "crisis" || s.q > 6);
    e.regime = weighted(s, options, ([, w]) => w)?.[0] ?? e.regime;
    e.since = 0;
    if (e.regime === "crisis") e.crises++;
  } else e.since++;

  const r = REGIMES[e.regime];
  const m = gauss(s);
  const tw = r.tw[0] + r.tw[1] * m;
  const ret = {
    tw,
    global: r.tw[0] * 0.92 + r.tw[1] * 0.85 * (0.72 * m + 0.69 * gauss(s)),
    div: r.tw[0] * 0.78 + r.tw[1] * 0.75 * (0.85 * m + 0.53 * gauss(s)),
    bond: r.bond[0] + r.bond[1] * gauss(s),
    stock: r.tw[0] * 0.85 + r.tw[1] * 1.1 * m + 0.13 * gauss(s),
    crypto: r.crypto[0] + r.crypto[1] * gauss(s),
  };

  // 利率：景氣熱絡時偏向升息，衰退時降息；每次半碼
  const bias = { boom: 0.28, normal: 0.03, slow: -0.12, crisis: -0.65, recovery: -0.05 }[e.regime];
  if (chance(s, Math.abs(bias) + 0.05)) {
    const step = Math.sign(bias) * (e.regime === "crisis" ? 0.0025 : 0.00125);
    e.policy = clamp(e.policy + step, 0.01, 0.04);
    ret.bond -= step * 6;
  }
  for (const k of Object.keys(ret)) {
    e.ret[k] = Math.max(-0.75, ret[k]);
    e.px[k] *= 1 + e.ret[k];
  }
  e.path.push(Math.round(e.px.tw * 10) / 10);

  e.cpi *= 1 + clamp(0.0047 + (e.regime === "boom" ? 0.0015 : 0) + 0.0018 * gauss(s), -0.001, 0.014);
  e.wage *= 1 + r.wage;
  for (const c of Object.keys(e.house)) {
    e.house[c] *= 1 + clamp(r.house + 0.009 * gauss(s), -0.05, 0.05);
  }
}
