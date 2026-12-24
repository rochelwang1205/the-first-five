import { useState } from "react";
import Icon from "./Icon";
import Scene from "./Scene";
import { Card, LineChart, Radar, Rows } from "./parts";
import { Diary } from "./BookTab";
import { useLife } from "./useLife";
import { ENDINGS } from "../data/endings";
import { ACHIEVEMENTS } from "../data/achievements";
import { BACKGROUNDS, TRAITS } from "../data/backgrounds";
import { AXES } from "../engine/endings";
import { money } from "../engine/util";

export default function Ending({ s }) {
  const go = useLife((x) => x.go);
  const [copied, setCopied] = useState("");
  const e = s.ending;
  const main = ENDINGS.find((x) => x.id === e.id);
  const { compare: c, future: f } = e;
  const text = `我在《22 到 40》活成了「${main.title}」\n${Object.entries(AXES).map(([k, n]) => `${n} ${e.axes[k]}`).join("・")}\n總分 ${e.total}，四十歲淨值 ${money(e.net)}\n${main.tagline}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied("已複製"); } catch { setCopied("無法自動複製，請長按上面的文字"); }
  };
  return (
    <div className="ending">
      <div className="ending-hero"><Scene s={s} /><div><p>{s.name}，四十歲</p><h1>{main.title}</h1><p>{main.tagline}</p></div></div>
      <div className="ending-body">
        <p className="story">{main.text}</p>
        {e.also.length > 0 && <p className="also">你也是：{e.also.map((id) => ENDINGS.find((x) => x.id === id).title).join("、")}</p>}
        <Card title="五個面向" aside={<b>{e.total} 分</b>}><Radar axes={e.axes} names={AXES} /></Card>
        {e.chapters.map((x) => <section className="chapter" key={x.title}><h2>{x.title}</h2><p>{x.text}</p></section>)}
        <Card title="十八年的淨值" aside={<b>{money(e.net)}</b>}><LineChart data={s.hist} height={180} label="十八年的淨值" lines={[{ key: "net", name: "淨值", color: "#6666ff" }, { key: "debt", name: "負債", color: "#ff8a80" }]} /></Card>
        <Card title="錢去了哪裡">
          <Rows items={[["總收入", c.income], ["其中年終與獎金", c.bonus], ["所得稅", -c.tax], ["貸款利息", -(c.interest - c.card)], c.card > 0 && ["信用卡循環利息", -c.card, "bad"], ["投資損益", c.gain, c.gain < 0 ? "bad" : "good"]]} />
          {c.invest > 10000 && <p className="muted">你的投資現在值 {money(c.invest)}。同樣的錢如果都放定存，會是 {money(c.deposit)}。</p>}
        </Card>
        <Card title="如果這樣走到 65 歲">
          <p>以 2027 年的物價計算，退休後每月大約有 <b>{money(f.monthly)}</b> 可用，現在的生活每月花 <b>{money(f.spend)}</b>。</p>
          <p className="muted">假設投資的實質年報酬 3.5%、勞退 2%，並維持每月自動投資。退休後每年提領投資的 4%，勞退和半年生活費以外的現金分二十年用。現金假設只跟得上物價。未計入勞保年金與房子，實際結果會不同。</p>
        </Card>
        <Card title="人生日記"><Diary log={s.log} /></Card>
        <Card title="這一局的成就" aside={`${s.ach.length} 個`}><ul className="medals">{ACHIEVEMENTS.filter((a) => s.ach.includes(a.id)).map((a) => <li key={a.id} className="got"><Icon name="trophy" size={20} /><span><b>{a.name}</b><small>{a.note}</small></span></li>)}</ul></Card>
        <Card title="分享"><pre className="share">{text}</pre><button type="button" className="ghost wide" onClick={copy}>複製文字</button><p className="muted" aria-live="polite">{copied}</p></Card>
        <p className="muted">起點：{BACKGROUNDS[s.bg].name}、{TRAITS[s.trait].name}</p>
        <button type="button" className="primary wide" onClick={() => go("create")}>再活一次<Icon name="next" /></button>
        <button type="button" className="ghost wide" onClick={() => go("title")}>回到標題</button>
      </div>
    </div>
  );
}
