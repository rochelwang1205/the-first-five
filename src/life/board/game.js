import { between, chance, gauss, next, pick } from "../engine/rng";
import { CARDS, GROUPS, ITEMS, LEVELS, NEWS, RIVALS, TILES } from "./data";

// 大富翁模式的規則。整局狀態是一個 JSON 物件，畫面只呼叫這裡的函式。
// phase：ready（可用道具、擲骰）→ moving → prompt（要選擇）→ done（看結果）→ 下一位，最後是 end。

export const BOARD_VERSION = 1;
export const HEART = 15; // 一點幸福換算成的分數
const HAND = 4;
const DEBT_RATE = 0.1;
const SELL_BACK = 0.75;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function createGame({ name = "小五", look = 0, talent = "saver", rounds = 36, seed = Date.now() } = {}) {
  const g = {
    rng: seed | 0, round: 1, rounds, turn: 0, phase: "ready",
    land: {}, blocks: [], price: 10, prices: [10], rentRate: 1, rentUntil: 0, deck: [], news: null,
    prompt: null, result: null, move: null, usedItem: false, recent: [], players: [], history: [],
  };
  const base = { cash: 120, shares: 0, pos: 0, salary: 38, heart: 0, items: [], double: false, paidRent: 0, gotRent: 0, laps: 0 };
  g.players = [
    { ...base, id: "me", human: true, name, look, color: "#6666ff", talent },
    ...Object.entries(RIVALS).map(([id, r]) => ({ ...base, id, name: r.name, color: r.color, talent: r.talent })),
  ].map((p) => ({ ...p, items: [] }));
  for (const p of g.players) {
    if (p.talent === "worker") p.salary += 12;
    drawItem(g, p);
    if (p.talent === "lucky") { drawItem(g, p); drawItem(g, p); }
  }
  g.history.push(g.players.map((p) => score(g, p)));
  return g;
}

export const current = (g) => g.players[g.turn];
export const ageOf = (g) => Math.min(40, 22 + Math.floor(((g.round - 1) / g.rounds) * 18));
export const ownedBy = (g, p) => Object.keys(g.land).map(Number).filter((t) => g.land[t].owner === p.id);
export const landValue = (g, t) => Math.round(TILES[t].price * (1 + g.land[t].level * 0.5));
export const stockValue = (g, p) => Math.round(p.shares * g.price);
export const worth = (g, p) => Math.round(p.cash + stockValue(g, p) + ownedBy(g, p).reduce((sum, t) => sum + landValue(g, t), 0));
export const score = (g, p) => worth(g, p) + p.heart * HEART;
export const ranking = (g) => [...g.players].sort((a, b) => score(g, b) - score(g, a));
export const buildCost = (t) => Math.round(TILES[t].price * 0.5);

export function rentOf(g, t) {
  const own = g.land[t];
  const { group, price } = TILES[t];
  const pair = TILES.every((x, i) => x.group !== group || g.land[i]?.owner === own.owner);
  return Math.round(price * [0.22, 0.45, 0.85, 1.4][own.level] * (pair ? 2 : 1) * g.rentRate);
}
export const hasPair = (g, t) => TILES.every((x, i) => x.group !== TILES[t].group || (g.land[i] && g.land[i].owner === g.land[t]?.owner));

function drawItem(g, p) {
  if (p.items.length >= HAND) { p.cash += 5; return null; }
  const id = pick(g, Object.keys(ITEMS));
  p.items.push(id);
  return id;
}

function addHeart(p, n) {
  p.heart = Math.max(0, p.heart + n + (n > 0 && p.talent === "charm" ? 1 : 0));
}

/** 付錢：現金不夠時先賣股票，欠太多就法拍最便宜的地。剩下的算負債，每次發薪加計利息。 */
function pay(g, p, amount, notes = []) {
  p.cash -= amount;
  if (p.cash < 0 && p.shares > 0) {
    const sell = Math.min(p.shares, Math.ceil(-p.cash / g.price));
    p.shares -= sell;
    p.cash = Math.round(p.cash + sell * g.price);
    notes.push(`賣掉 ${sell} 張股票週轉`);
  }
  while (p.cash < -40 && ownedBy(g, p).length) {
    const t = ownedBy(g, p).sort((a, b) => landValue(g, a) - landValue(g, b))[0];
    p.cash += Math.round(landValue(g, t) * SELL_BACK);
    delete g.land[t];
    notes.push(`賣掉${TILES[t].name}還債`);
  }
  return notes;
}

/* ── 道具 ── */

export function canUse(g, id) {
  const p = current(g);
  if (g.phase !== "ready" || g.usedItem || !p.items.includes(id)) return false;
  if (id === "free") return false; // 走到別人的地時才會詢問
  if (id === "block") return !g.blocks.includes(p.pos);
  if (id === "renew") return ownedBy(g, p).some((t) => g.land[t].level < 3);
  if (id === "storm") return g.players.some((q) => q !== p && ownedBy(g, q).some((t) => g.land[t].level > 0));
  if (id === "double") return !p.double;
  return true;
}
export const targetsOf = (g, id) => g.players.filter((q) => q !== current(g) && (id !== "storm" || ownedBy(g, q).some((t) => g.land[t].level > 0)));

/** 使用道具。choice 是骰子點數或對手代號。回傳要顯示的一句話。 */
export function useItem(g, id, choice) {
  const p = current(g);
  if (!canUse(g, id)) return null;
  p.items.splice(p.items.indexOf(id), 1);
  g.usedItem = true;
  if (id === "remote") { roll(g, 1, clamp(choice, 1, 6)); return `指定骰出 ${choice} 點`; }
  if (id === "block") { g.blocks.push(p.pos); return `在${TILES[p.pos].name}放了路障`; }
  if (id === "double") { p.double = true; return "下次發薪變兩倍"; }
  if (id === "treat") {
    const rich = g.players.filter((q) => q !== p).sort((a, b) => b.cash - a.cash)[0];
    const sum = Math.max(0, Math.round(rich.cash * 0.15));
    rich.cash -= sum; p.cash += sum;
    return `${rich.name}請客，${p.name}拿到 ${sum} 萬`;
  }
  if (id === "renew") {
    const t = ownedBy(g, p).filter((x) => g.land[x].level < 3).sort((a, b) => TILES[b].price - TILES[a].price)[0];
    g.land[t].level += 1;
    return `${TILES[t].name}免費升成${LEVELS[g.land[t].level]}`;
  }
  const other = g.players.find((q) => q.id === choice);
  if (id === "swap") { [p.pos, other.pos] = [other.pos, p.pos]; return `和${other.name}交換位置`; }
  const t = ownedBy(g, other).sort((a, b) => g.land[b].level - g.land[a].level || TILES[b].price - TILES[a].price)[0];
  g.land[t].level -= 1;
  return `颱風吹垮${other.name}在${TILES[t].name}的一層樓`;
}

/* ── 移動 ── */

export function roll(g, count, fixed) {
  if (g.phase !== "ready") return;
  const p = current(g);
  const dice = fixed ? [fixed] : Array.from({ length: count }, () => 1 + Math.floor(next(g) * 6));
  const steps = dice.reduce((a, b) => a + b, 0);
  g.move = { from: p.pos, dice, path: [], pay: 0, blocked: false };
  walk(g, p, steps);
  g.phase = "moving";
}

function walk(g, p, steps) {
  for (let i = 0; i < steps; i++) {
    p.pos = (p.pos + 1) % TILES.length;
    g.move.path.push(p.pos);
    if (p.pos === 0) payday(g, p);
    if (g.blocks.includes(p.pos)) {
      g.blocks = g.blocks.filter((b) => b !== p.pos);
      g.move.blocked = true;
      break;
    }
  }
}

function payday(g, p) {
  let sum = p.salary * (p.double ? 2 : 1);
  p.double = false;
  if (p.talent === "saver") sum += Math.min(25, Math.max(0, Math.round(p.cash * 0.06)));
  if (p.cash < 0) sum -= Math.round(-p.cash * DEBT_RATE);
  p.cash += sum;
  p.salary += 3;
  p.laps += 1;
  g.move.pay += sum;
}

/** 棋子走到定位後，決定這一格會發生什麼事。 */
export function arrive(g) {
  if (g.phase !== "moving") return;
  const p = current(g);
  const tile = TILES[p.pos];
  const own = g.land[p.pos];
  g.phase = "prompt";
  if (tile.kind === "land" && own && own.owner !== p.id) {
    if (p.items.includes("free")) g.prompt = { kind: "rent" };
    else payRent(g, p);
  } else if (tile.kind === "land" && own && own.level >= 3) {
    p.cash += 8;
    finish(g, `${tile.name}客滿`, "整棟都租出去了，收到 8 萬管理費。", { cash: 8 });
  } else if (tile.kind === "land") g.prompt = { kind: own ? "build" : "buy" };
  else if (tile.kind === "card") {
    if (!g.deck.length) g.deck = CARDS.map((c) => [next(g), c.id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    g.prompt = { kind: "card", id: g.deck.pop() };
  } else if (tile.kind === "payday") {
    addHeart(p, 1);
    finish(g, "剛好停在發薪日", "準時下班，還買了一塊蛋糕。", { heart: 1 });
  } else if (tile.kind === "store") {
    const id = drawItem(g, p);
    finish(g, "超商抽獎", id ? `抽到「${ITEMS[id].name}」。${ITEMS[id].note}。` : "手上的道具滿了，換成 5 萬元。", id ? { item: ITEMS[id].name } : { cash: 5 });
  } else if (tile.kind === "tax") {
    const due = clamp(Math.round(Math.max(0, p.cash) * 0.1), 3, 60);
    const notes = pay(g, p, due);
    finish(g, "五月報稅", `現金的一成要繳稅，這次是 ${due} 萬。放在股票和土地的錢不算。${tail(notes)}`, { cash: -due });
  } else g.prompt = { kind: tile.kind };
}
const tail = (notes) => (notes.length ? notes.join("，") + "。" : "");

function payRent(g, p) {
  const t = p.pos;
  const owner = g.players.find((q) => q.id === g.land[t].owner);
  const rent = rentOf(g, t);
  const notes = pay(g, p, rent);
  owner.cash += rent;
  p.paidRent += rent;
  owner.gotRent += rent;
  finish(g, `${owner.name}的${TILES[t].name}`, `付了 ${rent} 萬過路費。${tail(notes)}`, { cash: -rent }, owner.id);
}

function finish(g, title, text, fx = {}, to = null) {
  g.prompt = null;
  g.result = { title, text, fx, to };
  g.phase = "done";
}

/** 目前要做的選擇：{ title, text, options: [{ label, note, off }] }。 */
export function promptOf(g) {
  const p = current(g);
  const t = p.pos;
  const tile = TILES[t];
  const no = { label: "先不要" };
  switch (g.prompt?.kind) {
    case "buy": {
      const pair = TILES.findIndex((x, i) => x.group === tile.group && i !== t);
      const text = g.land[pair]?.owner === p.id ? `你已經有${TILES[pair].name}，買下這塊，兩塊地的過路費都加倍！` : `過路費 ${Math.round(tile.price * 0.22 * g.rentRate)} 萬起。同樣是${GROUPS[tile.group].name}的${TILES[pair].name}也買到，就加倍。`;
      return { title: `買下${tile.name}？`, text, options: [{ label: "買！", note: `${tile.price} 萬`, off: p.cash < tile.price && "現金不夠" }, no] };
    }
    case "build": {
      const { level } = g.land[t];
      const now = rentOf(g, t);
      g.land[t].level += 1;
      const then = rentOf(g, t);
      g.land[t].level -= 1;
      return { title: `${tile.name}蓋成${LEVELS[level + 1]}？`, text: `過路費會從 ${now} 萬漲到 ${then} 萬。`, options: [{ label: "蓋！", note: `${buildCost(t)} 萬`, off: p.cash < buildCost(t) && "現金不夠" }, no] };
    }
    case "rent":
      return { title: `走到別人的${tile.name}`, text: `過路費 ${rentOf(g, t)} 萬。你有一張免租卡。`, options: [{ label: "用免租卡" }, { label: "付錢，把卡留著", note: `${rentOf(g, t)} 萬` }] };
    case "stock": {
      const lots = (part) => Math.floor((Math.max(0, p.cash) * part) / g.price);
      const last = g.prices.at(-2) ?? g.price;
      return {
        title: `股價 ${g.price.toFixed(1)}`, text: `比上回合${g.price >= last ? "漲" : "跌"} ${Math.abs((g.price / last - 1) * 100).toFixed(0)}%。你有 ${p.shares} 張，值 ${stockValue(g, p)} 萬。`,
        options: [
          { label: "買一點", note: `${lots(0.4)} 張`, off: lots(0.4) < 1 && "現金不夠" },
          { label: "全部買進", note: `${lots(1)} 張`, off: lots(1) < 1 && "現金不夠" },
          { label: "全部賣出", note: `拿回 ${stockValue(g, p)} 萬`, off: p.shares < 1 && "沒有股票" }, { label: "看看就好" },
        ],
      };
    }
    case "job":
      return { title: "職場的岔路", text: `你現在每圈領 ${p.salary} 萬。`, options: [{ label: "進修", note: "15 萬，薪水 +7", off: p.cash < 15 && "現金不夠" }, { label: "拚升遷", note: "五成五機會薪水 +11，失敗少 1 幸福" }, { label: "準時下班", note: "幸福 +1" }] };
    case "date":
      return { title: "留一點時間給喜歡的人", text: `每點幸福在 40 歲時算 ${HEART} 分。`, options: [{ label: "散步聊天", note: "幸福 +1" }, { label: "吃頓大餐", note: "15 萬，幸福 +2", off: p.cash < 15 && "現金不夠" }, { label: "出國旅行", note: "45 萬，幸福 +5", off: p.cash < 45 && "現金不夠" }] };
    case "travel":
      return { title: "想去哪一站？", text: "點棋盤上任何一格，直接搭車過去。", pickTile: true, options: [{ label: "留在車站" }] };
    case "game":
      return { title: "夜市挑戰", text: "指針停在中間就中大獎！", game: true, options: [] };
    case "card": {
      const card = CARDS.find((c) => c.id === g.prompt.id);
      return { title: card.title, text: card.text, options: card.options.map((x) => ({ label: x.label, note: x.win ? "賭一把" : hint(x.fx) })) };
    }
    default: return null;
  }
}
const hint = (fx) => [fx.cash && `${fx.cash > 0 ? "+" : "−"}${Math.abs(fx.cash)} 萬`, fx.heart && `幸福 ${fx.heart > 0 ? "+" : "−"}${Math.abs(fx.heart)}`, fx.salary && `薪水 +${fx.salary}`, fx.each && `每人給你 ${fx.each} 萬`, fx.item && "道具", fx.go && `前進 ${fx.go} 格`, fx.back && `後退 ${fx.back} 格`].filter(Boolean).join("，");

/** 回答目前的選擇。choice 是選項順序；車站是格子編號加 100；夜市是 0–100 的準度。 */
export function answer(g, choice) {
  if (g.phase !== "prompt") return;
  const p = current(g);
  const t = p.pos;
  const tile = TILES[t];
  const { kind } = g.prompt;
  if (kind !== "game" && choice < 100 && promptOf(g).options[choice]?.off) return;
  const skip = () => finish(g, `在${tile.name}觀望`, "這次先觀望。");

  if (kind === "buy") {
    if (choice !== 0) return skip();
    p.cash -= tile.price;
    g.land[t] = { owner: p.id, level: 0 };
    return finish(g, `買下${tile.name}`, hasPair(g, t) ? `${GROUPS[tile.group].name}全拿下，過路費加倍！` : "從今天起，路過的人要付你錢。", { cash: -tile.price });
  }
  if (kind === "build") {
    if (choice !== 0) return skip();
    const cost = buildCost(t);
    p.cash -= cost;
    g.land[t].level += 1;
    return finish(g, `${tile.name}蓋成${LEVELS[g.land[t].level]}`, `過路費漲到 ${rentOf(g, t)} 萬。`, { cash: -cost });
  }
  if (kind === "rent") {
    if (choice !== 0) return payRent(g, p);
    p.items.splice(p.items.indexOf("free"), 1);
    return finish(g, "免租卡生效", `省下 ${rentOf(g, t)} 萬。`);
  }
  if (kind === "stock") {
    if (choice === 3) return skip();
    if (choice === 2) {
      const sum = stockValue(g, p);
      p.shares = 0; p.cash += sum;
      return finish(g, "獲利了結", `賣出全部股票，拿回 ${sum} 萬。`, { cash: sum });
    }
    const n = Math.floor((p.cash * (choice === 1 ? 1 : 0.4)) / g.price);
    const cost = Math.round(n * g.price);
    p.shares += n; p.cash -= cost;
    return finish(g, "成交", `用 ${cost} 萬買進 ${n} 張股票。`, { cash: -cost });
  }
  if (kind === "job") {
    if (choice === 0) { p.cash -= 15; p.salary += 7; return finish(g, "進修有成", `每圈的薪水變成 ${p.salary} 萬。`, { cash: -15, salary: 7 }); }
    if (choice === 2) { addHeart(p, 1); return finish(g, "準時下班", "夕陽原來是這個顏色。", { heart: 1 }); }
    if (chance(g, 0.55)) { p.salary += 11; return finish(g, "升職了！", `每圈的薪水變成 ${p.salary} 萬。`, { salary: 11 }); }
    addHeart(p, -1);
    return finish(g, "名額給了別人", "主管說下次一定。上次也是這樣說的。", { heart: -1 });
  }
  if (kind === "date") {
    const [cost, heart, text] = [[0, 1, "你們走了很遠，什麼都沒買。"], [15, 2, "甜點有兩支湯匙。"], [45, 5, "手機裡多了四百張照片。"]][choice];
    p.cash -= cost; addHeart(p, heart);
    return finish(g, "很好的一天", text, { cash: -cost, heart });
  }
  if (kind === "travel") {
    const to = choice - 100;
    if (choice < 100 || to === t || !TILES[to]) return finish(g, "車站便當", "你買了一個便當，看著火車開走。");
    if (to < t) { g.move.pay = 0; payday(g, p); }
    g.move = { ...g.move, from: t, path: [to], ride: true, dice: [] , pay: to < t ? g.move.pay : 0 };
    p.pos = to;
    g.prompt = null;
    g.phase = "moving";
    return undefined;
  }
  if (kind === "game") {
    if (choice >= 88) { p.cash += 50; return finish(g, "正中紅心！", "老闆把最大的獎金交給你，全場鼓掌。", { cash: 50 }); }
    if (choice >= 60) {
      p.cash += 15; const id = drawItem(g, p);
      return finish(g, "很接近了", id ? `得到 15 萬和「${ITEMS[id].name}」。` : "得到 20 萬。", { cash: id ? 15 : 20 });
    }
    p.cash += 3;
    return finish(g, "安慰獎", "老闆送你一根烤香腸，還有 3 萬。", { cash: 3 });
  }
  const option = CARDS.find((c) => c.id === g.prompt.id).options[choice];
  if (!option) return undefined;
  let { fx, out } = option;
  if (option.win) {
    const [odds, good, goodText, bad, badText] = option.win;
    [fx, out] = chance(g, odds) ? [good, goodText] : [bad, badText];
  }
  return applyCard(g, p, option.label, out, { ...fx });
}

function applyCard(g, p, title, text, fx) {
  const notes = [];
  if (fx.cash > 0) p.cash += fx.cash;
  if (fx.cash < 0) pay(g, p, -fx.cash, notes);
  if (fx.heart) addHeart(p, fx.heart);
  if (fx.salary) p.salary += fx.salary;
  if (fx.each) {
    for (const q of g.players) if (q !== p) { q.cash -= fx.each; p.cash += fx.each; }
    fx.cash = (fx.cash ?? 0) + fx.each * (g.players.length - 1);
  }
  if (fx.item) { const id = drawItem(g, p); fx.item = id ? ITEMS[id].name : undefined; if (!id) fx.cash = (fx.cash ?? 0) + 5; }
  if (fx.go) { g.move.path = []; walk(g, p, fx.go); }
  if (fx.back) p.pos = (p.pos - fx.back + TILES.length) % TILES.length;
  finish(g, title, text + tail(notes), fx);
}

/** 結束這一位的回合。全員走完就進入下一回合：股價變動、大事件、紀錄分數。 */
export function endTurn(g) {
  if (g.phase !== "done") return;
  const p = current(g);
  // 記下這一位做了什麼，輪到玩家時可以回顧
  if (p.human) g.recent = [];
  else (g.recent ??= []).push({ id: p.id, tile: p.pos, title: g.result.title, cash: g.result.fx.cash ?? 0, to: g.result.to });
  g.result = null; g.prompt = null; g.usedItem = false; g.news = null;
  g.turn += 1;
  g.phase = "ready";
  if (g.turn < g.players.length) return;
  g.turn = 0;
  let drift = 0.018 + gauss(g) * 0.075 + (10 / g.price - 1) * 0.01;
  if (g.round % 6 === 0 && g.round < g.rounds) {
    const news = pick(g, NEWS);
    g.news = news.id;
    if (news.stock) drift += news.stock;
    if (news.rent) { g.rentRate = news.rent; g.rentUntil = g.round + 6; }
    if (news.cash) g.players.forEach((p) => { p.cash += news.cash; });
    if (news.item) g.players.forEach((p) => drawItem(g, p));
    if (news.help) { const poor = ranking(g).at(-1); g.players.forEach((p) => { if (p !== poor) { p.cash -= news.help; poor.cash += news.help; } }); }
  }
  if (g.round >= g.rentUntil) g.rentRate = 1;
  g.price = Math.round(clamp(g.price * (1 + clamp(drift, -0.5, 0.6)), 2, 120) * 10) / 10;
  g.prices.push(g.price);
  g.history.push(g.players.map((p) => score(g, p)));
  if (g.round >= g.rounds) g.phase = "end";
  else g.round += 1;
}

/* ── 電腦對手 ── */

/** 回傳 { item, choice } 或 { dice }。 */
export function aiTurn(g) {
  const p = current(g);
  if (!g.usedItem && p.items.length && chance(g, 0.4)) {
    const lead = ranking(g).find((q) => q !== p);
    for (const id of p.items) {
      if (!canUse(g, id)) continue;
      if (id === "block" && g.land[p.pos]?.owner !== p.id) continue;
      if (id === "treat" && Math.max(...g.players.filter((q) => q !== p).map((q) => q.cash)) < 60) continue;
      if (id === "swap") { if (lead.pos > p.pos && chance(g, 0.3)) return { item: id, choice: lead.id }; continue; }
      if (id === "storm") { const targets = targetsOf(g, id); return { item: id, choice: (targets.includes(lead) ? lead : targets[0]).id }; }
      if (id === "remote") {
        const best = [1, 2, 3, 4, 5, 6].map((n) => [tileAppeal(g, p, (p.pos + n) % TILES.length), n]).sort((a, b) => b[0] - a[0])[0];
        return { item: id, choice: best[1] };
      }
      return { item: id };
    }
  }
  const look = (from, to) => { let sum = 0; for (let n = from; n <= to; n++) sum += tileAppeal(g, p, (p.pos + n) % TILES.length); return sum / (to - from + 1); };
  return { dice: look(1, 6) > look(5, 9) + 4 ? 1 : 2 };
}

function tileAppeal(g, p, t) {
  const own = g.land[t];
  const tile = TILES[t];
  if (tile.kind !== "land") return { tax: -8, payday: 14, game: 16, travel: 14, store: 9, job: 9, date: 14 }[tile.kind] ?? 8;
  if (!own) return p.cash >= tile.price ? 22 : 0;
  if (own.owner === p.id) return own.level < 3 && p.cash >= buildCost(t) ? 26 : 6;
  return -rentOf(g, t);
}

/** 電腦的選擇；想選的選項不能選時（例如買不起一張股票），改選最後一個。 */
export function aiAnswer(g) {
  const choice = aiPick(g);
  const { options } = promptOf(g);
  return options[choice]?.off ? options.length - 1 : choice;
}

function aiPick(g) {
  const p = current(g);
  const { style } = RIVALS[p.id];
  const t = p.pos;
  switch (g.prompt.kind) {
    case "buy": {
      const pair = TILES.some((x, i) => x.group === TILES[t].group && i !== t && g.land[i]);
      return p.cash - TILES[t].price >= (pair ? 0 : style.keep * 0.6) ? 0 : 1;
    }
    case "build": return p.cash - buildCost(t) >= style.keep && chance(g, 0.55 + style.build * 0.45) ? 0 : 1;
    case "rent": return rentOf(g, t) >= 25 ? 0 : 1;
    case "stock": {
      if (p.shares && g.price > 26 && chance(g, 0.4)) return 2;
      if (p.cash < 40 + style.keep * 0.5) return 3;
      return chance(g, style.invest) ? (chance(g, style.risk * 0.5) ? 1 : 0) : 3;
    }
    case "job": return p.cash > 45 && chance(g, 0.5) ? 0 : chance(g, 0.4 + style.risk * 0.4) ? 1 : 2;
    case "date": return p.cash > 75 && chance(g, style.love) ? 2 : p.cash > 40 ? 1 : 0;
    case "travel": {
      const best = TILES.map((_, i) => [tileAppeal(g, p, i) + (TILES[i].price ?? 0) * 0.08 + between(g, 0, 4) + (i < t ? p.salary * 0.3 : 0), i]).filter(([, i]) => i !== t).sort((a, b) => b[0] - a[0])[0];
      return 100 + best[1];
    }
    case "game": return Math.round(between(g, p.talent === "lucky" ? 45 : 25, 100));
    default: {
      const { options } = CARDS.find((c) => c.id === g.prompt.id);
      const safe = options.findIndex((x) => !x.win);
      const risky = options.findIndex((x) => x.win);
      return risky >= 0 && p.cash > 40 && chance(g, style.risk) ? risky : safe < 0 ? risky : safe;
    }
  }
}
