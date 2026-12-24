import { ACHIEVEMENTS } from "../data/achievements";
import { NEWS } from "../data/news";
import { CAREERS } from "../data/careers";
import { KID_COST, LIVING } from "./params";
import { stepEconomy, REGIMES } from "./economy";
import {
  budgetOf, debtOf, essentials, homeValue, investValue, kidAge, liquid, livesTogether, monthlySalary, netWorth, nhiSupplement, pay, runMarkets, runMonths,
} from "./finance";
import { homeMood } from "./housing";
import { stepCareer, yearEndBonus, yearlyRaise } from "./career";
import { incomeTax } from "./tax";
import { emptyYear, timeCap, trimTime } from "./state";
import { openNext, pickEvents } from "./story";
import { launchAction } from "./actions";
import { computeEnding } from "./endings";
import { QUARTERS } from "./params";
import { ageAt, calendarQuarter, yearAt } from "./time";
import { between, pick } from "./rng";
import { clamp, money, sum } from "./util";

export const kidTime = (s) => sum(s.kids.map((k) => KID_COST.find((x) => kidAge(s, k) < x.until).time));
export const capOf = (s) => timeCap(s, Math.min(3, kidTime(s)));

function stepBody(s) {
  const t = s.time;
  const st = s.stat;
  const food = LIVING.food[s.budget.food];
  const fun = LIVING.fun[s.budget.fun];
  const b = budgetOf(s);
  const months = liquid(s) / Math.max(1, essentials(s));
  const debtStress = s.card > 0 ? Math.min(8, 2 + (s.card / Math.max(20000, b.inTotal)) * 1.6) : 0;
  const career = s.job ? CAREERS[s.job.career].stress : s.shop ? 7 : 4;
  const brave = s.trait === "brave" ? 1 : 0;
  const young = s.kids.filter((k) => kidAge(s, k) < 3).length;

  const load = (career - 4) * 1.5 + t.work * 4 + t.side * 3 + t.learn * 0.8 + young * 3 + (s.care ? 3 : 0) + debtStress + brave - t.rest * 3.4 - t.move * 2.2 - t.social * 0.6 + fun.stress - (s.trait === "tough" ? 1.5 : 0);
  st.stress = clamp(st.stress + load + (34 - st.stress) * 0.16);

  const age = ageAt(s.q);
  st.health = clamp(st.health + t.move * 1.9 + t.rest * 0.5 + food.health + (s.trait === "tough" ? 0.3 : 0) - 1.55 - (age - 22) * 0.055 - Math.max(0, st.stress - 50) * 0.075 - (st.health > 85 ? 0.8 : 0));

  const love = s.partner ? (s.partner.bond - 50) * 0.14 : -1.5;
  const security = months >= 6 ? 4 : months < 1 ? -5 : 0;
  const goal = 49 + food.mood + fun.mood + homeMood(s) + LIVING.transport[s.vehicle].mood + love + security + t.social * 1.6 + t.love * 1.2 + t.rest * 0.8 + (s.pet ? 4 : 0) + s.kids.length * 2 - (st.stress - 38) * 0.42 - Math.max(0, 50 - st.health) * 0.3 - (s.job || s.shop || s.flags.studying ? 0 : 6) + (s.trait === "warm" ? 2 : 0);
  st.mood = clamp(st.mood + (goal - st.mood) * 0.32);
  st.network = clamp(st.network + (t.social * 1.1 + (s.job ? 0.35 : 0) - 0.7) * Math.max(0, 1 - st.network / 108));

  if (st.health < 22 && canRepeat(s, "sys_hospital", 6)) s.forced.push("sys_hospital");
  else if (st.stress > 84 && canRepeat(s, "sys_burnout", 7)) s.forced.push("sys_burnout");
  else if (st.mood < 20 && canRepeat(s, "sys_low", 7)) s.forced.push("sys_low");
}
const canRepeat = (s, id, gap) => s.seen[id] === undefined || s.q - s.seen[id] >= gap;

function stepPeople(s) {
  const warm = s.trait === "warm" ? 0.6 : 1;
  const t = s.time;
  if (s.partner) {
    const strain = s.kids.some((k) => kidAge(s, k) < 4) ? 1.5 : 0;
    s.partner.bond = clamp(s.partner.bond - (3.6 + strain + (s.stat.stress > 70 ? 1.5 : 0)) * warm + t.love * 3.6 + (livesTogether(s) ? 0.6 : 0));
    if (s.partner.bond < 14 && canRepeat(s, "sys_breakup", 3)) s.forced.push("sys_breakup");
  }
  const p = s.parents;
  p.bond = clamp(p.bond - 1.4 * warm + t.love * (s.partner ? 0.7 : 1.5) + s.budget.family * 0.55 + (s.home.type === "parents" ? 0.3 : 0));
  p.health = clamp(p.health - 0.42 - Math.max(0, s.q - 28) * 0.006 + between(s, -0.7, 0.7) + (t.love > 1 ? 0.15 : 0));
  if (p.health < 38 && !s.care && s.seen.parent_stroke === undefined && !p.gone) s.forced.push("parent_stroke");
  for (const k of ["zhe", "yun", "lin"]) {
    if (s.friends[k] > 0) s.friends[k] = clamp(s.friends[k] - 0.9 * warm + t.social * 0.95, 1);
  }
}

function yearly(s, report) {
  const cq = calendarQuarter(s.q);
  if (cq === 1) {
    const bonus = yearEndBonus(s);
    if (bonus > 0) {
      const fee = nhiSupplement(bonus, monthlySalary(s));
      s.cash += bonus - fee;
      s.year.salary += bonus;
      s.total.bonus += bonus;
      report.bonus = bonus;
      s.flags.lastBonus = bonus;
      s.notes.push({ tone: "good", text: `年終與獎金入帳 ${money(bonus)}` });
    }
    const raise = yearlyRaise(s);
    if (raise > 0) s.notes.push({ tone: "good", text: `年度調薪，月薪多了 ${money(raise)}` });
    else if (s.job) s.notes.push({ tone: "plain", text: "今年沒有調薪" });
  }
  if (cq === 2 && s.lastYear) {
    const r = incomeTax(s.lastYear, { cpi: s.eco.cpi, kids: s.kids.map((k) => kidAge(s, k)), owns: Boolean(s.home.own) });
    report.tax = r.tax;
    report.marginal = r.marginal;
    if (r.tax > 0) {
      pay(s, r.tax);
      s.total.tax += r.tax;
      s.notes.push({ tone: "bad", text: `五月報稅，繳了 ${money(r.tax)}（適用稅率 ${Math.round(r.marginal * 100)}%）` });
    } else if (r.tax < 0) {
      s.cash -= r.tax;
      s.notes.push({ tone: "good", text: `五月報稅，股利抵減退回 ${money(-r.tax)}` });
    } else s.notes.push({ tone: "plain", text: "五月報稅，今年不用繳所得稅" });
    if (!s.terms.includes("tax")) s.terms.push("tax");
  }
  if (cq === 4) {
    s.lastYear = s.year;
    s.year = emptyYear();
  }
}

const KEYS = ["health", "mood", "stress", "skill", "network", "wisdom"];

/** 結算一季：景氣、現金流、投資、職涯、身心、關係，最後往前走一季。 */
export function settle(s) {
  s.notes = s.flags.layoffNote ? [{ tone: "plain", text: s.flags.layoffNote }] : [];
  delete s.flags.layoffNote;
  const before = { net: netWorth(s), stat: { ...s.stat } };
  stepEconomy(s);
  if (s.eco.regime !== s.eco.lastRegime) s.notes.push({ tone: s.eco.regime === "crisis" ? "bad" : "plain", text: `景氣轉為「${REGIMES[s.eco.regime].name}」` });

  const report = { q: s.q, budget: budgetOf(s), bonus: 0, tax: 0 };
  Object.assign(report, runMonths(s), runMarkets(s));
  yearly(s, report);
  if (s.benefit && --s.benefit.quarters <= 0) s.benefit = null;
  if (s.shop) stepShop(s);
  stepCareer(s);
  stepBody(s);
  stepPeople(s);

  s.q++;
  s.action = null;
  trimTime(s, capOf(s));
  for (const kid of s.kids) {
    const age = kidAge(s, kid);
    if ((s.q - kid.born) % 4 === 0 && [3, 6, 12].includes(age)) s.notes.push({ tone: "good", text: `${kid.name} 滿 ${age} 歲了` });
  }

  report.net = netWorth(s);
  report.netBefore = before.net;
  report.changes = KEYS.map((k) => ({ key: k, value: Math.round(s.stat[k]) - Math.round(before.stat[k]) }));
  report.news = pick(s, NEWS[s.eco.regime]);
  report.regime = s.eco.regime;
  report.notes = s.notes;
  s.news = report.news;
  s.report = report;
  s.hist.push({
    q: s.q, net: Math.round(report.net), liquid: Math.round(liquid(s)), invest: Math.round(investValue(s)), home: Math.round(homeValue(s)), debt: Math.round(debtOf(s)),
    income: Math.round(report.income), spend: Math.round(report.spend), mood: Math.round(s.stat.mood), health: Math.round(s.stat.health), stress: Math.round(s.stat.stress), regime: s.eco.regime,
  });
  report.newAch = checkAchievements(s);

  if (s.job || s.shop || s.flags.studying || s.flags.whv || s.flags.examPrep) s.idle = 0;
  else if (++s.idle >= 2 && canRepeat(s, "q_jobless", 2)) s.forced.push("q_jobless");

  // 卡債失控時強制進入協商，遊戲不會直接結束
  const income = Math.max(25000, budgetOf(s).inTotal);
  if (s.card > income * 8 && canRepeat(s, "sys_debt", 12)) s.forced.push("sys_debt");
  else if (s.card > income * 1.5 && canRepeat(s, "sys_cardwarn", 16)) s.forced.push("sys_cardwarn");
}

function stepShop(s) {
  const mood = { boom: 1.25, normal: 1, slow: 0.7, crisis: 0.2, recovery: 0.95 }[s.eco.regime];
  const base = (s.shop.quality * 900 + s.stat.network * 260 + s.stat.skill * 220 - 34000) * s.eco.wage;
  s.shop.profit = Math.round(base * mood * between(s, 0.8, 1.2) - (mood < 0.5 ? 22000 : 0));
  s.shop.quality = clamp(s.shop.quality + s.time.work * 1.4 - 0.8);
  s.shop.earned += s.shop.profit * 3;
  s.shop.lossRun = s.shop.profit < 0 ? s.shop.lossRun + 1 : 0;
  if (s.shop.lossRun >= 3 && canRepeat(s, "shop_crisis", 6)) s.forced.push("shop_crisis");
}

export function checkAchievements(s) {
  const fresh = ACHIEVEMENTS.filter((a) => !s.ach.includes(a.id) && a.test(s));
  s.ach.push(...fresh.map((a) => a.id));
  return fresh.map((a) => a.id);
}

/** 按下「過這一季」：先演這一季的事件，全部演完再結算。 */
export function beginQuarter(s) {
  launchAction(s);
  s.todo = pickEvents(s);
  if (!openNext(s)) finishQuarter(s);
}
export function finishQuarter(s) {
  settle(s);
  s.phase = "report";
}
export function continueStory(s) {
  if (!openNext(s)) finishQuarter(s);
}
export function closeReport(s) {
  if (s.q >= QUARTERS) {
    s.ending = computeEnding(s);
    checkAchievements(s);
    s.log.push({ q: s.q, text: "四十歲生日。", tone: "life" });
    s.phase = "end";
  } else s.phase = "plan";
}
export const yearLabel = (s) => yearAt(s.q);
