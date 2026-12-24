import system from "./system";
import work from "./work";
import money from "./money";
import home from "./home";
import love from "./love";
import family from "./family";
import friend from "./friend";
import world from "./world";
import quest from "./quest";

export const EVENTS = [...system, ...work, ...money, ...home, ...love, ...family, ...friend, ...world, ...quest];
export const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

export const CATEGORIES = {
  work: "職場", money: "理財", scam: "詐騙", market: "市場", spend: "消費", home: "住處",
  love: "感情", family: "家人", friend: "朋友", health: "健康", world: "時事", life: "生活", shop: "創業",
};

/** 爸爸過世後，不再出現提到他的日常事件。 */
const source = (v) => (typeof v === "function" ? String(v) : Array.isArray(v) ? v.map(source).join() : v && typeof v === "object" ? Object.values(v).map(source).join() : String(v ?? ""));
export const MENTIONS_DAD = new Set(EVENTS.filter((e) => /爸爸|爸媽/.test(source(e)) && e.id !== "f_gone_letter").map((e) => e.id));
