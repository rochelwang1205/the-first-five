import { useState } from "react";
import Icon from "./Icon";
import Portrait, { Figure } from "./Person";
import { LOOKS } from "./looks";
import { useLife } from "./useLife";
import { BACKGROUNDS, TRAITS } from "../data/backgrounds";
import { CAREERS, MAJORS } from "../data/careers";
import { ENDINGS } from "../data/endings";
import { ACHIEVEMENTS } from "../data/achievements";
import { CITIES } from "../engine/params";
import { ageAt } from "../engine/time";
import { Segments } from "./parts";
import { ageOf } from "../board/game";
import { useBoard } from "../board/useBoard";

export function Title({ exit }) {
  const { run, book, go } = useLife();
  const game = useBoard((x) => x.game);
  const playing = game && game.phase !== "end";
  const active = run && run.phase !== "end";
  return (
    <div className="title">
      <TitleArt />
      <div className="title-body">
        <h1>22 到 40</h1>
        <p>擲骰子走過十八年：買地、收過路費、翻命運卡，看誰的四十歲最精彩。</p>
        <div className="title-actions">
          {playing && <button type="button" className="primary" onClick={() => go("board")}>繼續大富翁（{ageOf(game)} 歲）<Icon name="next" /></button>}
          <button type="button" className={playing ? "ghost" : "primary"} onClick={() => go("board-new")}>{playing ? "重新開一局大富翁" : "玩大富翁模式"}</button>
        </div>
        <div className="title-actions">
          <p className="muted">喜歡慢慢規劃？人生模擬模式會一季一季算薪水、稅和房貸。</p>
          {active && <button type="button" className="ghost" onClick={() => go("play")}>繼續 {run.name} 的人生（{ageAt(run.q)} 歲）<Icon name="next" /></button>}
          {run?.phase === "end" && <button type="button" className="ghost" onClick={() => go("play")}>回顧 {run.name} 的四十歲<Icon name="next" /></button>}
          <button type="button" className="ghost" onClick={() => go("create")}>人生模擬模式</button>
        </div>
        {book.runs.length > 0 && (
          <section className="past">
            <h2>走過的人生</h2>
            <p>結局 {book.endings.length}／{ENDINGS.length}，成就 {book.ach.length}／{ACHIEVEMENTS.length}</p>
            <ul>{book.runs.slice(0, 5).map((r, i) => <li key={i}><b>{r.name}</b><span>{ENDINGS.find((e) => e.id === r.ending)?.title}</span><em>{r.total} 分</em></li>)}</ul>
          </section>
        )}
        <p className="fine">
          人生模擬的制度與金額以 2026 年 12 月查得的台灣規定為準，投資報酬與部分物價是遊戲假設；大富翁的金額都是遊戲設定。內容僅供教育用途，不構成投資建議。
          {exit && <> {exit}</>}
        </p>
      </div>
    </div>
  );
}

function TitleArt() {
  const ink = { stroke: "#3a3a4d", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" };
  return (
    <svg className="title-art" viewBox="0 0 480 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 0h480v330H0z" fill="#6666ff" />
      <circle cx="372" cy="84" r="46" fill="#FFCC33" {...ink} />
      <path d="M30 78c0-15 21-19 27-6 12-7 25 1 23 14H30zM214 54c0-12 17-15 22-5 10-5 20 1 18 11h-40z" fill="#fff" {...ink} />
      <path d="M0 214h52v-40h40v-26h34v50h30v-84l14-16 14 16v78h34v-44h44v58h36v-32h38v42h46v-24h40v32h58v106H0z" fill="#4a4ad9" />
      <path d="M62 188h8M78 188h8M104 164h8M104 180h8M168 130h8M168 146h8M168 162h8M232 170h8M250 170h8M232 188h8M308 192h8M400 206h8" stroke="#FFCC33" strokeWidth="5" />
      <path d="M0 300C70 296 92 262 168 262s96-46 170-46 82-40 142-44v158H0z" fill="#6AE5DF" {...ink} />
      <path d="M-6 330c90-4 120-36 190-40s110-40 170-46 90-30 134-36" fill="none" stroke="#fff" strokeWidth="26" />
      <path d="M8 326c84-6 114-34 180-38s110-40 168-46 86-28 128-34" fill="none" stroke="#3a3a4d" strokeWidth="2.500" strokeDasharray="12 12" />
      <g transform="translate(34 210)"><path d="M10 90V36" {...ink} strokeWidth="5" /><path d="M-14 14h44l12 12-12 12h-44z" fill="#fff" {...ink} /><text x="8" y="33" textAnchor="middle" fontSize="19" fontWeight="700" fill="#3a3a4d">22</text></g>
      <g transform="translate(424 116)"><path d="M10 82V34" {...ink} strokeWidth="5" /><path d="M-14 12h44l12 12-12 12h-44z" fill="#fff" {...ink} /><text x="8" y="31" textAnchor="middle" fontSize="19" fontWeight="700" fill="#3a3a4d">40</text></g>
      <Figure x={140} y={300} scale={1.12} {...LOOKS.me(0)} top="#fff" face="happy" arm="up" />
      <path d="M118 268c-10-24-2-38 10-40l4 38z" fill="#ff8a80" {...ink} />
      <Figure x={262} y={272} scale={0.8} {...LOOKS.yun} top="#ff8a80" face="happy" />
      <Figure x={344} y={240} scale={0.62} {...LOOKS.zhe} face="happy" arm="up" />
    </svg>
  );
}

const shuffle = (list) => list[Math.floor(Math.random() * list.length)];

export function Create() {
  const { begin, go, run } = useLife();
  const [form, setForm] = useState({ name: "", look: 0, bg: "loan", major: "business", trait: "careful", hometown: "taichung", city: "taichung" });
  const set = (patch) => setForm({ ...form, ...patch });
  const random = () => set({ look: Math.floor(Math.random() * 4), bg: shuffle(Object.keys(BACKGROUNDS)), major: shuffle(Object.keys(MAJORS)), trait: shuffle(Object.keys(TRAITS)), hometown: shuffle(Object.keys(CITIES)), city: shuffle(Object.keys(CITIES)) });
  const start = () => begin({ ...form, name: form.name.trim() || "小五", seed: Math.floor(Math.random() * 2 ** 31) });
  const job = CAREERS[MAJORS[form.major].start];

  return (
    <div className="create">
      <header className="bar"><button type="button" className="icon" aria-label="返回" onClick={() => go("title")}><Icon name="back" /></button><h1>你是誰</h1><button type="button" className="text" onClick={random}>隨機</button></header>
      <div className="create-body">
        <section>
          <label htmlFor="life-name">名字</label>
          <input id="life-name" value={form.name} maxLength={8} placeholder="小五" autoComplete="off" onChange={(e) => set({ name: e.target.value })} />
          <div className="looks" role="group" aria-label="外型">{[0, 1, 2, 3].map((i) => <button key={i} type="button" aria-pressed={form.look === i} aria-label={["短髮", "鮑伯頭", "長髮", "捲髮"][i]} onClick={() => set({ look: i })}><Portrait who="me" look={i} size={64} /></button>)}</div>
        </section>
        <section><h2>家裡</h2><Choices data={BACKGROUNDS} value={form.bg} onPick={(bg) => set({ bg })} /></section>
        <section><h2>大學念什麼</h2>
          <Segments label="科系" value={form.major} onChange={(major) => set({ major })} options={Object.entries(MAJORS).map(([value, m]) => ({ value, name: m.name, note: CAREERS[m.start].name }))} />
          <p className="muted">第一份工作：{job.levels[0].title}。{job.note}</p></section>
        <section><h2>個性</h2><Choices data={TRAITS} value={form.trait} onPick={(trait) => set({ trait })} /></section>
        <section><h2>老家</h2><CityPick value={form.hometown} onPick={(hometown) => set({ hometown })} />
          <h2>第一份工作在哪裡</h2><CityPick value={form.city} onPick={(city) => set({ city })} />
          <p className="muted">{form.city === form.hometown ? "在家鄉工作：可以先住爸媽家，省下房租。" : `離開家鄉：在${CITIES[form.city].name}租雅房，每月約 ${CITIES[form.city].rent.share.toLocaleString()} 元。`}</p></section>
      </div>
      <div className="dock">{run && run.phase !== "end" && <p className="muted">開始後，會取代 {run.name} 進行到一半的人生。</p>}<button type="button" className="primary" onClick={start}>開始人生<Icon name="next" /></button></div>
    </div>
  );
}

const Choices = ({ data, value, onPick }) => (
  <div className="choices">{Object.entries(data).map(([k, d]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onPick(k)}><b>{d.name}</b><small>{d.note}</small></button>)}</div>
);
const CityPick = ({ value, onPick }) => (
  <div className="cities">{Object.entries(CITIES).map(([k, c]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onPick(k)}>{c.name}</button>)}</div>
);
