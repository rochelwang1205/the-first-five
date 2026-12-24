import { CAREERS } from "../careers";
import { ageAt, calendarQuarter } from "../../engine/time";
import { livesTogether, isMarried, liquid, essentials, kidAge } from "../../engine/finance";

/**
 * 一個選項：顯示文字、結果文字（或多種結果的陣列）、影響、其他設定。
 * 多種結果的寫法是 [[機率權重, 文字, 影響], ...]。
 * opts：cost 花費（依物價調整）、rawCost 函式、need 條件（不符合時回傳原因）、hint 提示。
 */
export const c = (t, out, fx, opts = {}) => ({ t, out, fx, ...opts });

export const age = (s) => ageAt(s.q);
export const cq = (s) => calendarQuarter(s.q);
export const has = (s, f) => Boolean(s.flags[f]);
export const since = (s, f) => (s.flags[f] ? s.q - Math.floor(s.flags[f]) : 999);
export const working = (s) => Boolean(s.job);
export const inCareer = (...list) => (s) => list.includes(s.job?.career);
export const office = (s) => s.job && !["food", "trade", "nurse"].includes(s.job.career);
export const renting = (s) => !s.home.own && s.home.type !== "parents";
export const atHome = (s) => !s.home.own && s.home.type === "parents";
export const owning = (s) => Boolean(s.home.own);
export const single = (s) => !s.partner;
export const dating = (s) => s.partner?.stage === "dating";
export const coupled = (s) => Boolean(s.partner);
export const together = livesTogether;
export const married = isMarried;
export const parent = (s) => s.kids.length > 0;
export const youngest = (s) => (s.kids.length ? kidAge(s, s.kids.at(-1)) : 99);
export const eldest = (s) => (s.kids.length ? kidAge(s, s.kids[0]) : -1);
export const months = (s) => liquid(s) / Math.max(1, essentials(s));
export const investing = (s, k) => (k ? s.inv[k].value > 1000 : Object.values(s.inv).some((h) => h.value > 1000));
export const field = (s) => (s.job ? CAREERS[s.job.career].name : "");
