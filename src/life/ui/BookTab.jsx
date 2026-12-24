import { useState } from "react";
import { Card, Segments } from "./parts";
import Icon from "./Icon";
import { useLife } from "./useLife";
import { ACHIEVEMENTS } from "../data/achievements";
import { ENDINGS } from "../data/endings";
import { GLOSSARY, GROUPS } from "../data/glossary";
import { ageAt } from "../engine/time";

export default function BookTab({ s }) {
  const [view, setView] = useState("log");
  const { book, abandon } = useLife();
  const [sure, setSure] = useState(false);
  return (
    <>
      <Segments label="圖鑑分類" value={view} onChange={setView} options={[{ value: "log", name: "日記" }, { value: "terms", name: "名詞" }, { value: "ach", name: "成就" }, { value: "ends", name: "結局" }]} />
      {view === "log" && <Card title="人生日記"><Diary log={s.log} /></Card>}
      {view === "terms" && Object.entries(GROUPS).map(([g, name]) => {
        const list = Object.entries(GLOSSARY).filter(([, t]) => t.group === g);
        const known = list.filter(([k]) => book.terms.includes(k));
        return (
          <Card key={g} title={name} aside={`${known.length}／${list.length}`}>
            {known.map(([k, t]) => <details key={k} className="entry"><summary>{t.name}</summary><p>{t.text}{t.link && <> <a href={t.link} target="_blank" rel="noopener noreferrer">官方網站</a></>}</p></details>)}
            {known.length < list.length && <p className="muted">還有 {list.length - known.length} 個，會在故事裡遇到。</p>}
          </Card>
        );
      })}
      {view === "ach" && <Card title="成就" aside={`${book.ach.length}／${ACHIEVEMENTS.length}`}><ul className="medals">{ACHIEVEMENTS.map((a) => { const got = book.ach.includes(a.id); return <li key={a.id} className={got ? "got" : ""}><Icon name={got ? "trophy" : "lock"} size={20} /><span><b>{a.name}</b><small>{a.note}</small></span></li>; })}</ul></Card>}
      {view === "ends" && <Card title="結局" aside={`${book.endings.length}／${ENDINGS.length}`}><ul className="medals">{ENDINGS.map((e) => { const got = book.endings.includes(e.id); return <li key={e.id} className={got ? "got" : ""}><Icon name={got ? "book" : "lock"} size={20} /><span><b>{got ? e.title : "？？？"}</b><small>{got ? e.tagline : "還沒走過的人生"}</small></span></li>; })}</ul></Card>}
      <Card title="這一局">
        <p className="muted">進度會自動存在這台裝置的瀏覽器裡。</p>
        {!sure ? <button type="button" className="ghost wide" onClick={() => setSure(true)}>放棄這段人生</button>
          : <div className="pair"><button type="button" className="ghost" onClick={() => setSure(false)}>繼續玩</button><button type="button" className="danger" onClick={abandon}>確定放棄</button></div>}
      </Card>
    </>
  );
}

function Year({ items }) {
  const small = items.filter((l) => l.tone === "small");
  return (
    <div>
      {items.filter((l) => l.tone !== "small").map((l, i) => <p key={i} className={`t-${l.tone}`}>{l.text}</p>)}
      {small.length > 0 && <details><summary>{small.length} 個選擇</summary>{small.map((l, i) => <p key={i}>{l.text}</p>)}</details>}
    </div>
  );
}

export function Diary({ log }) {
  const groups = Object.entries(Object.groupBy ? Object.groupBy(log, (l) => ageAt(l.q)) : log.reduce((o, l) => { (o[ageAt(l.q)] ??= []).push(l); return o; }, {}));
  return <ol className="diary">{groups.reverse().map(([age, items]) => <li key={age}><b>{age} 歲</b><Year items={items} /></li>)}</ol>;
}
