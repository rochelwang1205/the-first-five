import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import Portrait from "./Person";
import { useLife } from "./useLife";
import { choiceInfo, choicesOf, fill, resolveChoice } from "../engine/story";
import { closeReport, continueStory } from "../engine/turn";
import { CATEGORIES, EVENT_BY_ID } from "../data/events";
import { ACHIEVEMENTS } from "../data/achievements";
import { GLOSSARY } from "../data/glossary";
import { REGIMES } from "../engine/economy";
import { ageAt, labelAt } from "../engine/time";
import { money, signed } from "../engine/util";

function Sheet({ children, label, tone = "", k }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.scrollTo?.(0, 0); ref.current?.focus({ preventScroll: true }); }, [k]);
  return <div className="veil"><div className={`sheet ${tone}`} role="dialog" aria-modal="true" aria-label={label} ref={ref} tabIndex={-1}>{children}</div></div>;
}

const EVENT_ICON = { family: "family", friend: "friend", life: "mood" };

export function EventSheet({ s }) {
  const act = useLife((x) => x.act);
  const event = EVENT_BY_ID[s.current.id];
  const { outcome, title, text } = s.current;
  const partnerScene = event.cat === "love" && s.partner;
  const who = event.who ?? (partnerScene ? s.partner.id : null);

  return (
    <Sheet label={title} tone={`cat-${event.cat}`} k={`${s.q}-${event.id}-${Boolean(outcome)}`}>
      <div className="event-head">
        <span className="tag"><Icon name={EVENT_ICON[event.cat] ?? event.cat} size={16} />{CATEGORIES[event.cat]}</span>
        <small>{labelAt(s.q)}・{ageAt(s.q)} 歲</small>
        {who && <Portrait who={who} size={64} face={outcome ? "happy" : "calm"} />}
        <h2>{title}</h2>
      </div>
      {!outcome ? (
        <>
          <p className="story">{text}</p>
          <div className="options">
            {choicesOf(s, event).map((choice, i) => {
              const info = choiceInfo(s, choice);
              return (
                <button key={i} type="button" disabled={Boolean(info.blocked)} onClick={() => act((d) => resolveChoice(d, i))}>
                  <span>{fill(s, choice.t)}</span>
                  {info.blocked ? <small className="lock"><Icon name="lock" size={14} />{info.blocked}</small>
                    : info.cost > 0 && <small className={info.credit ? "warn" : ""}>{money(info.cost)}{info.credit && "，會動用信用卡"}</small>}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <p className="picked">{outcome.choice}</p>
          <p className="story">{outcome.text}</p>
          {outcome.chips.length > 0 && <ul className="chips">{outcome.chips.map((c, i) => <li key={i} className={c.good ? "good" : "bad"}>{c.label} <b>{c.value}</b></li>)}</ul>}
          {outcome.term && <Term id={outcome.term} />}
          <button type="button" className="primary wide" onClick={() => act(continueStory)}>繼續<Icon name="next" /></button>
        </>
      )}
    </Sheet>
  );
}

export function Term({ id }) {
  const [open, setOpen] = useState(false);
  const t = GLOSSARY[id];
  if (!t) return null;
  return (
    <div className="term">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="wisdom" size={18} /><b>{t.name}</b><Icon name={open ? "minus" : "plus"} size={16} /></button>
      {open && <p>{t.text}{t.link && <> <a href={t.link} target="_blank" rel="noopener noreferrer">官方網站</a></>}</p>}
    </div>
  );
}

const NAMES = { health: "健康", mood: "心情", stress: "壓力", skill: "專業", network: "人脈", wisdom: "財商" };

export function ReportSheet({ s }) {
  const act = useLife((x) => x.act);
  const r = s.report;
  const inflow = r.income + r.bonus;
  const outflow = r.spend + Math.max(0, r.tax);
  const top = Math.max(inflow, outflow, 1);
  const change = r.net - r.netBefore;
  const moved = r.changes.filter((c) => c.value !== 0);
  return (
    <Sheet label="這一季的結算" tone="report" k={`r${r.q}`}>
      <div className="event-head">
        <span className="tag"><Icon name="money" size={16} />景氣{REGIMES[r.regime].name}</span><small>{ageAt(r.q)} 歲</small>
        <h2>{labelAt(r.q)}</h2>
      </div>
      <div className="flow">
        <div><span>收入</span><i style={{ width: `${(inflow / top) * 100}%` }} className="in" /><b>{money(inflow)}</b></div>
        <div><span>支出</span><i style={{ width: `${(outflow / top) * 100}%` }} className="out" /><b>{money(outflow)}</b></div>
      </div>
      <p className="net">淨值 <b>{money(r.net)}</b> <em className={change >= 0 ? "good" : "bad"}>{signed(change)}</em></p>
      <ul className="notes">
        {Math.abs(r.gain) >= 100 && <li className={r.gain > 0 ? "good" : "bad"}>投資{r.gain > 0 ? "漲了" : "跌了"} {money(Math.abs(r.gain))}</li>}
        {r.invested > 0 && <li>自動投資 {money(r.invested)}</li>}
        {r.cardInterest > 0 && <li className="bad">信用卡循環利息 {money(r.cardInterest)}</li>}
        {r.notes.map((n, i) => <li key={i} className={n.tone}>{n.text}</li>)}
      </ul>
      {moved.length > 0 && <ul className="chips">{moved.map((c) => <li key={c.key} className={(c.key === "stress" ? c.value < 0 : c.value > 0) ? "good" : "bad"}>{NAMES[c.key]} <b>{c.value > 0 ? "+" : "−"}{Math.abs(c.value)}</b></li>)}</ul>}
      {r.newAch?.map((id) => { const a = ACHIEVEMENTS.find((x) => x.id === id); return <p key={id} className="medal"><Icon name="trophy" /><span><b>{a.name}</b>{a.note}</span></p>; })}
      <p className="paper"><Icon name="news" size={18} />{r.news}</p>
      <button type="button" className="primary wide" onClick={() => act(closeReport)}>{s.q >= 72 ? "迎接四十歲" : "下一季"}<Icon name="next" /></button>
    </Sheet>
  );
}
