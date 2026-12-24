import { useEffect, useRef, useState } from "react";
import { Head } from "../ui/Person";
import { LOOKS } from "../ui/looks";

// 每個人有自己的底色和外框形狀，縮小成棋子時也分得出來
const FRAME = {
  me: <circle r="35" />,
  zhe: <rect x="-33" y="-33" width="66" height="66" rx="11" />,
  yun: <path d="M0-39 34-19V19L0 39-34 19V-19z" />,
  lin: <path d="M0-41 41 0 0 41-41 0z" />,
};
const BASE = { me: "#bcd0ff", zhe: "#ffb800", yun: "#19c2b5", lin: "#b46be8" };

export function Face({ p, size, mood = "happy" }) {
  const look = p.id === "me" ? LOOKS.me(p.look) : LOOKS[p.id];
  return (
    <svg className="face-badge" width={size} height={size} viewBox="-43 -43 86 86" aria-hidden="true">
      <g fill={BASE[p.id]} stroke="#3a3a4d" strokeWidth="4" strokeLinejoin="round">{FRAME[p.id]}</g>
      <g transform="translate(0 5) scale(1.12)"><Head {...look} skin="#ffd9bd" face={mood} /></g>
    </svg>
  );
}

const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const TURN = { 1: "rotateX(0deg) rotateY(0deg)", 2: "rotateX(-90deg)", 3: "rotateY(-90deg)", 4: "rotateY(90deg)", 5: "rotateX(90deg)", 6: "rotateY(180deg)" };

/** 立體骰子。spin 改變時會重新翻滾，停在 value。 */
export function Die({ value, rolling, spin }) {
  return (
    <div className="die" role="img" aria-label={`骰子 ${value} 點`}>
      <div key={spin} className={rolling ? "cube rolling" : "cube"} style={{ "--end": TURN[value], transform: TURN[value] }}>
        {[1, 2, 3, 4, 5, 6].map((n) => <div key={n} className={`face f${n}`}>{Array.from({ length: 9 }, (_, i) => <i key={i} className={PIPS[n].includes(i) ? "on" : ""} />)}</div>)}
      </div>
    </div>
  );
}

/** 地上的房子，等級 1 到 3 越來越高。 */
export function Building({ level, color }) {
  const h = [0, 11, 17, 25][level];
  return (
    <svg className="building" key={level} width="22" height="30" viewBox="0 0 22 30" aria-hidden="true">
      {level === 0 ? <path d="M6 29V9l11 4-11 4" fill={color} stroke="#3a3a4d" strokeWidth="2" strokeLinejoin="round" /> : (
        <>
          <path d={level === 1 ? "M3 29V18l8-7 8 7v11z" : `M4 29V${29 - h}h14v${h}z`} fill={color} stroke="#3a3a4d" strokeWidth="2" strokeLinejoin="round" />
          {level > 1 && Array.from({ length: level * 2 }, (_, i) => <rect key={i} x={i % 2 ? 12 : 7} y={29 - h + 4 + Math.floor(i / 2) * 6} width="3" height="3" fill="#fff" />)}
          {level === 3 && <path d="M11 4V0" stroke="#3a3a4d" strokeWidth="2" />}
        </>
      )}
    </svg>
  );
}

/** 夜市小遊戲：指針左右跑，按下去看多接近中間。 */
export function Timing({ easy, onStop }) {
  const [spot, setSpot] = useState(null);
  const bar = useRef(null);
  const start = useRef(0);
  const period = easy ? 1500 : 1100;
  const where = () => { const t = ((performance.now() - start.current) % period) / period; return t < 0.5 ? t * 200 : (1 - t) * 200; };

  useEffect(() => {
    start.current = performance.now();
    if (spot !== null) return undefined;
    let id;
    const move = () => { if (bar.current) bar.current.style.left = `${where()}%`; id = requestAnimationFrame(move); };
    id = requestAnimationFrame(move);
    return () => cancelAnimationFrame(id);
  // 只在停下來時重新評估
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spot]);

  const stop = () => {
    if (spot !== null) return;
    const x = where();
    setSpot(x);
    setTimeout(() => onStop(Math.round(100 - Math.abs(x - 50) * 2)), 450);
  };
  return (
    <div className="timing">
      <div className="lane"><i className="ok" /><i className="best" /><b ref={bar} style={spot === null ? undefined : { left: `${spot}%` }} /></div>
      <button type="button" className="primary wide" onClick={stop}>停！</button>
    </div>
  );
}

const CONFETTI = ["#6666ff", "#ffcc33", "#6ae5df", "#ff8a80", "#fff"];
export const Confetti = () => <div className="confetti" aria-hidden="true">{Array.from({ length: 42 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: CONFETTI[i % 5], animationDelay: `${(i % 9) * 0.13}s`, animationDuration: `${1.8 + (i % 5) * 0.3}s` }} />)}</div>;

/** 四個人的分數走勢。 */
export function Race({ g }) {
  const all = g.history.flat();
  const hi = Math.max(...all);
  const lo = Math.min(0, ...all);
  const point = (v, i) => `${((i / (g.history.length - 1)) * 336 + 2).toFixed(1)} ${(142 - ((v - lo) / (hi - lo || 1)) * 134).toFixed(1)}`;
  return (
    <svg className="race" viewBox="0 0 340 166" role="img" aria-label="四個人的分數走勢">
      <path d={`M0 ${142 - ((0 - lo) / (hi - lo || 1)) * 134}H340`} stroke="var(--line)" strokeWidth="1.500" />
      {g.players.map((p, n) => <path key={p.id} d={`M${g.history.map((row, i) => point(row[n], i)).join("L")}`} fill="none" stroke={p.color} strokeWidth={p.human ? 5 : 3} strokeLinejoin="round" strokeLinecap="round" />)}
      <text x="0" y="163">22 歲</text><text x="340" y="163" textAnchor="end">40 歲</text>
    </svg>
  );
}
