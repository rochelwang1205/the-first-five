import { useState } from "react";
import { Card, Fold, LineChart, Rows, Segments } from "./parts";
import { ASSETS, INSURANCE, RATES } from "../engine/params";
import { addLoan, buyAsset, cardLimit, creditRoom, homeValue, investValue, liquid, loanDue, loanRate, netWorth, pensionValue, repay, sellAsset } from "../engine/finance";
import { ageAt } from "../engine/time";
import { money, pct, scaled, signed, sum } from "../engine/util";

const COLORS = { cash: "#FFCC33", invest: "#6666ff", home: "#6AE5DF", debt: "#ff8a80" };
const STEPS = [10000, 50000, 200000];

export default function MoneyTab({ s, act }) {
  const parts = [["cash", "現金存款", liquid(s)], ["invest", "投資", investValue(s)], ["home", "房子", homeValue(s)]].filter(([, , v]) => v > 0);
  const total = Math.max(1, sum(parts.map(([, , v]) => v)));
  const debt = s.card + sum(s.loans.map((l) => l.left));
  const wsum = sum(Object.values(s.budget.alloc)) || 1;
  const depositRate = s.eco.policy + RATES.depositSpread;
  const maxPlan = Math.max(30000, Math.ceil((s.job?.salary ?? 30000) * 0.7 / 1000) * 1000, s.budget.invest);
  return (
    <>
      <Card title="淨值" aside={<b>{money(netWorth(s))}</b>}>
        <div className="stack" aria-hidden="true">{parts.map(([k, , v]) => <i key={k} style={{ width: `${(v / total) * 100}%`, background: COLORS[k] }} />)}</div>
        <Rows items={[...parts.map(([k, n, v]) => [<><i className="dot" style={{ background: COLORS[k] }} />{n}</>, v]), debt > 0 && ["負債", -debt, "bad"], ["勞退專戶（60 歲後可領）", pensionValue(s)]]} />
        <LineChart data={s.hist} label="歷年淨值與投資" lines={[{ key: "net", name: "淨值", color: "#6666ff" }, { key: "invest", name: "投資", color: "#22b8b0" }]} />
      </Card>

      <Card title="每月自動投資" aside={<b>{money(s.budget.invest)}</b>}>
        <input id="life-invest" type="range" min={0} max={maxPlan} step={1000} value={s.budget.invest} aria-label="每月投資金額" onChange={(e) => act((d) => { d.budget.invest = Number(e.target.value); })} />
        <p className="muted">現金不足半個月開銷，或有信用卡循環時，會自動暫停。</p>
        {Object.entries(ASSETS).map(([k, a]) => (
          <div className="alloc" key={k}>
            <label htmlFor={`life-alloc-${k}`}>{a.short}</label>
            <input id={`life-alloc-${k}`} type="range" min={0} max={100} step={10} value={s.budget.alloc[k]} onChange={(e) => act((d) => { d.budget.alloc[k] = Number(e.target.value); })} />
            <b>{Math.round((s.budget.alloc[k] / wsum) * 100)}%</b>
          </div>
        ))}
      </Card>

      <h3 className="group">投資</h3>
      {Object.entries(ASSETS).map(([k, a]) => {
        const h = s.inv[k];
        const gain = h.value - h.cost;
        return (
          <Fold key={k} title={a.name} aside={h.value > 0 ? <>{money(h.value)} <em className={gain >= 0 ? "good" : "bad"}>{signed(gain)}</em></> : "未持有"}>
            <p className="muted">{a.note}。風險 {a.risk}／5，上一季 {pct(s.eco.ret[k])}。</p>
            <Amounts label="買進" max={s.cash} s={s} onPick={(v) => act((d) => { buyAsset(d, k, v); })} />
            {h.value > 0 && <Amounts label="賣出" max={h.value} s={s} onPick={(v) => act((d) => { sellAsset(d, k, v); })} />}
          </Fold>
        );
      })}

      <h3 className="group">存款與負債</h3>
      <Fold title="定存" aside={money(s.deposit)}>
        <p className="muted">目前利率約 {pct(depositRate, 2)}。需要用錢時會自動解約。</p>
        <Amounts label="存入" max={s.cash} s={s} onPick={(v) => act((d) => { const x = Math.min(v, d.cash); d.cash -= x; d.deposit += x; })} />
        {s.deposit > 0 && <Amounts label="領出" max={s.deposit} s={s} onPick={(v) => act((d) => { const x = Math.min(v, d.deposit); d.deposit -= x; d.cash += x; })} />}
      </Fold>
      {s.card > 0 && (
        <Fold open title="信用卡循環" aside={<b className="bad">{money(s.card)}</b>}>
          <p className="muted">年利率 15%，每月利息約 {money((s.card * RATES.card) / 12)}。額度上限約 {money(cardLimit(s))}。</p>
          <Amounts label="還款" max={Math.min(s.cash, s.card)} s={s} onPick={(v) => act((d) => { repay(d, "card", v); })} />
        </Fold>
      )}
      {s.loans.map((l) => (
        <Fold key={l.id} title={l.name} aside={money(l.left)}>
          <Rows items={[["利率", pct(loanRate(s, l), 3)], ["每月應繳", loanDue(s, l)], l.grace > 0 && ["寬限期剩餘", `${l.grace} 個月`], l.type === "student" && s.q < l.start && ["開始還款", `${ageAt(l.start)} 歲`]]} />
          <Amounts label="提前還款" max={Math.min(s.cash, l.left)} s={s} onPick={(v) => act((d) => { repay(d, l.id, v); })} />
          {l.type === "student" && s.job && s.job.salary < 50000 && s.q >= l.start && !(l.pausedUntil > s.q) && (l.pauses ?? 0) < 12 && (
            <button type="button" className="ghost small" onClick={() => act((d) => { const x = d.loans.find((y) => y.id === l.id); x.pausedUntil = d.q + 4; x.pauses = (x.pauses ?? 0) + 1; })}>申請緩繳本金一年（月薪未達 5 萬元）</button>
          )}
          {l.pausedUntil > s.q && <p className="muted">緩繳中，還有 {l.pausedUntil - s.q} 季。</p>}
        </Fold>
      ))}
      <Fold title="申請信用貸款" aside={`最多 ${money(creditRoom(s))}`}>
        <p className="muted">年利率約 7.5%，分五年還。適合用來整合利率更高的債務。</p>
        <Amounts label="借" only s={s} max={creditRoom(s)} onPick={(v) => act((d) => { const x = Math.min(v, creditRoom(d)); addLoan(d, { type: "personal", name: "信用貸款", amount: x, rate: RATES.personal, months: 60 }); d.cash += x; })} />
      </Fold>

      <Card title="勞退自提">
        <Segments label="自提比例" value={s.budget.pension} onChange={(v) => act((d) => { d.budget.pension = v; })} options={[0, 3, 6].map((value) => ({ value, name: `${value}%` }))} />
        <p className="muted">自提的錢不計入薪資課稅，但 60 歲後才能領。</p>
      </Card>
      <Card title="保險">
        {Object.entries(INSURANCE).map(([k, i]) => (
          <label className="switch" key={k} htmlFor={`life-ins-${k}`}>
            <span><b>{i.name}</b><small>{i.note}。每月 {money(scaled(s, i.cost * (1 + Math.max(0, ageAt(s.q) - 30) * 0.04)))}</small></span>
            <input id={`life-ins-${k}`} type="checkbox" checked={s.insurance[k]} onChange={(e) => act((d) => { d.insurance[k] = e.target.checked; })} />
          </label>
        ))}
      </Card>
      <Card title="累計"><Rows items={[["薪資與其他收入", s.total.income + s.total.bonus], ["投資損益", s.total.gain, s.total.gain < 0 ? "bad" : "good"], ["所得稅", -s.total.tax], ["貸款與卡費利息", -s.total.interest], ["交易費用", -s.total.fees]]} /></Card>
    </>
  );
}

function Amounts({ label, max, onPick, s, only }) {
  const [last, setLast] = useState(null);
  const pick = (v) => { onPick(v); setLast(v); };
  if (max < 1) return <p className="muted">{only ? "目前沒有額度。" : `${label}：手上沒有可用的現金。`}</p>;
  const steps = STEPS.map((v) => scaled(s, v)).filter((v) => v < max);
  return (
    <div className="amounts">
      <span>{label}</span>
      {steps.map((v) => <button key={v} type="button" onClick={() => pick(v)}>{money(v)}</button>)}
      {!only && <button type="button" onClick={() => pick(max / 2)}>一半</button>}
      {!only && <button type="button" onClick={() => pick(max)}>全部</button>}
      <small aria-live="polite">{last !== null && `已${label} ${money(last)}`}</small>
    </div>
  );
}
