import { CITIES, HOMES, UNITS, YOUTH_LOAN } from "./params";
import { addLoan, budgetOf, homeValue, isMarried, livesTogether, mortgageRate, liquid, pay, youthLoanCap } from "./finance";
import { payment, round, scaled } from "./util";

export const housePrice = (s, city, unit) => {
  const u = UNITS[unit];
  return round(CITIES[city].ping * u.ping * u.premium * s.eco.house[city], 100000);
};

/** 某間房子的貸款試算：青安和一般房貸都算出來，並檢查銀行會不會核貸。 */
export function mortgageOffer(s, city, unit, kind) {
  const price = housePrice(s, city, unit);
  const youth = kind === "youth";
  const income = budgetOf(s);
  const household = income.inTotal;
  const annual = (income.payroll.salary ?? 0) * 13.5;
  const months = youth ? YOUTH_LOAN.months : 360;
  const grace = youth ? YOUTH_LOAN.graceMonths : 24;
  let amount = price * YOUTH_LOAN.ltv;
  if (youth) amount = Math.min(amount, youthLoanCap(s));
  amount = round(amount, 10000);
  const rate = mortgageRate(s, { youth, start: s.q });
  const monthly = payment(amount, rate, months - grace);
  const interestOnly = (amount * rate) / 12;
  const down = price - amount;
  const closing = round(price * 0.035, 10000); // 代書、契稅、仲介與簡單整理
  const reasons = [];
  if (youth && s.flags.usedYouthLoan) reasons.push("青安貸款一生限用一次");
  if (youth && annual > YOUTH_LOAN.incomeCap * s.eco.cpi) reasons.push("個人年所得超過青安上限");
  if (youth && price > CITIES[city].priceCap) reasons.push("總價超過青安上限");
  if (!s.job && !s.shop) reasons.push("沒有固定收入，銀行不核貸");
  if (monthly > household * 0.6) reasons.push("寬限期後的月付超過家庭收入六成");
  if (s.card > 20000) reasons.push("信用卡循環未還清，影響信用");
  if (s.flags.badCredit && s.q - s.flags.badCredit < 20) reasons.push("信用紀錄還沒恢復");
  if (liquid(s) < down + closing) reasons.push("頭期款與交易成本不足");
  return { price, amount, rate, months, grace, monthly, interestOnly, down, closing, reasons, youth, ok: reasons.length === 0 };
}

export function buyHome(s, city, unit, kind, { help = 0 } = {}) {
  const offer = mortgageOffer(s, city, unit, kind);
  if (!offer.ok) return null;
  pay(s, offer.down + offer.closing - help);
  addLoan(s, {
    type: "mortgage", name: offer.youth ? "青安房貸" : "房貸", amount: offer.amount, rate: offer.rate,
    months: offer.months, grace: offer.grace, youth: offer.youth,
  });
  if (offer.youth) s.flags.usedYouthLoan = true;
  s.home = {
    ...s.home, type: "own", city, subsidy: false,
    own: { city, unit, ping: UNITS[unit].ping, base: offer.price / s.eco.house[city], paid: offer.price, bought: s.q, quality: 1 },
  };
  s.flags.everOwned = true;
  return offer;
}

/** 賣房的淨所得：仲介費、房地合一稅、還清房貸。 */
export function saleQuote(s) {
  const own = s.home.own;
  if (!own) return null;
  const price = round(homeValue(s), 10000);
  const years = (s.q - own.bought) / 4;
  const agent = price * 0.04;
  const gain = Math.max(0, price - own.paid - agent);
  let tax;
  if (years >= 6) tax = Math.max(0, gain - 4000000) * 0.1; // 自住滿六年，400 萬以內免稅
  else tax = gain * (years < 2 ? 0.45 : years < 5 ? 0.35 : 0.2);
  const loan = s.loans.find((l) => l.type === "mortgage")?.left ?? 0;
  return { price, agent, tax, loan, net: price - agent - tax - loan, years };
}

export function sellHome(s, next = "studio") {
  const q = saleQuote(s);
  s.loans = s.loans.filter((l) => l.type !== "mortgage");
  if (q.net >= 0) s.cash += q.net;
  else pay(s, -q.net);
  s.total.tax += q.tax;
  s.home = { ...s.home, type: next, own: null, deal: 1, since: s.q };
  return q;
}

export const movingCost = (s, type) => (type === "parents" ? scaled(s, 3000) : scaled(s, 6000) + round(CITIES[s.home.city].rent[type] * s.eco.cpi * 2, 100));

export function canLiveIn(s, type) {
  if (type === "parents") {
    if (s.home.city !== s.hometown) return "爸媽家在別的城市";
    if (livesTogether(s)) return "你們兩個人需要自己的空間";
    if (s.flags.leftHome) return "已經說好要自立了";
  }
  if (type === "share" && (livesTogether(s) || s.kids.length)) return "雅房住不下一家人";
  if (type === "studio" && s.kids.length) return "帶小孩住套房太擠了";
  return null;
}

/** 回傳這次搬家的花費；押金視為搬家成本的一部分。 */
export function moveTo(s, type, city = s.home.city) {
  const from = s.home.city;
  s.home = { ...s.home, city, type, own: null, deal: 1, since: s.q };
  const cost = movingCost(s, type);
  pay(s, cost);
  s.flags.moves = (s.flags.moves ?? 0) + 1;
  if (city !== from && s.job && s.job.career !== "civil") s.job.salary = round((s.job.salary * CITIES[city].pay) / CITIES[from].pay, 100);
  return cost;
}

export const homeMood = (s) => {
  const crowd = (livesTogether(s) && ["share", "studio"].includes(s.home.type) ? -3 : 0) + (s.kids.length && s.home.own?.unit === "studio" ? -4 : 0);
  return HOMES[s.home.own ? "own" : s.home.type].mood + crowd + (isMarried(s) && s.home.own ? 1 : 0);
};
