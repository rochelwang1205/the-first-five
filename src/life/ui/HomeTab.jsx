import { useState } from "react";
import { Card, Rows, Segments } from "./parts";
import { CITIES, HOMES, LIVING, UNITS } from "../engine/params";
import { homeValue, rentOf, subsidyOf } from "../engine/finance";
import { buyHome, canLiveIn, housePrice, mortgageOffer, moveTo, movingCost, saleQuote, sellHome } from "../engine/housing";
import { money, pct, scaled, signed } from "../engine/util";
import { pay } from "../engine/finance";

export default function HomeTab({ s, act }) {
  const own = s.home.own;
  return (
    <>
      <Card title={own ? `${CITIES[own.city].name}的${UNITS[own.unit].name}` : `${CITIES[s.home.city].name}・${HOMES[s.home.type].name}`}>
        {own ? <Rows items={[["現在市價", homeValue(s)], ["買進價格", own.paid], ["坪數", `${own.ping} 坪`], ["房價變化", signed(homeValue(s) - own.paid), homeValue(s) >= own.paid ? "good" : "bad"]]} />
          : <Rows items={[["每月房租", rentOf(s) || "不用付"], subsidyOf(s) > 0 && ["租金補貼", subsidyOf(s), "good"]]} />}
      </Card>
      {!own && <Rent s={s} act={act} />}
      {own ? <Sell s={s} act={act} /> : <Buy s={s} act={act} />}
      <Vehicle s={s} act={act} />
    </>
  );
}

function Rent({ s, act }) {
  const [city, setCity] = useState(s.home.city);
  const stuck = s.flags.whv ? "人在國外" : null;
  return (
    <Card title="搬家">
      <Cities value={city} onPick={setCity} />
      <div className="list">
        {["parents", "share", "studio", "apt"].map((type) => {
          const probe = { ...s, home: { ...s.home, city } };
          const here = s.home.type === type && s.home.city === city;
          const blocked = stuck ?? canLiveIn(probe, type);
          const rent = type === "parents" ? 0 : Math.round((CITIES[city].rent[type] * s.eco.cpi) / 100) * 100;
          return (
            <div className="quest" key={type}>
              <div><b>{HOMES[type].name}</b><small>{here ? "現在住在這裡" : blocked ?? (rent ? `月租 ${money(rent)}，搬家與押金 ${money(movingCost(probe, type))}` : `不用房租，搬家 ${money(movingCost(probe, type))}`)}</small></div>
              <button type="button" className="ghost small" disabled={here || Boolean(blocked)} onClick={() => act((d) => { moveTo(d, type, city); })}>{here ? "住在這" : "搬去"}</button>
            </div>
          );
        })}
      </div>
      {city !== s.home.city && s.job && <p className="muted">換城市時，月薪會依當地行情調整。</p>}
    </Card>
  );
}

function Buy({ s, act }) {
  const [city, setCity] = useState(s.home.city);
  const [unit, setUnit] = useState("two");
  const [kind, setKind] = useState("youth");
  const o = mortgageOffer(s, city, unit, kind);
  return (
    <Card title="買房試算" aside={<b>{money(o.price)}</b>}>
      <Cities value={city} onPick={setCity} />
      <Segments label="房型" value={unit} onChange={setUnit} options={Object.entries(UNITS).map(([value, u]) => ({ value, name: u.name, note: `${u.ping} 坪・${money(housePrice(s, city, value))}` }))} />
      <Segments label="貸款" value={kind} onChange={setKind} options={[{ value: "youth", name: "青安貸款", note: "40 年，寬限 5 年" }, { value: "normal", name: "一般房貸", note: "30 年，寬限 2 年" }]} />
      <Rows items={[["頭期款", o.down], ["交易成本", o.closing], ["貸款金額", o.amount], ["利率", pct(o.rate, 3)], ["寬限期內月付", o.interestOnly], ["寬限期後月付", o.monthly, "strong"]]} />
      {o.reasons.length > 0 && <ul className="needs">{o.reasons.map((r) => <li key={r}>{r}</li>)}</ul>}
      <button type="button" className="primary wide" disabled={!o.ok} onClick={() => act((d) => {
        buyHome(d, city, unit, kind);
        d.log.push({ q: d.q, text: `在${CITIES[city].name}買下${UNITS[unit].name}，總價 ${money(o.price)}。`, tone: "good" });
      })}>買下這間房子</button>
      <p className="muted">青安方案原定辦到 2029 年 7 月，遊戲假設之後延續同樣條件。</p>
    </Card>
  );
}

function Sell({ s, act }) {
  const [sure, setSure] = useState(false);
  const q = saleQuote(s);
  return (
    <Card title="賣房試算">
      <Rows items={[["成交價", q.price], ["仲介費 4%", -q.agent], ["房地合一稅", -q.tax], ["還清房貸", -q.loan], ["實拿", q.net, q.net < 0 ? "bad" : "strong"]]} />
      <p className="muted">持有 {q.years.toFixed(1)} 年。自住滿六年，獲利 400 萬元以內免房地合一稅，提早賣稅率較高。</p>
      {!sure ? <button type="button" className="ghost wide" onClick={() => setSure(true)}>賣掉房子</button>
        : <div className="pair"><button type="button" className="ghost" onClick={() => setSure(false)}>再想想</button><button type="button" className="primary" onClick={() => act((d) => { const r = sellHome(d, d.kids.length || d.partner ? "apt" : "studio"); d.log.push({ q: d.q, text: `賣掉房子，實拿 ${money(r.net)}。`, tone: "life" }); })}>確定賣出</button></div>}
    </Card>
  );
}

function Vehicle({ s, act }) {
  const worth = { transit: 0, scooter: 25000, car: 260000 };
  const change = (to) => act((d) => {
    d.cash += scaled(d, worth[d.vehicle]);
    pay(d, scaled(d, LIVING.transport[to].price ?? 0));
    d.vehicle = to;
  });
  return (
    <Card title="交通">
      {Object.entries(LIVING.transport).map(([k, v]) => (
        <div className="quest" key={k}>
          <div><b>{v.name}</b><small>每月約 {money(scaled(s, v.cost))}{v.price && k !== s.vehicle ? `，購入 ${money(scaled(s, v.price))}` : ""}</small></div>
          <button type="button" className="ghost small" disabled={k === s.vehicle || scaled(s, v.price ?? 0) > s.cash + s.deposit + scaled(s, worth[s.vehicle])} onClick={() => change(k)}>{k === s.vehicle ? "使用中" : "更換"}</button>
        </div>
      ))}
    </Card>
  );
}

const Cities = ({ value, onPick }) => <div className="cities">{Object.entries(CITIES).map(([k, c]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onPick(k)}>{c.name}</button>)}</div>;
