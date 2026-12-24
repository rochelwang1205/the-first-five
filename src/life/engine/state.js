import { BACKGROUNDS, TRAITS } from "../data/backgrounds";
import { MAJORS } from "../data/careers";
import { ASSETS, STUDENT_LOAN, TIME, TIME_POINTS } from "./params";
import { hire, startingCareer } from "./career";
import { addLoan } from "./finance";
import { newEconomy } from "./economy";
import { clamp, sum } from "./util";

export const SAVE_VERSION = 1;
export const emptyYear = () => ({ salary: 0, side: 0, interest: 0, dividend: 0, rent: 0, pension: 0 });

export function createLife({ name = "小五", bg = "loan", major = "business", trait = "careful", city = "taichung", hometown = city, look = 0, seed = Date.now() } = {}) {
  const b = BACKGROUNDS[bg];
  const s = {
    v: SAVE_VERSION, seed: seed | 0, rng: seed | 0, q: 0, phase: "plan",
    name, bg, major, trait, hometown, look,
    cash: b.cash, deposit: 0, card: 0, loans: [],
    inv: Object.fromEntries(Object.keys(ASSETS).map((k) => [k, { value: 0, cost: 0 }])),
    pension: { employer: 0, self: 0 },
    budget: { food: 1, fun: 1, family: b.family, invest: 0, pension: 0, alloc: { tw: 0, global: 100, div: 0, bond: 0, stock: 0, crypto: 0 } },
    insurance: { med: false, acc: false, life: false },
    home: { type: city === hometown ? "parents" : "share", city, deal: 1, since: 0, subsidy: false, own: null },
    vehicle: "transit",
    job: null, jobs: [], past: [], maxLevel: 0, benefit: null, shop: null, sideLevel: 0,
    time: { work: 1, learn: 1, move: 1, social: 1, love: 1, side: 0, rest: 2 },
    stat: { health: 78, mood: 64, stress: 32, skill: MAJORS[major].skill, network: 14, wisdom: 12 },
    parents: { ...b.parents }, care: null,
    partner: null, exes: [], kids: [], pet: null,
    friends: { zhe: 58, yun: 55, lin: 0 },
    eco: newEconomy(), news: null,
    flags: {}, queue: [], forced: [], todo: [], current: null, seen: {}, action: null,
    year: emptyYear(), lastYear: null,
    total: { income: 0, tax: 0, interest: 0, cardInterest: 0, fees: 0, gain: 0, realized: 0, invested: 0, bonus: 0 },
    shadow: 0, idle: 0,
    hist: [], log: [], notes: [], report: null, terms: [], ach: [], ending: null,
  };
  for (const [k, v] of Object.entries(TRAITS[trait].stat)) s.stat[k] = clamp(s.stat[k] + v);
  hire(s, startingCareer(major), 0);
  if (b.loan) {
    addLoan(s, { type: "student", name: "就學貸款", amount: STUDENT_LOAN.principal, rate: STUDENT_LOAN.rate, months: STUDENT_LOAN.months, start: STUDENT_LOAN.graceQuarters });
  }
  s.log.push({ q: 0, text: "大學畢業，找到第一份工作。", tone: "life" });
  return s;
}

export function timeCap(s, kidTime) {
  return Math.max(2, TIME_POINTS - kidTime - (s.care ? s.care.time : 0) - (s.flags.studying ? 2 : 0) - (s.shop ? 2 : 0));
}
export const timeUsed = (s) => sum(Object.values(s.time));

/** 可用時間變少時，依序從比較能放下的事情刪減。 */
export function trimTime(s, cap) {
  for (const k of ["side", "learn", "work", "social", "rest", "move", "love"]) {
    while (timeUsed(s) > cap && s.time[k] > 0) s.time[k]--;
  }
}
export const TIME_KEYS = Object.keys(TIME);
