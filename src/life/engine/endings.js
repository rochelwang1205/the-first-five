import { ENDINGS } from "../data/endings";
import { CAREERS } from "../data/careers";
import { CITIES, LABOR } from "./params";
import { budgetOf, debtOf, essentials, homeValue, investValue, isMarried, liquid, netWorth, pensionValue } from "./finance";
import { jobTitle } from "./career";
import { clamp, money } from "./util";

const curve = (v, points) => {
  // points：[[x, 分數], ...]，中間線性內插
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    if (v <= x1) return clamp(y0 + ((v - x0) / (x1 - x0)) * (y1 - y0));
  }
  return points.at(-1)[1];
};

/** 五個面向的評分，0–100。金額先換算回 2027 年的幣值。 */
export function axesOf(s) {
  const real = netWorth(s) / s.eco.cpi;
  const months = liquid(s) / Math.max(1, essentials(s));
  const wealth = curve(real, [[-1e6, 0], [0, 22], [1e6, 42], [3e6, 58], [6e6, 72], [1.2e7, 86], [3e7, 100]]) * 0.8 + curve(months, [[0, 0], [3, 50], [6, 75], [12, 100]]) * 0.2;
  const level = s.job ? s.job.level : s.shop ? 3 : Math.max(0, s.maxLevel - 1);
  const work = s.stat.skill * 0.42 + level * 9.5 + (s.job || s.shop ? 14 : 0) + s.stat.network * 0.12;
  const people = [s.partner ? s.partner.bond : 48 + s.stat.mood * 0.12, s.parents.bond, Math.max(s.friends.zhe, s.friends.yun, s.friends.lin)];
  const love = people[0] * 0.42 + people[1] * 0.28 + people[2] * 0.22 + Math.min(8, s.kids.length * 4 + (s.pet ? 3 : 0));
  const body = s.stat.health * 0.66 + (100 - s.stat.stress) * 0.34;
  const deeds = Math.min(26, s.log.filter((l) => l.tone === "good" || l.tone === "love").length * 2.4);
  const self = s.stat.mood * 0.62 + deeds + s.stat.wisdom * 0.14;
  return Object.fromEntries(Object.entries({ wealth, work, love, body, self }).map(([k, v]) => [k, Math.round(clamp(v))]));
}
export const AXES = { wealth: "財務", work: "職涯", love: "關係", body: "健康", self: "自我" };

export function computeEnding(s) {
  const axes = axesOf(s);
  const net = netWorth(s) / s.eco.cpi;
  const b = budgetOf(s);
  const ctx = {
    s, axes, net, f: s.flags,
    invest: investValue(s) / s.eco.cpi,
    passive: (investValue(s) + s.deposit) * 0.04,
    yearSpend: b.outTotal * 12,
    owner: Boolean(s.home.own), wed: isMarried(s), love: s.partner?.bond ?? 0, kids: s.kids.length,
    careers: new Set(s.jobs.map((j) => j.career)).size,
  };
  const main = ENDINGS.find((e) => e.test(ctx));
  const also = ENDINGS.filter((e) => e !== main && !["ordinary", "comfortable"].includes(e.id) && e.test(ctx)).slice(0, 2);
  const total = Math.round(Object.values(axes).reduce((x, y) => x + y, 0) / 5);
  return { id: main.id, also: also.map((e) => e.id), axes, total, net: Math.round(netWorth(s)), chapters: chapters(s), future: future(s), compare: compare(s) };
}

/** 依照這一局發生過的事，寫成四段回顧。 */
function chapters(s) {
  const out = [];
  const first = CAREERS[s.jobs[0].career].name;
  const kinds = [...new Set(s.jobs.map((j) => j.career))].map((k) => CAREERS[k].name);
  const now = s.job ? `現在你是${jobTitle(s)}，月薪 ${money(s.job.salary)}` : s.shop ? `現在你經營自己的${s.shop.name}` : "現在你暫時沒有工作";
  let work = kinds.length > 1 ? `從${first}開始，你前後做過${kinds.length}種工作：${kinds.join("、")}。${now}。` : `你在${first}這條路上走了十八年。${now}。`;
  if (s.flags.laidOff) work += "你被裁員過，那天的天空你還記得。";
  if (s.flags.master) work += "你回學校念了碩士。";
  if (s.flags.declinedPromo) work += "你婉拒過一次升遷，至今覺得那是對的。";
  out.push({ title: "工作", text: work });

  let wallet = `你的淨值是 ${money(netWorth(s))}，其中現金與存款 ${money(liquid(s))}、投資 ${money(investValue(s))}。`;
  if (s.home.own) wallet += `你在${CITIES[s.home.own.city].name}有一間 ${s.home.own.ping} 坪的房子，現在值 ${money(homeValue(s))}。`;
  else wallet += `你在${CITIES[s.home.city].name}${s.home.type === "parents" ? "和家人同住" : "租房子"}。`;
  if (debtOf(s) > 0) wallet += `還有 ${money(debtOf(s))} 的貸款在慢慢還。`;
  else wallet += "你沒有欠任何人錢。";
  if (s.flags.heldCrash) wallet += "股災那年，你什麼都沒賣。";
  if (s.flags.panicSold) wallet += "你也曾經在最低點附近賣光，那一課學費不便宜。";
  if (s.flags.scammed) wallet += "你被騙過一次，之後救了好幾個人。";
  out.push({ title: "錢", text: wallet });

  let love = "";
  if (s.partner) love += { married: `你和${s.partner.name}結婚了。`, engaged: `你和${s.partner.name}訂婚了。`, cohabit: `你和${s.partner.name}住在一起。`, dating: `你和${s.partner.name}正在交往。` }[s.partner.stage] + (s.partner.bond > 75 ? "你們還是會為了小事笑很久。" : s.partner.bond > 45 ? "你們有過低潮，也走了過來。" : "最近，你們說話的時間越來越少。");
  else if (s.exes.length) love += `你愛過${s.exes.map((x) => x.name).join("、")}，現在一個人生活。`;
  else love += "你一直是一個人，也習慣了這樣的節奏。";
  if (s.kids.length) love += `${s.kids.map((k) => `${k.name}（${Math.floor((s.q - k.born) / 4)} 歲）`).join("和")}讓家裡很吵，也很滿。`;
  if (s.pet) love += `${s.pet.name}還是睡在你最好的那件外套上。`;
  love += s.parents.gone ? "爸爸不在了，陽台上的番茄每年都還會長。" : s.parents.bond > 70 ? "你常常回家吃飯，媽媽還是煮太多。" : s.parents.bond > 40 ? "你和爸媽不常見面，但每次電話都比上一次長一點。" : "你和爸媽之間有一些話，還沒有說完。";
  out.push({ title: "人", text: love });

  const h = s.stat;
  let body = h.health > 70 ? "你的身體很好，爬五樓不用休息。" : h.health > 45 ? "身體偶爾抗議，你開始學著聽。" : "身體記得你每一次的熬夜，你們正在談和。";
  body += h.mood > 70 ? "你常常笑，而且多半是真心的。" : h.mood > 45 ? "日子有好有壞，你都過完了。" : "你有一段時間不太快樂了，這件事值得認真對待。";
  if (s.friends.zhe > 60 || s.friends.yun > 60) body += `${[s.friends.zhe > 60 && "阿哲", s.friends.yun > 60 && "小芸"].filter(Boolean).join("和")}還是你最好的朋友。`;
  if (s.flags.teachMoney || s.flags.donor || s.flags.scholarship) body += "你把學會的事和多出來的一點點，分給了後來的人。";
  out.push({ title: "你", text: body });
  return out;
}

/** 照目前的狀態推估到六十五歲，全部換算成 2027 年的購買力，實質年報酬假設 3.5%。 */
function future(s) {
  const years = 25;
  const real = 1.035 ** years;
  const annuity = (real - 1) / 0.035;
  const b = budgetOf(s);
  const save = (Math.max(0, s.budget.invest) * 12) / s.eco.cpi;
  const invest = (investValue(s) / s.eco.cpi) * real + save * annuity;
  const salary = s.job ? s.job.salary : 0;
  const rate = LABOR.pensionRate + s.budget.pension / 100;
  const fund = 1.02 ** years;
  const pension = (pensionValue(s) / s.eco.cpi) * fund + ((Math.min(salary, 150000) * rate * 12) / s.eco.cpi) * ((fund - 1) / 0.02);
  const idle = Math.max(0, liquid(s) - essentials(s) * 6) / s.eco.cpi;
  const monthly = Math.round((invest * 0.04) / 12 + (pension + idle) / 240);
  const spend = Math.round(b.out.filter((x) => !x.key.startsWith("loan") && x.key !== "kids").reduce((t, x) => t + x.value, 0) / s.eco.cpi);
  return { invest: Math.round(invest), pension: Math.round(pension), monthly, spend, save: Math.round(save) };
}

/** 平行世界的比較：同樣的錢如果只放定存，以及付出去的利息、稅和費用。 */
function compare(s) {
  return {
    invest: Math.round(investValue(s)), deposit: Math.round(s.shadow), gain: Math.round(s.total.gain),
    interest: Math.round(s.total.interest), card: Math.round(s.total.cardInterest), tax: Math.round(s.total.tax),
    fees: Math.round(s.total.fees), income: Math.round(s.total.income + s.total.bonus), bonus: Math.round(s.total.bonus),
  };
}
