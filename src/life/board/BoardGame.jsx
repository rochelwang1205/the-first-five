import { useEffect, useState } from "react";
import "./board.css";
import Icon from "../ui/Icon";
import { Building, Die, Face, Timing } from "./Pieces";
import BoardEnd from "./BoardEnd";
import { GROUPS, ITEMS, LEVELS, NEWS, RIVALS, TILES } from "./data";
import { ageOf, aiAnswer, aiTurn, answer, arrive, canUse, current, endTurn, promptOf, ranking, rentOf, roll, score, targetsOf, useItem as playItem } from "./game";
import { play } from "./sound";
import { useBoard } from "./useBoard";

/** 格子編號換成 6 欄 9 列外框上的位置。 */
const PACE = [["慢", 1.6], ["一般", 1], ["快", 0.4]];
const cell = (i) => (i < 6 ? [i, 0] : i < 13 ? [5, i - 5] : i < 19 ? [18 - i, 8] : [0, 26 - i]);

export default function BoardGame({ onExit }) {
  const { game: g, tick, act, sound, pace, toggleSound, nextPace } = useBoard();
  const scale = PACE[pace][1];
  const [walk, setWalk] = useState(null); // 走路動畫：{ tick, pos, rolling }
  const [panel, setPanel] = useState(null); // 玩家點開的道具或格子
  const [toast, setToast] = useState(null);
  const me = current(g);
  const mine = Boolean(me.human);
  const ask = g.phase === "prompt" ? promptOf(g) : null;
  const moving = g.phase === "moving";
  const live = walk?.tick === tick ? walk : null;

  // 回合推進：走路動畫、電腦對手的思考時間
  useEffect(() => {
    const timers = [];
    // 自己的走路速度固定，只有對手的回合會跟著快慢設定
    const later = (ms, run) => timers.push(setTimeout(run, mine ? ms : ms * scale));
    if (g.phase === "moving") {
      const { path, dice, ride } = g.move;
      const wait = ride || !dice.length ? 100 : mine ? 750 : 1000;
      const step = ride ? 500 : mine ? 170 : 230;
      if (!ride) play("dice");
      setWalk({ tick, pos: g.move.from, rolling: true });
      path.forEach((pos, i) => later(wait + i * step, () => { setWalk({ tick, pos, rolling: false }); play(pos === 0 ? "coin" : "step"); }));
      later(wait + path.length * step + (mine ? 160 : 350), () => act(arrive));
    } else if (!mine && g.phase === "ready") {
      later(g.usedItem ? 1900 : 900, () => {
        const plan = aiTurn(structuredClone(g));
        const said = act((d) => (plan.item ? playItem(d, plan.item, plan.choice) : roll(d, plan.dice)));
        if (plan.item) { play("card"); setToast(`${me.name}用了${ITEMS[plan.item].name}：${said}`); }
      });
    } else if (!mine && g.phase === "prompt") later(1300, () => act((d) => answer(d, aiAnswer(d))));
    else if (g.phase === "done") {
      const { cash = 0, heart = 0 } = g.result.fx;
      if (mine || g.result.to === "me") play(cash < 0 && g.result.to !== "me" ? "pay" : cash > 0 || heart > 0 || g.result.to === "me" ? "coin" : "card");
      if (!mine) later(g.result.to === "me" ? 3200 : g.result.text === "這次先觀望。" ? 1100 : 2500, () => act(endTurn));
    } else if (g.phase === "end") play("win");
    return () => timers.forEach(clearTimeout);
  // tick 代表整個遊戲狀態，其他值都跟著它變
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, pace]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  if (g.phase === "end") return <BoardEnd g={g} onExit={onExit} />;

  const throwDice = (n) => { setPanel(null); act((d) => roll(d, n)); };
  const spend = (id, choice) => { setPanel(null); play("card"); setToast(act((d) => playItem(d, id, choice))); };
  const choose = (n) => { setPanel(null); act((d) => answer(d, n)); };
  const tapTile = (i) => (ask?.pickTile && mine ? choose(100 + i) : setPanel(panel?.tile === i ? null : { tile: i }));
  const order = ranking(g);
  const news = g.news && NEWS.find((n) => n.id === g.news);

  return (
    <div className="bg" style={{ "--step": `${mine ? 170 : 230 * scale}ms` }}>
      <header className="bg-top">
        <button type="button" className="icon" aria-label="回到標題" onClick={onExit}><Icon name="back" /></button>
        <b>{ageOf(g)} 歲</b><span>第 {g.round}／{g.rounds} 回合</span>
        <button type="button" className="bg-tool" onClick={nextPace}>對手：{PACE[pace][0]}</button>
        <button type="button" className="bg-tool" aria-pressed={sound} onClick={toggleSound}>{sound ? "有聲" : "靜音"}</button>
      </header>
      <ol className="bg-players">
        {g.players.map((p) => (
          <li key={p.id} className={p === me ? "on" : ""} style={{ "--who": p.color }}>
            <Face p={p} size={34} mood={p.cash < 0 ? "sad" : order[0] === p ? "happy" : "calm"} />
            <div><b>{order[0] === p && <Icon name="trophy" size={13} />}{p.name}</b><span key={p.cash} className={p.cash < 0 ? "bump bad" : "bump"}>{p.cash} 萬</span><small><Icon name="love" size={12} />{p.heart}</small></div>
          </li>
        ))}
      </ol>
      <div className={`bg-board${ask?.pickTile && mine ? " picking" : ""}`}>
        {TILES.map((t, i) => <Tile key={i} g={g} t={t} i={i} onTap={() => tapTile(i)} />)}
        {g.players.map((p, n) => {
          const pos = p === me && moving ? live?.pos ?? g.move.from : p.pos;
          const [x, y] = cell(pos);
          return <div key={p.id} className={`token${p === me ? " on" : ""}`} style={{ "--x": x, "--y": y, "--dx": n % 2, "--dy": n >> 1, "--who": p.color }}><span key={p === me ? pos : 0}><Face p={p} size={p === me ? 40 : 30} /></span>{p === me && <b>{p.human ? "你" : p.name}</b>}</div>;
        })}
        <svg className="bg-park" viewBox="0 0 240 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="188" cy="58" r="24" fill="#ffcc33" /><path d="M26 74c0-12 16-15 21-5 9-5 19 1 18 11H26z" fill="#fff" opacity=".9" />
          <path d="M0 330h22v-42h26v-26h26v52h18v-76l12-16 12 16v70h26v-38h30v50h22v-30h24v40h22v90H0z" fill="#4646cf" />
          <path d="M0 372c50-24 90 8 134-6s70-22 106-8v62H0z" fill="#6ae5df" />
        </svg>
        <div className="bg-center">
          <Center {...{ g, me, mine, ask, live, moving, news, panel, setPanel, choose, spend, tick, next: () => act(endTurn) }} />
        </div>
        {toast && <p className="bg-toast" role="status">{toast}</p>}
      </div>
      <footer className="bg-hand">
        <div className="cards" role="group" aria-label="你的道具">
          {Array.from({ length: 4 }, (_, i) => g.players[0].items[i]).map((id, i) => (id ? (
            <button key={i} type="button" aria-pressed={panel?.item === id} className={mine && canUse(g, id) ? "" : "dim"} onClick={() => setPanel(panel?.item === id ? null : { item: id })}><Icon name={ITEMS[id].icon} size={20} /><span>{ITEMS[id].name}</span></button>
          ) : <i key={i} />))}
        </div>
        <div className="throws">
          <button type="button" className="primary" disabled={!mine || g.phase !== "ready"} onClick={() => throwDice(1)}>丟 1 顆</button>
          <button type="button" className="primary" disabled={!mine || g.phase !== "ready"} onClick={() => throwDice(2)}>丟 2 顆</button>
        </div>
      </footer>
    </div>
  );
}

function Tile({ g, t, i, onTap }) {
  const [x, y] = cell(i);
  const own = g.land[i];
  const owner = own && g.players.find((p) => p.id === own.owner);
  return (
    <button type="button" className={`tile ${t.kind}${owner ? " owned" : ""}${current(g).pos === i && (g.phase === "prompt" || g.phase === "done") ? " here" : ""}`} onClick={onTap} style={{ gridColumn: x + 1, gridRow: y + 1, "--group": GROUPS[t.group]?.color, "--who": owner?.color }}>
      {t.kind === "land" ? <>{owner && <Building level={own.level} color={owner.color} />}<b>{t.name}</b><small>{owner ? `租${rentOf(g, i)}` : t.price}</small></> : <><Icon name={t.icon} size={22} /><b>{t.name}</b></>}
      {g.blocks.includes(i) && <span className="cone"><Icon name="scam" size={16} /></span>}
    </button>
  );
}

function Center({ g, me, mine, ask, live, moving, news, panel, setPanel, choose, spend, tick, next }) {
  if (panel?.item && g.players[0].items.includes(panel.item)) {
    const id = panel.item;
    const ok = mine && canUse(g, id);
    return (
      <Pop title={ITEMS[id].name} text={ITEMS[id].note}>
        {!ok && <p className="muted">{id === "free" ? "走到別人的地時會自動問你。" : mine && g.usedItem ? "一回合只能用一張。" : "現在還不能用。"}</p>}
        {ok && id === "remote" && <div className="numbers">{[1, 2, 3, 4, 5, 6].map((n) => <button key={n} type="button" onClick={() => spend(id, n)}>{n}<small>{TILES[(me.pos + n) % TILES.length].name}</small></button>)}</div>}
        {ok && ITEMS[id].target && targetsOf(g, id).map((p) => <button key={p.id} type="button" className="opt" onClick={() => spend(id, p.id)}><Face p={p} size={28} />{p.name}<small>{TILES[p.pos].name}</small></button>)}
        {ok && id !== "remote" && !ITEMS[id].target && <button type="button" className="opt" onClick={() => spend(id)}>使用</button>}
        <button type="button" className="opt plain" onClick={() => setPanel(null)}>收起來</button>
      </Pop>
    );
  }
  if (panel?.tile !== undefined && !(ask && mine)) {
    const t = TILES[panel.tile];
    const own = g.land[panel.tile];
    return (
      <Pop title={t.group ? `${GROUPS[t.group].name}・${t.name}` : t.name} text={t.kind === "land" ? (own ? `${g.players.find((p) => p.id === own.owner).name}的${LEVELS[own.level]}，過路費 ${rentOf(g, panel.tile)} 萬。` : `還沒有人買，地價 ${t.price} 萬。`) : ABOUT[t.kind]}>
        <button type="button" className="opt plain" onClick={() => setPanel(null)}>關閉</button>
      </Pop>
    );
  }
  if (ask && mine) {
    return (
      <Pop key={tick} title={ask.title} text={ask.text}>
        {ask.game ? <Timing easy={me.talent === "lucky"} onStop={choose} /> : ask.options.map((x, i) => <button key={i} type="button" className="opt" disabled={Boolean(x.off)} onClick={() => choose(i)}>{x.label}{(x.off || x.note) && <small>{x.off || x.note}</small>}</button>)}
      </Pop>
    );
  }
  if (g.phase === "done") {
    const { title, text, fx, to } = g.result;
    return (
      <Pop key={tick} who={!mine && me} title={mine ? title : `${me.name}：${title}`} text={to === "me" ? `你收到過路費！${text}` : mine ? text : text.replaceAll("你", me.name)} tone={to === "me" ? "gain" : ""}>
        <Effects fx={fx} />
        {mine ? <button type="button" className="primary wide" onClick={next}>繼續</button> : <button type="button" className="opt plain" onClick={next}>下一位</button>}
      </Pop>
    );
  }
  if (!mine && g.phase === "prompt") return <Pop key={tick} who={me} title={`${me.name}走到${TILES[me.pos].name}`} text={ask.title === TILES[me.pos].name ? ask.text : ask.title} ><p className="muted">正在考慮…</p></Pop>;
  const dice = g.move?.dice.length ? g.move.dice : [1, 1];
  const last = g.prices.at(-2) ?? g.price;
  return (
    <div className="idle">
      {news && !moving && <div className="flash"><b><Icon name="news" size={16} />{news.title}</b><span>{news.text}</span></div>}
      {mine && !moving && g.recent?.length > 0 && <ul className="recent" aria-label="對手剛剛做了什麼">{g.recent.map((r) => { const p = g.players.find((q) => q.id === r.id); return <li key={r.id}><Face p={p} size={30} /><span><b>{p.name}</b>{r.title}</span>{r.cash !== 0 && <em className={r.to === "me" || r.cash > 0 ? "good" : "bad"}>{r.to === "me" ? `給你 ${-r.cash}` : `${r.cash > 0 ? "+" : "−"}${Math.abs(r.cash)}`}</em>}</li>; })}</ul>}
      {!(mine && !moving && g.recent?.length > 0) && <div className="dice">{dice.map((v, i) => <Die key={i} value={v} rolling={moving && (live?.rolling ?? true)} spin={moving ? g.round * 10 + g.turn : 0} />)}</div>}
      <p className="say">{moving ? (live && !live.rolling && g.move.pay > 0 && live.pos < 8 ? `領薪水 +${g.move.pay} 萬` : `${mine ? "你" : me.name}骰出 ${dice.reduce((a, b) => a + b, 0)} 點`) : mine ? "換你了，要丟幾顆？" : `輪到${me.name}`}</p>
      {!mine && !moving && <p>「{RIVALS[me.id].says[g.round % 3]}」</p>}
      {g.move?.blocked && live && !live.rolling && <p className="say">被路障攔下來了！</p>}
      <p className="ticker"><Icon name="market" size={16} />股價 {g.price.toFixed(1)} <em className={g.price >= last ? "good" : "bad"}>{g.price >= last ? "▲" : "▼"}{Math.abs((g.price / last - 1) * 100).toFixed(0)}%</em></p>
      <p className="ticker">你的總分 {score(g, g.players[0])}</p>
    </div>
  );
}

const ABOUT = {
  payday: "每次經過都領薪水。剛好停在這裡，幸福多 1 點。", card: "翻一張命運卡，看看人生要給你什麼。", stock: "可以買賣股票。每回合股價都會變動。",
  store: "免費抽一張道具卡，手上最多四張。", job: "進修、拚升遷，或是準時下班。", tax: "現金的一成要繳稅，最多 60 萬。", travel: "可以坐車到任何一格。", game: "抓準時機，最多贏 50 萬。", date: "用時間或錢換幸福。",
};

function Pop({ title, text, children, who, tone = "" }) {
  return <section className={`pop ${tone}`} aria-live="polite">{who && <Face p={who} size={44} />}<h2>{title}</h2><p>{text}</p>{children}</section>;
}

function Effects({ fx }) {
  const list = [["cash", " 萬"], ["heart", " 幸福"], ["salary", " 薪水"]].filter(([key]) => fx[key]);
  if (!list.length && !fx.item) return null;
  return <ul className="chips">{list.map(([key, unit]) => <li key={key} className={fx[key] > 0 ? "good" : "bad"}><b>{fx[key] > 0 ? "+" : "−"}{Math.abs(fx[key])}</b>{unit}</li>)}{fx.item && <li className="good">{fx.item}</li>}</ul>;
}
