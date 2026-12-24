import { CAREERS, MAJORS } from "../data/careers";
import { CITIES } from "./params";
import { REGIMES } from "./economy";
import { minWage, monthlySalary } from "./finance";
import { between, chance } from "./rng";
import { clamp, round } from "./util";

export const jobTitle = (s) => (s.shop && !s.job ? `${s.shop.name}老闆` : s.job ? CAREERS[s.job.career].levels[s.job.level].title : s.flags.studying ? "研究生" : "待業中");

export const payAt = (s, career, level) => {
  const factor = career === "civil" ? 1 : CITIES[s.home.city].pay;
  return Math.max(minWage(s), round(CAREERS[career].levels[level].pay * s.eco.wage * factor, 100));
};

export function hire(s, career, level, salary = payAt(s, career, level)) {
  s.job = { career, level, salary: Math.max(minWage(s), round(salary, 100)), since: s.q, levelSince: s.q, perf: 50 };
  s.benefit = null;
  s.jobs.push({ career, level, from: s.q });
  s.maxLevel = Math.max(s.maxLevel, level);
}

export function quitJob(s) {
  if (s.job) s.jobs.at(-1).to = s.q;
  s.job = null;
}

/** 非自願離職：資遣費每年半個月、最多六個月，失業給付為投保薪資六成。 */
export function layOff(s) {
  const years = (s.q - s.job.since) / 4;
  const severance = round(s.job.salary * Math.min(6, years * 0.5), 100);
  const amount = round(Math.min(s.job.salary, 45800) * (0.6 + Math.min(2, s.kids.length) * 0.1), 10);
  quitJob(s);
  s.cash += severance;
  s.benefit = { amount, quarters: 2 };
  s.flags.laidOff = (s.flags.laidOff ?? 0) + 1;
  return { severance, amount };
}

/** 這個人去應徵某個職業，最高能談到第幾級。 */
export function entryLevel(s, career) {
  const c = CAREERS[career];
  const related = s.job?.career === career || s.past.includes(career);
  if (!related) return s.stat.skill > 62 && c.majors.includes(s.major) ? 1 : 0;
  let level = 0;
  c.levels.forEach((l, i) => {
    if (s.stat.skill >= l.skill) level = i;
  });
  return Math.min(level, Math.max(s.maxLevel, 1));
}

export function canApply(s, career) {
  const c = CAREERS[career];
  if (career === "civil" && !s.flags.passedExam) return "要先通過國家考試";
  if (career === "nurse" && s.major !== "nursing") return "需要護理師執照";
  if (!c.majors.includes(s.major) && !s.past.includes(career) && !s.flags[`trained_${career}`] && career !== "civil") {
    return s.stat.skill >= 45 ? null : "非本科，專業能力要 45 以上";
  }
  return null;
}

export function applyOdds(s, career) {
  const same = s.job?.career === career;
  const outsider = !same && !CAREERS[career].majors.includes(s.major) ? 0.12 : 0;
  const base = 0.3 - outsider + s.stat.skill * 0.004 + s.stat.network * 0.0035 + (same ? 0.1 : 0) + (s.trait === "brave" ? 0.08 : 0) + (s.job ? 0 : 0.12);
  return clamp(base * REGIMES[s.eco.regime].hire, 0.08, 0.9);
}

export function searchResult(s, career) {
  if (!chance(s, applyOdds(s, career))) return null;
  const level = entryLevel(s, career);
  const market = payAt(s, career, level);
  const same = s.job?.career === career;
  const now = same ? s.job.salary : 0;
  const lift = between(s, 1.04, 1.16) + s.stat.network * 0.0006;
  return { career, level: same ? Math.max(level, s.job.level) : level, salary: round(Math.max(market * between(s, 0.95, 1.08), now, Math.min(now * lift, market * 1.3)), 100) };
}

export function stepCareer(s) {
  const gainSkill = (s.trait === "curious" ? 1.15 : 1) * Math.max(0, 1 - s.stat.skill / 112);
  s.stat.skill = clamp(s.stat.skill + (s.time.learn * 0.95 + (s.job || s.shop ? 0.55 : 0.1) + s.time.work * 0.25) * gainSkill);
  if (!s.job) return;
  const c = CAREERS[s.job.career];
  const tired = Math.max(0, s.stat.stress - 65) * 0.12 + Math.max(0, 40 - s.stat.health) * 0.12;
  const target = 44 + s.time.work * 13 + (s.stat.skill - c.levels[s.job.level].skill) * 0.35 - tired * 2;
  s.job.perf = clamp(s.job.perf + (target - s.job.perf) * 0.35);

  const next = c.levels[s.job.level + 1];
  if (next && s.stat.skill >= next.skill && s.q - s.job.levelSince >= next.quarters && s.job.perf >= 52) {
    if (chance(s, 0.16 + (s.job.perf - 50) * 0.008 + s.stat.network * 0.0015)) s.forced.push("sys_promo");
  }
  const risk = c.layoff * 0.75 * REGIMES[s.eco.regime].layoff * clamp(1.5 - s.job.perf / 90, 0.45, 1.5);
  if (s.q - s.job.since > 2 && chance(s, risk)) s.forced.push("sys_layoff");
}

/** 每年第一季調薪，跟著市場與考績走。 */
export function yearlyRaise(s) {
  if (!s.job) return 0;
  const before = s.job.salary;
  const c = CAREERS[s.job.career];
  const merit = s.job.career === "civil" ? 0.017 : clamp((s.job.perf - 45) * 0.0007, -0.005, 0.03);
  const growth = s.job.career === "civil" ? 0.014 : REGIMES[s.eco.regime].wage * 1.4;
  const ceiling = payAt(s, s.job.career, s.job.level) * (s.job.level === c.levels.length - 1 ? 1.7 : 1.38);
  s.job.salary = Math.max(minWage(s), round(Math.max(before, Math.min(before * (1 + merit + growth), ceiling)), 100));
  return s.job.salary - before;
}

export function yearEndBonus(s) {
  if (!s.job) return 0;
  const c = CAREERS[s.job.career];
  const worked = Math.min(1, (s.q - s.job.since + 1) / 4);
  const market = { boom: 1.35, normal: 1, slow: 0.75, crisis: 0.35, recovery: 0.8 }[s.eco.regime];
  const months = c.bonus * (s.job.career === "civil" ? 1 : market * clamp(s.job.perf / 58, 0.5, 1.4));
  return round(monthlySalary(s) * months * worked, 100);
}

export const startingCareer = (major) => MAJORS[major].start;
