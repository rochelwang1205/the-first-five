import { useState } from "react";
import Icon from "../ui/Icon";
import Portrait from "../ui/Person";
import { TALENTS } from "./data";
import { useBoard } from "./useBoard";

export default function BoardNew({ onStart, onBack }) {
  const { begin, game } = useBoard();
  const [form, setForm] = useState({ name: "", look: 0, talent: "saver", rounds: 18 });
  const set = (patch) => setForm({ ...form, ...patch });
  const start = () => { begin({ ...form, name: form.name.trim() || "小五", seed: Math.floor(Math.random() * 2 ** 31) }); onStart(); };
  return (
    <div className="create">
      <header className="bar"><button type="button" className="icon" aria-label="返回" onClick={onBack}><Icon name="back" /></button><h1>大富翁模式</h1></header>
      <div className="create-body">
        <p>擲骰子、買地、收過路費，還要小心命運卡。四十歲時，財產加上幸福最高的人獲勝。</p>
        <section>
          <label htmlFor="board-name">名字</label>
          <input id="board-name" value={form.name} maxLength={5} placeholder="小五" autoComplete="off" onChange={(e) => set({ name: e.target.value })} />
          <div className="looks" role="group" aria-label="外型">{["短髮", "鮑伯頭", "長髮", "捲髮"].map((n, i) => <button key={n} type="button" aria-pressed={form.look === i} aria-label={n} onClick={() => set({ look: i })}><Portrait who="me" look={i} size={64} /></button>)}</div>
        </section>
        <section><h2>天賦</h2><div className="choices">{Object.entries(TALENTS).map(([id, t]) => <button key={id} type="button" aria-pressed={form.talent === id} onClick={() => set({ talent: id })}><b>{t.name}</b><small>{t.note}</small></button>)}</div></section>
        <section><h2>長度</h2><div className="choices">{[[18, "短局", "18 回合，一回合一歲"], [36, "長局", "36 回合，更有機會蓋滿大樓"]].map(([n, name, note]) => <button key={n} type="button" aria-pressed={form.rounds === n} onClick={() => set({ rounds: n })}><b>{name}</b><small>{note}</small></button>)}</div></section>
      </div>
      <div className="dock">{game && game.phase !== "end" && <p className="muted">會取代進行到一半的那一局。</p>}<button type="button" className="primary" onClick={start}>開始擲骰<Icon name="next" /></button></div>
    </div>
  );
}
