import { EVENTS, EVENT_BY_ID, MENTIONS_DAD } from "../data/events";
import { FRIENDS, PARTNERS } from "../data/people";
import { CITIES } from "./params";
import { addLoan, debtOf, investValue, liquid, pay } from "./finance";
import { jobTitle } from "./career";
import { chance, weighted } from "./rng";
import { clamp, money, scaled } from "./util";

/**
 * 劇情文字的代換：{30000} 會依物價調整並轉成中文金額，
 * {p} 伴侶、{kid} 最小的孩子、{city} 城市、{me} 主角、{job} 職稱。
 */
export function fill(s, text) {
  const raw = typeof text === "function" ? text(s) : text;
  return raw.replace(/\{(\w+)\}/g, (whole, key) => {
    if (/^\d+$/.test(key)) return money(scaled(s, Number(key)));
    return (
      { p: s.partner?.name ?? "對方", kid: s.kids.at(-1)?.name ?? "孩子", kid1: s.kids[0]?.name ?? "孩子", city: CITIES[s.home.city].name, me: s.name, job: jobTitle(s), pet: s.pet?.name ?? "貓" }[key] ?? whole
    );
  });
}

const STATS = ["mood", "health", "stress", "skill", "network", "wisdom"];

/** 越接近滿分，進步越慢：能力全程遞減，心情、健康與感情從 60 分起遞減。 */
function soften(key, now, delta) {
  if (delta <= 0 || key === "stress") return delta;
  if (["skill", "network", "wisdom"].includes(key)) return delta * 0.8 * Math.max(0.05, 1 - now / 103);
  return delta * Math.max(0.12, 1 - Math.max(0, now - 60) / 48);
}

/** 套用一個結果。金額欄位都會依物價調整；run 可做任何自訂處理。 */
export function applyFx(s, fx = {}) {
  for (const k of STATS) if (fx[k]) s.stat[k] = clamp(s.stat[k] + soften(k, s.stat[k], fx[k]));
  if (fx.cash > 0) s.cash += scaled(s, fx.cash);
  if (fx.cash < 0) pay(s, scaled(s, -fx.cash));
  if (fx.perf && s.job) s.job.perf = clamp(s.job.perf + fx.perf);
  if (fx.raise && s.job) s.job.salary = Math.round((s.job.salary * (1 + fx.raise)) / 100) * 100;
  if (fx.parents) s.parents.bond = clamp(s.parents.bond + soften("bond", s.parents.bond, fx.parents));
  if (fx.phealth) s.parents.health = clamp(s.parents.health + fx.phealth);
  if (fx.love && s.partner) s.partner.bond = clamp(s.partner.bond + soften("bond", s.partner.bond, fx.love));
  for (const k of Object.keys(FRIENDS)) if (fx[k]) s.friends[k] = clamp(s.friends[k] + soften("bond", s.friends[k], fx[k]));
  if (fx.side) s.sideLevel = clamp(s.sideLevel + fx.side, 0, 10);
  if (fx.loan) addLoan(s, { type: "personal", rate: 0.075, months: 60, name: "信用貸款", ...fx.loan, amount: scaled(s, fx.loan.amount) });
  if (fx.loan && !fx.loan.spent) s.cash += scaled(s, fx.loan.amount);
  for (const f of [fx.flag ?? []].flat()) s.flags[f] = s.q || 0.5; // 第 0 季也要是真值
  for (const f of [fx.unflag ?? []].flat()) delete s.flags[f];
  for (const [id, after] of Object.entries(fx.queue ?? {})) s.queue.push({ id, at: s.q + after });
  if (fx.term) learnTerm(s, fx.term);
  if (fx.log) s.log.push({ q: s.q, text: fill(s, fx.log), tone: fx.tone ?? "life" });
  fx.run?.(s);
}

export function learnTerm(s, term) {
  for (const t of [term].flat()) {
    if (s.terms.includes(t)) continue;
    s.terms.push(t);
    s.stat.wisdom = clamp(s.stat.wisdom + soften("wisdom", s.stat.wisdom, 1.4));
  }
}

const snapshot = (s) => ({
  ...Object.fromEntries(STATS.map((k) => [k, s.stat[k]])),
  liquid: liquid(s), debt: debtOf(s), invest: investValue(s), salary: s.job?.salary ?? 0,
  parents: s.parents.bond, phealth: s.parents.health, love: s.partner?.bond ?? null, partner: s.partner?.id,
  ...Object.fromEntries(Object.keys(FRIENDS).map((k) => [`f_${k}`, s.friends[k]])),
});

const LABELS = { mood: "心情", health: "健康", stress: "壓力", skill: "專業", network: "人脈", wisdom: "財商", parents: "爸媽", phealth: "爸媽健康" };

/** 比較前後狀態，產生結果卡上的數字標籤。 */
function chipsBetween(s, a, b) {
  const chips = [];
  const cash = (key, label, badWhenUp) => {
    const d = Math.round(b[key] - a[key]);
    if (Math.abs(d) >= 10) chips.push({ label, value: (d > 0 ? "+" : "") + money(d), good: badWhenUp ? d < 0 : d > 0 });
  };
  cash("liquid", "現金");
  cash("debt", "負債", true);
  cash("invest", "投資");
  if (a.salary && b.salary) cash("salary", "月薪");
  for (const [k, label] of Object.entries(LABELS)) {
    const d = Math.round(b[k] - a[k]);
    if (d) chips.push({ label, value: (d > 0 ? "+" : "−") + Math.abs(d), good: k === "stress" ? d < 0 : d > 0 });
  }
  if (a.partner && a.partner === b.partner) {
    const d = Math.round(b.love - a.love);
    if (d) chips.push({ label: s.partner.name, value: (d > 0 ? "+" : "−") + Math.abs(d), good: d > 0 });
  }
  for (const [k, f] of Object.entries(FRIENDS)) {
    const d = Math.round(b[`f_${k}`] - a[`f_${k}`]);
    if (d) chips.push({ label: f.name, value: (d > 0 ? "+" : "−") + Math.abs(d), good: d > 0 });
  }
  return chips;
}

export const choicesOf = (s, event) => (typeof event.choices === "function" ? event.choices(s) : event.choices);

/** 選項的狀態：能不能選、費用多少、會不會動用信用卡。 */
export function choiceInfo(s, choice) {
  const need = choice.need ? choice.need(s) : true;
  const cost = choice.cost ? scaled(s, choice.cost) : (choice.rawCost?.(s) ?? 0);
  return { blocked: need === true ? null : need || "條件不足", cost, credit: cost > liquid(s) };
}

export function resolveChoice(s, index) {
  const event = EVENT_BY_ID[s.current.id];
  const choice = choicesOf(s, event)[index];
  if (!choice || choiceInfo(s, choice).blocked) return;
  const before = snapshot(s);
  const entries = s.log.length;
  const cost = choiceInfo(s, choice).cost;
  if (cost) pay(s, cost);
  const list = typeof choice.out === "string" ? [[1, choice.out, choice.fx]] : choice.out;
  const [, text, fx] = weighted(s, list, ([p]) => (typeof p === "function" ? p(s) : p)) ?? list[0];
  // 文字先代換，避免結果改變狀態（例如分手）後名字消失
  const early = fill(s, text);
  applyFx(s, choice.fx && typeof choice.out !== "string" ? choice.fx : undefined);
  applyFx(s, fx);
  const term = [fx?.term ?? choice.fx?.term ?? event.term ?? []].flat()[0] ?? null;
  if (event.term) learnTerm(s, event.term);
  s.current.outcome = { choice: fill(s, choice.t), text: early, chips: chipsBetween(s, before, snapshot(s)), term };
  // 沒有寫進大事的選擇，也留一行小字
  if (s.log.length === entries) s.log.push({ q: s.q, text: `${s.current.title}：${s.current.outcome.choice}`, tone: "small" });
  s.phase = "outcome";
}

const eligible = (s, e) => {
  const last = s.seen[e.id];
  if (last !== undefined && (e.once !== false || s.q - last < (e.cool ?? 12))) return false;
  if (s.parents.gone && MENTIONS_DAD.has(e.id)) return false;
  if (e.age && (s.q < (e.age[0] - 22) * 4 || s.q >= (e.age[1] - 22) * 4)) return false;
  return !e.when || Boolean(e.when(s));
};

/** 決定這一季會發生哪些事：先排系統事件與連續劇情，再抽隨機事件。 */
export function pickEvents(s) {
  const due = s.queue.filter((x) => x.at <= s.q).map((x) => x.id);
  s.queue = s.queue.filter((x) => x.at > s.q);
  const list = [...new Set([...s.forced, ...due])];
  s.forced = [];

  const pool = EVENTS.filter((e) => !e.manual && !list.includes(e.id) && eligible(s, e));
  const target = Math.max(list.length, list.length >= 2 ? 0 : chance(s, 0.42) ? 2 : 1);
  const usedCats = new Set();
  while (list.length < target) {
    const e = weighted(s, pool.filter((x) => !list.includes(x.id) && !usedCats.has(x.cat)), (x) => {
      const w = typeof x.w === "function" ? x.w(s) : (x.w ?? 1);
      return s.seen[x.id] === undefined ? w : w * 0.35;
    });
    if (!e) break;
    usedCats.add(e.cat);
    list.push(e.id);
  }
  return list;
}

export function openNext(s) {
  while (s.todo.length) {
    const id = s.todo.shift();
    const e = EVENT_BY_ID[id];
    // 排隊期間狀態可能改變（例如分手了），條件不再成立就跳過
    if (!e || (e.when && !e.when(s))) continue;
    s.seen[id] = s.q;
    s.current = { id, title: fill(s, e.title), text: fill(s, e.text), outcome: null };
    s.phase = "event";
    return true;
  }
  s.current = null;
  return false;
}

export const eventPortrait = (event) => event.who && (FRIENDS[event.who] ?? PARTNERS[event.who]);
