import Icon from "../ui/Icon";
import { Confetti, Face, Race } from "./Pieces";
import { TITLES } from "./data";
import { HEART, hasPair, landValue, ownedBy, ranking, score, stockValue } from "./game";
import { useBoard } from "./useBoard";

const MEASURE = { king: (g, p) => ownedBy(g, p).length, stock: stockValue, heart: (g, p) => p.heart, worker: (g, p) => p.salary, payer: (g, p) => p.paidRent };
const HEAD = ["你是這條街的傳奇", "只差一步", "平安走到四十歲", "錢會再賺，故事很精彩"];

export default function BoardEnd({ g, onExit }) {
  const records = useBoard((x) => x.records);
  const order = ranking(g);
  const me = g.players[0];
  const rank = order.indexOf(me);
  const top = Math.max(1, score(g, order[0]));
  const best = Math.max(...records.map((r) => r.score));
  const parts = (p) => [["現金", p.cash, "#ffcc33"], ["股票", stockValue(g, p), "#6666ff"], ["土地", ownedBy(g, p).reduce((n, t) => n + landValue(g, t), 0), "#6ae5df"], ["幸福", p.heart * HEART, "#ff8a80"]];
  return (
    <div className="ending bg-end">
      {rank === 0 && <Confetti />}
      <div className="ending-hero"><div><p>四十歲，第 {rank + 1} 名</p><h1>{HEAD[rank]}</h1><p>總分 {score(g, me)}{score(g, me) >= best && records.length > 1 ? "，新紀錄！" : ""}</p></div></div>
      <div className="ending-body">
        <ol className="podium">
          {order.map((p, i) => (
            <li key={p.id} className={p.human ? "me" : ""}>
              <em>{i + 1}</em><Face p={p} size={48} mood={i < 2 ? "happy" : "calm"} />
              <div><p><b>{p.name}</b><span>{score(g, p)}</span></p><div className="stack" style={{ width: `${Math.max(6, (score(g, p) / top) * 100)}%` }}>{parts(p).filter(([, v]) => v > 0).map(([n, v, c]) => <i key={n} style={{ flexGrow: v, background: c }} />)}</div></div>
            </li>
          ))}
        </ol>
        <p className="legend">{parts(me).map(([n, v, c]) => <span key={n}><i className="dot" style={{ background: c }} />{n} {v}</span>)}</p>
        <section className="box"><h3>一路上的領先</h3><Race g={g} /></section>
        <section className="box"><h3>頒獎</h3><ul className="medals">{TITLES.map((t) => {
          const win = [...g.players].sort((a, b) => MEASURE[t.id](g, b) - MEASURE[t.id](g, a))[0];
          return <li key={t.id} className="got"><Face p={win} size={40} /><span><b>{t.name}：{win.name}</b><small>{t.note}，{MEASURE[t.id](g, win)}{{ king: " 塊", stock: " 萬", heart: " 點", worker: " 萬", payer: " 萬" }[t.id]}</small></span></li>;
        })}</ul></section>
        <section className="box"><h3>這一局學到的事</h3>{lessons(g, me).map((x) => <p key={x}>{x}</p>)}</section>
        <button type="button" className="primary wide" onClick={() => onExit("board-new")}>再玩一局<Icon name="next" /></button>
        <button type="button" className="ghost wide" onClick={() => onExit("title")}>回到標題</button>
      </div>
    </div>
  );
}

function lessons(g, me) {
  const out = [];
  const lands = ownedBy(g, me);
  const pairs = lands.filter((t) => hasPair(g, t)).length / 2;
  if (me.cash < 0) out.push("你以負債收場。遊戲裡每圈的利息是一成，現實中的信用卡循環利率最高可以到 15%。");
  else if (me.cash > score(g, me) * 0.5) out.push("你的財產超過一半是現金。它很安全，但不會長大，試著早一點換成資產。");
  if (pairs > 0) out.push(`你湊齊了 ${pairs} 組地，過路費加倍。專注經營少數幾個地方，比到處買更有效。`);
  else if (lands.length) out.push("你沒有湊到同一組的兩塊地。下次可以用遙控骰子補上缺的那一塊。");
  else out.push("你沒有留下任何土地。前兩圈是買地最便宜的時機。");
  if (stockValue(g, me) > 0) out.push(`股價從 10 走到 ${g.price.toFixed(1)}。分批買進，比猜最高點和最低點輕鬆。`);
  if (me.heart >= 10) out.push(`幸福幫你多拿了 ${me.heart * HEART} 分。人生的分數，不只看存款。`);
  else out.push("你的幸福有點少。約會和準時下班，也算是一種投資。");
  return out;
}
