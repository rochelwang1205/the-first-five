import { CAREERS } from "../data/careers";
import { BUY_FEE, CITIES } from "./params";
import { canApply, searchResult } from "./career";
import { capOf } from "./turn";
import { timeUsed, trimTime } from "./state";
import { ageAt } from "./time";
import { EVENT_BY_ID } from "../data/events";

/** 每一季可以主動做一件大事。check 回傳不能做的原因，可以做時回傳 null。 */
export const ACTIONS = {
  search: { name: "投履歷", check: (s, career) => (s.offer ? "手上已經有一份錄取通知" : s.flags.studying === "full" ? "還在念書" : s.flags.whv ? "人在國外" : s.shop ? "先決定店要怎麼辦" : canApply(s, career)) },
  exam: { name: "準備國家考試", event: "q_exam_start", check: (s) => (s.flags.passedExam ? "已經考上了" : s.flags.examPrep ? "正在準備中" : busy(s) ?? (ageAt(s.q) > 37 ? "你決定把時間留給別的事" : null)) },
  master: { name: "念碩士", event: "q_master_start", check: (s) => (s.flags.master ? "已經有碩士學位" : s.stat.skill < 30 ? "專業能力要 30 以上" : s.q > 60 ? "剩下的時間不夠念完" : busy(s)) },
  train: { name: "職業訓練班", event: "q_train", check: (s) => busy(s) },
  shop: { name: "自己創業", event: "q_shop_start", check: (s) => (s.shop ? "已經有一間店了" : ageAt(s.q) < 24 ? "先累積一點經驗，24 歲以後再說" : busy(s)) },
  whv: { name: "打工度假", event: "q_whv_start", check: (s) => (s.flags.whvDone ? "已經去過了" : ageAt(s.q) > 30 ? "多數國家只收 30 歲以下" : s.kids.length ? "孩子還小" : s.home.own ? "房貸還在，走不開" : busy(s)) },
  quit: { name: "辭職", event: "q_quit", check: (s) => (s.job ? null : "目前沒有工作") },
  date: { name: "聊聊同居", event: "l_cohabit", check: (s) => viaEvent(s, "l_cohabit", "再多相處一陣子（至少一年，感情 48 以上）") },
  propose: { name: "求婚", event: "l_propose", check: (s) => viaEvent(s, "l_propose", "同居、交往滿兩年、感情 55 以上才開口") },
  child: { name: "談談小孩", event: "l_kid_talk", check: (s) => viaEvent(s, "l_kid_talk", s.flags.expecting ? "已經在期待中了" : "結婚後，感情 42 以上再談") },
};
const busy = (s) => (s.flags.studying ? "還在念書" : s.flags.whv ? "人在國外" : s.flags.examPrep ? "正在準備國考" : null);
const viaEvent = (s, id, reason) => {
  const e = EVENT_BY_ID[id];
  const recent = s.seen[id] !== undefined && s.q - s.seen[id] < 4;
  if (recent) return "剛談過，過一陣子再說";
  return e.when(s) ? null : reason;
};

export function planAction(s, type, arg) {
  if (s.action?.type === type && s.action.arg === arg) {
    s.action = null;
    return;
  }
  if (ACTIONS[type].check(s, arg)) return;
  s.action = { type, arg };
}

/** 在這一季開始時，把主動行動排進事件的最前面。 */
export function launchAction(s) {
  const a = s.action;
  if (!a || ACTIONS[a.type].check(s, a.arg)) return;
  if (a.type === "search") {
    s.offer = searchResult(s, a.arg) ?? undefined;
    if (!s.offer) delete s.offer;
    s.forced.unshift(s.offer ? "sys_offer" : "sys_nooffer");
  } else s.forced.unshift(ACTIONS[a.type].event);
}

export const actionLabel = (a) => (a.type === "search" ? `投履歷：${CAREERS[a.arg].name}` : ACTIONS[a.type].name);

export function setTime(s, key, value) {
  const v = Math.max(0, Math.min(3, value));
  const free = capOf(s) - timeUsed(s) + s.time[key];
  s.time[key] = Math.min(v, Math.max(0, free));
}
export { trimTime };
export const investMax = (s) => Math.floor(s.cash / (1 + BUY_FEE) / 1000) * 1000;
export const cityList = () => Object.entries(CITIES);
