import {
  ASSETS, BUY_FEE, CITIES, INSURANCE, KID_ALLOWANCE, KID_COST, LABOR, LIVING, MIN_WAGE, NHI, RATES, YOUTH_LOAN,
} from "./params";
import { laborPremium, nhiPremium } from "./tax";
import { clamp, money, payment, sum } from "./util";
import { CAREERS } from "../data/careers";
import { ageAt } from "./time";

export const minWage = (s) => Math.round((MIN_WAGE * s.eco.wage) / 100) * 100;
export const kidAge = (s, kid) => Math.floor((s.q - kid.born) / 4);
export const isMarried = (s) => s.partner?.stage === "married";
export const livesTogether = (s) => ["cohabit", "engaged", "married"].includes(s.partner?.stage);

export function investValue(s) {
  return sum(Object.keys(ASSETS).map((k) => s.inv[k].value));
}
export const debtOf = (s) => s.card + sum(s.loans.map((l) => l.left));
export const homeValue = (s) => (s.home.own ? s.home.own.base * s.eco.house[s.home.own.city] * s.home.own.quality : 0);
export const netWorth = (s) => s.cash + s.deposit + investValue(s) + homeValue(s) - debtOf(s);
export const liquid = (s) => s.cash + s.deposit;
export const pensionValue = (s) => s.pension.employer + s.pension.self;

/** 每月薪資。業務的獎金依績效、人脈和景氣浮動，平均攤到每個月。 */
export function monthlySalary(s) {
  if (!s.job) return 0;
  const c = CAREERS[s.job.career];
  if (!c.variable) return s.job.salary;
  const mood = { boom: 1.35, normal: 1, slow: 0.75, crisis: 0.45, recovery: 0.95 }[s.eco.regime];
  const talent = (s.stat.network * 0.6 + s.stat.skill * 0.5 + s.job.perf * 0.3) / 100;
  return s.job.salary * (1 + talent * 0.75 * mood);
}

export function sideIncome(s) {
  const points = s.time.side;
  if (!points) return 0;
  const rate = (s.job ? CAREERS[s.job.career].side : 1.2) * (2200 + s.stat.skill * 55 + s.stat.network * 25);
  return Math.round(points * rate * s.eco.wage * (1 + s.sideLevel * 0.15));
}

export function payrollOf(s) {
  const salary = monthlySalary(s);
  if (!s.job) return { salary: 0, labor: 0, nhi: 0, pension: 0, net: 0 };
  const base = minWage(s);
  const labor = laborPremium(salary, base);
  const nhi = nhiPremium(salary, base);
  const pension = Math.round(Math.min(salary, LABOR.pensionCap) * (s.budget.pension / 100));
  return { salary, labor, nhi, pension, net: salary - labor - nhi - pension };
}

export function mortgageRate(s, loan) {
  if (!loan.youth) return s.eco.policy + RATES.mortgageSpread;
  const year = Math.floor((s.q - loan.start) / 4);
  return s.eco.policy + RATES.youthSpread - (RATES.youthSubsidy[year] ?? 0);
}
export const loanRate = (s, loan) => (loan.type === "mortgage" ? mortgageRate(s, loan) : loan.rate);

/** 這個月應繳多少。寬限期只繳息，學貸在畢業兩年後才開始。 */
export function loanDue(s, loan) {
  const rate = loanRate(s, loan);
  if (loan.type === "student") {
    if (s.q < loan.start || s.q < (loan.pausedUntil ?? 0)) return 0;
  }
  if (loan.grace > 0) return Math.round((loan.left * rate) / 12);
  return Math.min(Math.round(payment(loan.left, rate, loan.months)), Math.ceil(loan.left * (1 + rate / 12)));
}

export function subsidyOf(s) {
  if (!s.home.subsidy || s.home.own || s.home.type === "parents") return 0;
  return Math.round(CITIES[s.home.city].subsidy * (isMarried(s) || s.kids.length ? 1.3 : 1.2));
}

export function rentOf(s) {
  if (s.home.own || s.home.type === "parents") return 0;
  const market = CITIES[s.home.city].rent[s.home.type] * s.eco.cpi * s.home.deal;
  return Math.round(market / 100) * 100;
}

/** 每月固定收支的完整明細，畫面和結算共用同一份。 */
export function budgetOf(s) {
  const cpi = s.eco.cpi;
  const city = CITIES[s.home.city];
  const local = (v) => Math.round(v * cpi * city.cost);
  const plain = (v) => Math.round(v * cpi);
  const pay = payrollOf(s);
  const together = livesTogether(s);
  const atHome = s.home.type === "parents" && !s.home.own;
  const income = [];
  const add = (list, key, name, value) => value && list.push({ key, name, value });

  add(income, "salary", "薪水（扣除勞健保）", Math.round(pay.net));
  add(income, "side", "副業收入", sideIncome(s));
  add(income, "benefit", "失業給付", s.benefit?.quarters > 0 ? s.benefit.amount : 0);
  add(income, "stipend", "店面盈餘", s.shop ? Math.round(s.shop.profit) : 0);
  const partnerNet = together ? s.partner.income * s.eco.wage * 0.93 : 0;
  add(income, "partner", `${s.partner?.name ?? ""}分擔家用`, Math.round(partnerNet * (isMarried(s) ? 0.55 : 0.35)));
  const allowance = sum(
    [...s.kids].map((kid, i) => (kidAge(s, kid) < 6 ? KID_ALLOWANCE[Math.min(i, 2)] : 0)),
  );
  add(income, "allowance", "育兒津貼", allowance);
  add(income, "subsidy", "租金補貼", subsidyOf(s));

  const out = [];
  const eaters = isMarried(s) ? 1.8 : together ? 1.4 : 1;
  const foodHome = atHome ? 0.6 : 1;
  add(out, "rent", "房租", rentOf(s));
  add(out, "house", "管理費與房屋稅", s.home.own ? local(2200 + s.home.own.ping * 45) : 0);
  add(out, "food", "伙食", local(LIVING.food[s.budget.food].cost * eaters * foodHome));
  add(out, "keep", "貼補家用", atHome && s.job && ageAt(s.q) >= 26 ? plain(ageAt(s.q) >= 30 ? 9000 : 5000) : 0);
  add(out, "base", "水電、網路、日用品", local(LIVING.base * (atHome ? 0.4 : together ? 1.35 : 1)));
  add(out, "transport", "交通", plain(LIVING.transport[s.vehicle].cost));
  add(out, "fun", "娛樂社交", local(LIVING.fun[s.budget.fun].cost * (isMarried(s) ? 1.35 : 1)));
  add(out, "family", "孝親費", plain(LIVING.family[s.budget.family]));
  add(out, "kids", "養育小孩", sum(s.kids.map((kid) => local(KID_COST.find((k) => kidAge(s, kid) < k.until).cost))));
  add(out, "pet", "寵物", s.pet ? plain(LIVING.pet) : 0);
  add(out, "insurance", "保險", sum(Object.keys(INSURANCE).map((k) => (s.insurance[k] ? plain(INSURANCE[k].cost * (1 + Math.max(0, ageAt(s.q) - 30) * 0.04)) : 0))));
  add(out, "care", "長輩照顧", s.care ? plain(s.care.cost) : 0);
  for (const loan of s.loans) add(out, `loan-${loan.id}`, loan.name, loanDue(s, loan));
  add(out, "nhi", "健保費（自行投保）", s.job ? 0 : plain(826));

  const inTotal = sum(income.map((x) => x.value));
  const outTotal = sum(out.map((x) => x.value));
  return { income, out, inTotal, outTotal, left: inTotal - outTotal, payroll: pay };
}

/** 必要支出：緊急預備金用它來估月數。 */
export const essentials = (s) =>
  sum(budgetOf(s).out.filter((x) => !["fun"].includes(x.key)).map((x) => x.value));

export function pay(s, amount) {
  // 先用現金，再解定存，最後才刷卡循環
  s.cash -= amount;
  if (s.cash < 0 && s.deposit > 0) {
    const move = Math.min(s.deposit, -s.cash);
    s.deposit -= move;
    s.cash += move;
  }
  if (s.cash < 0) {
    s.card += -s.cash;
    s.cash = 0;
  }
}
export const earn = (s, amount) => {
  s.cash += amount;
};

export function buyAsset(s, key, amount) {
  const value = Math.min(amount, s.cash);
  if (value <= 0) return 0;
  s.cash -= value;
  s.inv[key].value += value * (1 - BUY_FEE);
  s.inv[key].cost += value;
  s.total.fees += value * BUY_FEE;
  s.total.invested += value;
  s.shadow += value;
  return value;
}

export function sellAsset(s, key, amount) {
  const h = s.inv[key];
  const value = Math.min(amount, h.value);
  if (value <= 0) return 0;
  const part = value / h.value;
  const fee = value * ASSETS[key].sellFee;
  s.total.realized += value - fee - h.cost * part;
  h.cost *= 1 - part;
  h.value = part > 0.999 ? 0 : h.value - value;
  if (h.value === 0) h.cost = 0;
  s.cash += value - fee;
  s.total.fees += fee;
  s.shadow = Math.max(0, s.shadow - value);
  return value - fee;
}

/** 先付卡債，再付其他利率最高的貸款。 */
export function repay(s, id, amount) {
  const value = Math.min(amount, s.cash);
  if (value <= 0) return 0;
  if (id === "card") {
    const v = Math.min(value, s.card);
    s.card -= v;
    s.cash -= v;
    return v;
  }
  const loan = s.loans.find((l) => l.id === id);
  if (!loan) return 0;
  const v = Math.min(value, loan.left);
  loan.left -= v;
  s.cash -= v;
  if (loan.left < 1) s.loans = s.loans.filter((l) => l !== loan);
  return v;
}

export function addLoan(s, { type, name, amount, rate, months, grace = 0, youth = false, start = s.q }) {
  s.loanId = (s.loanId ?? 0) + 1;
  const loan = { id: s.loanId, type, name, principal: amount, left: amount, rate, months, grace, youth, start };
  s.loans.push(loan);
  return loan;
}

/** 銀行願意借的信貸額度：無擔保負債總額不超過月薪 22 倍。 */
export function creditRoom(s) {
  const income = monthlySalary(s);
  const unsecured = s.card + sum(s.loans.filter((l) => l.type === "personal").map((l) => l.left));
  return Math.max(0, Math.round((income * 22 - unsecured) / 10000) * 10000);
}

export function youthLoanCap(s) {
  if (s.kids.length) return YOUTH_LOAN.cap.kids;
  if (isMarried(s) && s.q - s.partner.marriedAt <= 8) return YOUTH_LOAN.cap.newlywed;
  return YOUTH_LOAN.cap.single;
}

/** 銀行給的額度有上限。超過的部分由家人墊付，代價是關係和心情。 */
export const cardLimit = (s) => Math.max(200000 * s.eco.cpi, budgetOf(s).inTotal * 5);

/** 跑完三個月的現金流，回傳這一季的彙總。 */
export function runMonths(s) {
  const sumUp = { income: 0, spend: 0, invested: 0, interest: 0, cardInterest: 0, principal: 0 };
  const alloc = Object.entries(s.budget.alloc).filter(([, w]) => w > 0);
  const allocTotal = sum(alloc.map(([, w]) => w));

  for (let m = 0; m < 3; m++) {
    const b = budgetOf(s);
    earn(s, b.inTotal);
    sumUp.income += b.inTotal;
    s.year.salary += b.payroll.salary;
    s.year.pension += b.payroll.pension;
    s.year.side += b.income.find((x) => x.key === "side")?.value ?? 0;
    s.year.side += Math.max(0, b.income.find((x) => x.key === "stipend")?.value ?? 0);
    s.year.rent += b.out.find((x) => x.key === "rent")?.value ?? 0;
    if (s.job) {
      s.pension.employer += Math.min(b.payroll.salary, LABOR.pensionCap) * LABOR.pensionRate;
      s.pension.self += b.payroll.pension;
    }

    for (const loan of [...s.loans]) {
      const due = loanDue(s, loan);
      if (!due) continue;
      const interest = (loan.left * loanRate(s, loan)) / 12;
      loan.left = Math.max(0, loan.left - (due - interest));
      if (loan.grace > 0) loan.grace--;
      loan.months = Math.max(1, loan.months - 1);
      sumUp.interest += interest;
      sumUp.principal += due - interest;
      if (loan.left < 1) {
        s.loans = s.loans.filter((l) => l !== loan);
        s.notes.push({ tone: "good", text: `「${loan.name}」還清了！` });
        s.flags[`paid_${loan.type}`] = s.q;
      }
    }

    pay(s, b.outTotal);
    sumUp.spend += b.outTotal;

    if (s.card > 0) {
      const interest = (s.card * RATES.card) / 12;
      s.card += interest;
      sumUp.cardInterest += interest;
      // 有餘錢時自動多還一點，但保留一個月生活費
      const spare = Math.max(0, s.cash - b.outTotal);
      const back = Math.min(spare, s.card);
      s.card -= back;
      s.cash -= back;
    }

    const limit = s.card > 150000 ? cardLimit(s) : Infinity;
    if (s.card > limit) {
      sumUp.bailout = (sumUp.bailout ?? 0) + s.card - limit;
      s.card = limit;
    }

    const plan = Math.min(s.budget.invest, Math.max(0, s.cash - b.outTotal * 0.5));
    if (plan >= 1000 && s.card < 1 && allocTotal > 0) {
      for (const [key, w] of alloc) sumUp.invested += buyAsset(s, key, (plan * w) / allocTotal);
    }
  }
  if (sumUp.bailout) {
    s.parents.bond = clamp(s.parents.bond - 3);
    s.stat.mood = clamp(s.stat.mood - 3);
    s.budget.fun = 0;
    s.budget.invest = 0;
    s.notes.push({ tone: "bad", text: `信用卡刷到上限，家人先墊了 ${money(sumUp.bailout)} 的生活費` });
  }
  s.total.interest += sumUp.interest + sumUp.cardInterest;
  s.total.cardInterest += sumUp.cardInterest;
  s.total.income += sumUp.income;
  return sumUp;
}

/** 一季的投資損益、存款利息與勞退收益。 */
export function runMarkets(s) {
  let gain = 0;
  for (const key of Object.keys(ASSETS)) {
    const h = s.inv[key];
    if (h.value <= 0) continue;
    const delta = h.value * s.eco.ret[key];
    s.year.dividend += (h.value * ASSETS[key].dividend) / 4;
    h.value += delta;
    gain += delta;
  }
  const depositRate = s.eco.policy + RATES.depositSpread;
  const interest = (s.deposit * depositRate + s.cash * RATES.demand) / 4;
  s.deposit += (s.deposit * depositRate) / 4;
  s.cash += (s.cash * RATES.demand) / 4;
  s.year.interest += interest;
  s.shadow *= 1 + depositRate / 4;
  // 勞退基金：混合股債，波動較小
  const fund = s.eco.ret.global * 0.45 + s.eco.ret.bond * 0.45 + 0.001;
  s.pension.employer *= 1 + fund;
  s.pension.self *= 1 + fund;
  s.total.gain += gain;
  return { gain, interest };
}

export const nhiSupplement = (bonus, salary) => Math.max(0, bonus - salary * 4) * NHI.supplementary;
