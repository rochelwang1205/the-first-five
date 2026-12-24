import { Figure } from "./Person";
import { LOOKS } from "./looks";
import { seasonAt } from "../engine/time";
import { kidAge, livesTogether } from "../engine/finance";

const INK = "#3a3a4d";
const line = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" };

// 窗外的天際線，每座城市有一個認得出來的地標
const SKYLINES = {
  taipei: <><path d="M92 96V58l-4-3 5-3-4-3 5-3-3-3 5-3V28h3v12l5 3-3 3 5 3-4 3 5 3-4 3v38z" /><path d="M20 96V72h18v24M42 96V62h20v34M66 96V76h16v20M116 96V66h18v30M138 96V78h22v18" /></>,
  newtaipei: <><circle cx="110" cy="60" r="24" fill="none" stroke="currentColor" strokeWidth="4" /><path d="M110 36v48M86 60h48M93 43l34 34M127 43 93 77" stroke="currentColor" strokeWidth="2" /><path d="M108 60 96 96h28l-12-36zM16 96V70h20v26M40 96V58h22v38M66 96V74h14v22M140 96V72h20v24" /></>,
  taoyuan: <><path d="M58 38l40-8c6-1 10 3 5 6L64 46l-10 12-5 1 4-13-14-4 3-2z" /><path d="M20 96V78h40v18M66 96V70h26v26M98 96V60l10-6 10 6v36M124 96V80h36v16" /></>,
  hsinchu: <><path d="M18 96V74h44v22M24 74V60h8v14M38 74V54h8v20M66 96V66h40v30M110 96V76h50v20M118 76V62h7v14M134 76V56h7v20" /><path d="M86 66c-4-10 6-14 2-24" fill="none" stroke="currentColor" strokeWidth="3" /></>,
  taichung: <><path d="M62 96V54c6 8 10 8 14 0 4 8 10 8 14 0 4 8 10 8 14 0v42z" /><path d="M18 96V70h18v26M40 96V60h16v36M110 96V64h20v32M134 96V76h26v20" /></>,
  tainan: <><path d="M58 96V70h50v26zM50 70c10-2 14-8 16-14h34c2 6 6 12 16 14zM66 56c6-2 8-6 9-10h16c1 4 3 8 9 10z" /><path d="M18 96V78h28v18M118 96V76h42v20" /></>,
  kaohsiung: <><path d="M72 96V52h10v14h12V34l5-12 5 12v32h12V52h10v44h-14V80h-26v16z" /><path d="M14 96l6-14h36l-6 14zM24 82V66h4v16M36 82V70h10v12M136 96V76h24v20" /></>,
};

const SKY = {
  summer: ["#8fdcf5", "#dff7ff"], autumn: ["#ffc68a", "#fff0d6"], winter: ["#a9bfe8", "#e9effc"], spring: ["#b9ecd2", "#fff7e0"],
};

const WALLS = { parents: "#ffe9c7", share: "#e4e6f5", studio: "#dff5f2", apt: "#e9e7ff", own: "#fff0d9" };
const FLOORS = { parents: "#d9a871", share: "#b9bccf", studio: "#c9b29b", apt: "#cda57e", own: "#c48f5f" };

export default function Scene({ s }) {
  const season = seasonAt(s.q);
  const gloomy = s.eco.regime === "crisis";
  const [skyA, skyB] = gloomy ? ["#8b93a8", "#c9cedb"] : SKY[season];
  const type = s.home.own ? "own" : s.home.type;
  const { mood, stress, health } = s.stat;
  const face = stress > 72 ? "tired" : mood > 62 ? "happy" : mood < 36 ? "sad" : "calm";
  const me = LOOKS.me(s.look);
  const partner = livesTogether(s) ? s.partner : null;
  const kids = s.kids.map((k) => ({ ...k, age: kidAge(s, k) }));
  const describe = `${s.name}在${type === "own" ? "自己的房子" : { parents: "爸媽家", share: "分租雅房", studio: "套房", apt: "公寓" }[type]}裡${partner ? `，旁邊是${partner.name}` : ""}${kids.length ? `和${kids.map((k) => k.name).join("、")}` : ""}${s.pet ? `，還有貓咪${s.pet.name}` : ""}`;

  return (
    <svg className="scene" viewBox="0 0 400 236" role="img" aria-label={describe} preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyA} /><stop offset="1" stopColor={skyB} /></linearGradient>
        <clipPath id="pane"><rect x="118" y="24" width="164" height="96" rx="6" /></clipPath>
      </defs>
      <rect width="400" height="236" fill={WALLS[type]} />
      <path d="M0 0h400v18H0z" fill="#fff" opacity=".35" />
      <rect y="182" width="400" height="54" fill={FLOORS[type]} />
      <path d="M0 182h400" {...line} />
      <path d="M0 200h400M0 219h400M70 182v18M190 182v18M310 182v18M130 200v19M250 200v19" stroke="#000" opacity=".08" strokeWidth="2" />

      {/* 窗 */}
      <g clipPath="url(#pane)">
        <rect x="118" y="24" width="164" height="96" fill="url(#sky)" />
        {!gloomy && <circle cx={season === "winter" ? 250 : 254} cy="48" r="13" fill={season === "autumn" ? "#ff8a65" : "#FFCC33"} />}
        <g fill="#fff" opacity=".85"><path d="M132 52c0-7 10-9 13-3 6-3 12 1 11 7h-24zM206 42c0-5 8-7 10-2 5-2 9 1 8 5h-18z" /></g>
        <g transform="translate(114 24)" color={gloomy ? "#5c6379" : "#6666ff"} fill="currentColor" opacity={gloomy ? 1 : 0.75}>{SKYLINES[s.home.city]}</g>
        {gloomy && <path d="M136 30l-6 14M160 36l-6 14M190 28l-6 14M216 40l-6 14M244 30l-6 14M268 42l-6 14M146 66l-6 14M200 62l-6 14M254 70l-6 14" stroke="#e8f1ff" strokeWidth="2" />}
        {season === "winter" && !gloomy && <g fill="#fff"><circle cx="140" cy="40" r="2.500" /><circle cx="172" cy="34" r="2" /><circle cx="224" cy="62" r="2.500" /><circle cx="196" cy="54" r="2" /></g>}
        {season === "spring" && !gloomy && <g fill="#ff9eb5"><circle cx="138" cy="66" r="3" /><circle cx="160" cy="58" r="2.500" /><circle cx="268" cy="72" r="3" /></g>}
      </g>
      <rect x="118" y="24" width="164" height="96" rx="6" fill="none" stroke="#fff" strokeWidth="9" />
      <rect x="113" y="19" width="174" height="106" rx="9" fill="none" {...line} />
      <path d="M200 26v92" stroke="#fff" strokeWidth="5" />
      <path d="M106 125h188v8H106z" fill="#fff" {...line} />

      <Furniture type={type} />
      <Keepsakes s={s} />

      {partner && <Figure x={252} y={214} {...LOOKS[partner.id]} face={partner.bond > 55 ? "happy" : partner.bond > 30 ? "calm" : "sad"} />}
      {kids.map((k, i) => (k.age < 1
        ? <Baby key={k.name} x={294 + i * 36} y={216} />
        : <Figure key={k.name} x={296 + i * 36} y={218} scale={Math.min(0.92, 0.42 + k.age * 0.034)} hair={(i + 1) % 4} hairColor="#5b3a29" top={i ? "#66cc66" : "#FFCC33"} face="happy" arm={i ? undefined : "up"} />))}
      <Figure x={partner ? 194 : 204} y={216} {...me} face={face} sweat={stress > 62} bandage={health < 34} arm={mood > 80 && stress < 50 ? "up" : undefined} />
      {s.pet && <Cat x={138} y={218} />}
    </svg>
  );
}

function Furniture({ type }) {
  if (type === "share") return (
    <g>
      <path d="M8 156h84v32H8z" fill="#8f94b8" {...line} /><path d="M8 150c0-8 84-8 84 0v14H8z" fill="#6AE5DF" {...line} /><rect x="13" y="140" width="28" height="15" rx="6" fill="#fff" {...line} /><path d="M8 132v66M92 160v38" {...line} />
      <path d="M322 150h72M330 150v44M386 150v44" {...line} /><path d="M322 144h72v8h-72z" fill="#cfa77e" {...line} /><path d="M340 122h32v22h-32z" fill="#3a3a4d" /><path d="M343 125h26v15h-26z" fill="#6AE5DF" />
      <path d="M322 40h60M330 40v26M352 40v32M374 40v22" {...line} /><path d="M324 64h14l2 22h-18zM346 70h13l2 20h-17zM368 60h13l2 24h-17z" fill="#ff8a80" {...line} />
    </g>
  );
  if (type === "studio") return (
    <g>
      <path d="M4 158h96v34H4z" fill="#b48a64" {...line} /><path d="M4 148c0-10 96-10 96 0v18H4z" fill="#6666ff" {...line} /><rect x="10" y="138" width="32" height="16" rx="7" fill="#fff" {...line} />
      <path d="M326 88h66v104h-66z" fill="#f7f3ea" {...line} /><path d="M326 120h66M326 154h66" {...line} /><path d="M334 96v24M341 94v26M348 98v22M366 130v24M373 126v28M380 132v22M336 162h20v24h-20z" stroke="#6666ff" strokeWidth="5" fill="none" />
    </g>
  );
  if (type === "parents") return (
    <g>
      <path d="M2 142c0-12 14-14 18-6h72c4-8 18-6 18 6v48H2z" fill="#a86f4b" {...line} /><path d="M20 152h72v22H20z" fill="#d79a6d" {...line} /><path d="M2 174h108v18H2z" fill="#a86f4b" {...line} />
      <path d="M318 146h78v44h-78z" fill="#8b5e3c" {...line} /><path d="M326 104h62v42h-62z" fill="#3a3a4d" {...line} /><path d="M331 109h52v32h-52z" fill="#8fdcf5" /><path d="M357 146v44" {...line} />
      <path d="M326 32h44v34h-44z" fill="#fff" {...line} /><path d="M326 44h44M340 32v34M355 32v34" stroke="#ff8a80" strokeWidth="2" />
    </g>
  );
  const rich = type === "own";
  return (
    <g>
      <ellipse cx="210" cy="214" rx="122" ry="15" fill={rich ? "#ff8a80" : "#6AE5DF"} opacity=".5" />
      <path d="M0 144c0-12 14-14 18-5h78c4-9 18-7 18 5v46H0z" fill={rich ? "#4a4ad9" : "#6666ff"} {...line} /><path d="M18 154h78v22H18z" fill="#8f8fff" {...line} /><path d="M0 176h114v16H0z" fill={rich ? "#4a4ad9" : "#6666ff"} {...line} /><rect x="24" y="142" width="22" height="22" rx="4" fill="#FFCC33" {...line} transform="rotate(-9 35 153)" />
      <path d="M352 190V84M334 192h36" {...line} strokeWidth="4" /><path d="M334 84l8-28h20l8 28z" fill="#FFCC33" {...line} />
      {rich && <><path d="M322 160h30v32h-30z" fill="#fff" {...line} /><path d="M337 160c-16-8-18-26-10-34 6 6 9 14 10 22 1-12 6-20 14-24 4 14-2 30-14 36z" fill="#58b368" {...line} /></>}
    </g>
  );
}

/** 做過的事會變成房間裡的東西。 */
function Keepsakes({ s }) {
  const items = [
    s.flags.master && <g key="m"><path d="M0 0h30v23H0z" fill="#fff" {...line} /><path d="M6 8h18M6 13h12" stroke="#6666ff" strokeWidth="2" /><circle cx="24" cy="17" r="3" fill="#ff8a80" /></g>,
    (s.flags.whvDone || s.flags.abroad) && <g key="w"><path d="M0 0h30v23H0z" fill="#8fdcf5" {...line} /><path d="M2 22l9-13 6 8 4-5 8 10z" fill="#58b368" /></g>,
    s.maxLevel >= 3 && <g key="t"><path d="M6 2h18v8c0 11-18 11-18 0zM15 18v5M8 25h14" fill="#FFCC33" {...line} /></g>,
    s.partner?.stage === "married" && <g key="r"><path d="M2 0h26v25H2z" fill="#fff" {...line} /><path d="M15 19s-8-4-8-9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 9-8 9z" fill="#ff8a80" /></g>,
    s.flags.noodle && <g key="n"><path d="M2 11h26c0 9-6 13-13 13S2 20 2 11z" fill="#ff8a80" {...line} /><path d="M9 7c-3-3 2-4 0-7M17 7c-3-3 2-4 0-7" stroke={INK} strokeWidth="2" fill="none" /></g>,
  ].filter(Boolean).slice(0, 4);
  return items.map((item, i) => <g key={i} transform={`translate(${[12, 58, 12, 58][i]} ${[32, 32, 76, 76][i]})`}>{item}</g>);
}

const Baby = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-20-22h40l-5 20h-30z" fill="#fff" {...line} /><circle cx="-8" cy="-24" r="10" fill="#ffd9bd" {...line} /><path d="M-12-24h3M-6-24h3" {...line} strokeWidth="2" /><path d="M0-26h20v8H2z" fill="#6AE5DF" {...line} />
  </g>
);

const Cat = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M18-6c14 0 14-16 8-22" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" /><path d="M18-6c14 0 14-16 8-22" fill="none" stroke="#f2a65a" strokeWidth="4" strokeLinecap="round" />
    <path d="M-12 0c-2-18 4-26 15-26s18 10 17 26z" fill="#f2a65a" {...line} />
    <path d="M-15-24l-2-13 8 5h8l8-5-2 13c0 7-4 10-10 10s-10-3-10-10z" fill="#f2a65a" {...line} /><path d="M-9-25h2M0-25h2M-5-21h2" stroke={INK} strokeWidth="2.500" strokeLinecap="round" />
  </g>
);
