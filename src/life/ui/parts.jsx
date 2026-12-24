import { useState } from "react";
import Icon from "./Icon";
import { money } from "../engine/util";

export function Stepper({ label, note, value, max = 3, onChange, canAdd = true }) {
  return (
    <div className="step">
      <div className="step-text"><b>{label}</b>{note && <small>{note}</small>}</div>
      <div className="step-ctl">
        <button type="button" aria-label={`減少${label}`} disabled={value <= 0} onClick={() => onChange(value - 1)}><Icon name="minus" size={18} /></button>
        <span className="pips" role="img" aria-label={`${value} 點`}>{Array.from({ length: max }, (_, i) => <i key={i} className={i < value ? "on" : ""} />)}</span>
        <button type="button" aria-label={`增加${label}`} disabled={value >= max || !canAdd} onClick={() => onChange(value + 1)}><Icon name="plus" size={18} /></button>
      </div>
    </div>
  );
}

export function Segments({ label, options, value, onChange }) {
  return (
    <div className={`segs n${options.length}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} disabled={Boolean(o.blocked)} onClick={() => onChange(o.value)}>
          <b>{o.name}</b>{(o.blocked || o.note) && <small>{o.blocked || o.note}</small>}
        </button>
      ))}
    </div>
  );
}

export function Meter({ name, icon, value, bad, plain }) {
  const v = Math.round(value);
  const level = plain ? "ok" : bad ? (v > 70 ? "low" : v > 50 ? "mid" : "ok") : v < 30 ? "low" : v < 50 ? "mid" : "ok";
  return (
    <div className={`meter ${level}`}>
      <span><Icon name={icon} size={16} />{name}</span><b>{v}</b>
      <i><i style={{ width: `${v}%` }} /></i>
    </div>
  );
}

export const Card = ({ title, aside, children, className = "" }) => (
  <section className={`box ${className}`}>
    {title && <header><h3>{title}</h3>{aside && <span>{aside}</span>}</header>}
    {children}
  </section>
);

export function Rows({ items }) {
  return <dl className="rows">{items.filter(Boolean).map(([k, v, tone]) => <div key={k}><dt>{k}</dt><dd className={tone}>{typeof v === "number" ? money(v) : v}</dd></div>)}</dl>;
}

export function Fold({ title, aside, open = false, children }) {
  const [show, setShow] = useState(open);
  return (
    <section className="box fold">
      <button type="button" className="fold-head" aria-expanded={show} onClick={() => setShow(!show)}><b>{title}</b><span>{aside}</span><Icon name={show ? "minus" : "plus"} size={18} /></button>
      {show && <div className="fold-body">{children}</div>}
    </section>
  );
}

/** 淨值折線圖：可以同時畫幾條線，按住或移動時顯示該季數字。 */
export function LineChart({ data, lines, height = 150, label }) {
  const [at, setAt] = useState(null);
  if (data.length < 2) return <p className="muted">過完兩季之後，這裡會出現你的淨值曲線。</p>;
  const w = 340;
  const values = data.flatMap((d) => lines.map((l) => d[l.key]));
  const hi = Math.max(0, ...values);
  const lo = Math.min(0, ...values);
  const span = hi - lo || 1;
  const x = (i) => (i / (data.length - 1)) * w;
  const y = (v) => 8 + (1 - (v - lo) / span) * (height - 26);
  const cur = data[at ?? data.length - 1];
  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - box.left) / box.width) * (data.length - 1)))));
  };
  return (
    <figure className="chart">
      <figcaption>{lines.map((l) => <span key={l.key}><i style={{ background: l.color }} />{l.name} <b>{money(cur[l.key])}</b></span>)}<em>{ageLabel(cur.q)}</em></figcaption>
      <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)}>
        <path d={`M0 ${y(0)}H${w}`} className="axis" />
        {lines.map((l) => <path key={l.key} d={data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d[l.key]).toFixed(1)}`).join("")} fill="none" stroke={l.color} strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round" />)}
        {at !== null && <path d={`M${x(at)} 4V${height - 16}`} className="cursor" />}
        {lines.map((l) => <circle key={l.key} cx={x(at ?? data.length - 1)} cy={y(cur[l.key])} r="4" fill={l.color} className="dot" />)}
        <text x="0" y={height - 3}>{ageLabel(data[0].q)}</text><text x={w} y={height - 3} textAnchor="end">{ageLabel(data.at(-1).q)}</text>
      </svg>
    </figure>
  );
}
const ageLabel = (q) => `${22 + Math.floor(q / 4)} 歲`;

export function Radar({ axes, names }) {
  const keys = Object.keys(names);
  const p = (i, r) => { const a = (Math.PI * 2 * i) / keys.length - Math.PI / 2; return [130 + Math.cos(a) * r, 112 + Math.sin(a) * r]; };
  const ring = (r) => keys.map((_, i) => p(i, r).map((n) => n.toFixed(1)).join(",")).join(" ");
  return (
    <svg className="radar" viewBox="0 0 260 226" role="img" aria-label={keys.map((k) => `${names[k]} ${axes[k]}`).join("、")}>
      {[25, 50, 75].map((r) => <polygon key={r} points={ring(r)} className="ring" />)}
      <polygon points={keys.map((k, i) => p(i, Math.max(4, axes[k] * 0.75)).join(",")).join(" ")} className="area" />
      {keys.map((k, i) => { const [x, y] = p(i, 93); return <g key={k}><text x={x} y={y} textAnchor="middle">{names[k]}</text><text x={x} y={y + 16} textAnchor="middle" className="num">{axes[k]}</text></g>; })}
    </svg>
  );
}
