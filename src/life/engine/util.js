export const clamp = (v, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
export const sum = (list) => list.reduce((a, b) => a + b, 0);
export const round = (v, unit = 1) => Math.round(v / unit) * unit;

/** 依目前物價調整的金額，取到好讀的位數。 */
export function scaled(s, amount) {
  const v = amount * s.eco.cpi;
  const a = Math.abs(v);
  return round(v, a >= 1000000 ? 10000 : a >= 100000 ? 1000 : a >= 1000 ? 100 : 10);
}

/** 中文金額：3,200 元、12.5 萬元、1,250 萬元。 */
export function money(v) {
  const n = Math.round(v);
  const a = Math.abs(n);
  const sign = n < 0 ? "−" : "";
  if (a >= 100000000) return `${sign}${trim(a / 100000000, 2)} 億元`;
  if (a >= 1000000) return `${sign}${Math.round(a / 10000).toLocaleString("en-US")} 萬元`;
  if (a >= 10000) return `${sign}${trim(a / 10000, 1)} 萬元`;
  return `${sign}${a.toLocaleString("en-US")} 元`;
}
const trim = (v, d) => String(Number(v.toFixed(d)));

export const pct = (v, d = 1) => `${(v * 100).toFixed(d)}%`;
export const signed = (v) => (v > 0 ? "+" : "") + money(v);

/** 等額本息的每月應繳金額。 */
export function payment(principal, yearlyRate, months) {
  if (months <= 0) return principal;
  const r = yearlyRate / 12;
  return r === 0 ? principal / months : (principal * r) / (1 - (1 + r) ** -months);
}
