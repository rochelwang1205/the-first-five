import { LOOKS } from "./looks";

const INK = "#3a3a4d";
const HAIR = [
  // 短髮、鮑伯頭、長髮、捲髮
  (c) => <path d="M-17-3C-19-22-8-27 1-27s19 6 16 24c-3-6-6-10-10-12-7 5-17 5-22 4-1 3-2 5-2 8z" fill={c} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />,
  (c) => <path d="M-19 9C-23-14-15-28 0-28s23 14 19 37h-6c1-9 0-16-4-21-6 4-15 5-21 3-2 5-2 11-1 18z" fill={c} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />,
  (c) => <path d="M-20 24C-25-8-18-28 0-28s25 20 20 52h-8c2-14 1-30-3-36-6 4-15 5-20 3-3 8-3 20-1 33z" fill={c} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />,
  (c) => <path d="M-17 0c-6-2-6-10-1-12-2-7 5-12 10-9 3-6 13-6 16 0 6-3 12 3 9 9 6 2 6 10 1 12-1-5-4-9-8-11-6 4-14 4-19 2-4 2-7 5-8 9z" fill={c} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />,
];

/** 站立的人物。face：happy、calm、sad、tired；scale 可以做成小孩。 */
export function Figure({ x, y, scale = 1, hair = 0, hairColor = "#3a3a4d", top = "#6666ff", bottom = "#3a3a4d", skin = "#ffd9bd", face = "calm", sweat, bandage, arm, gear }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="2" rx="22" ry="4" fill="#000" opacity=".12" />
      <path d="M-9-26V-2M9-26V-2" stroke={INK} strokeWidth="13" strokeLinecap="round" />
      <path d="M-9-26V-3M9-26V-3" stroke={bottom} strokeWidth="8.500" strokeLinecap="round" />
      <path d={arm === "up" ? "M-17-54-29-38M17-54 32-70" : "M-17-54-24-33M17-54 24-33"} stroke={INK} strokeWidth="12" strokeLinecap="round" />
      <path d={arm === "up" ? "M-17-54-29-38M17-54 32-70" : "M-17-54-24-33M17-54 24-33"} stroke={top} strokeWidth="7.500" strokeLinecap="round" />
      <path d="M-18-26v-26c0-8 7-12 18-12s18 4 18 12v26z" fill={top} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />
      <g transform="translate(0 -80)">
        {hair === 2 && <path d="M-19 0h38v24h-38z" fill={hairColor} />}
        <Head hair={hair} hairColor={hairColor} skin={skin} face={face} gear={gear} />
        {sweat && <path d="M24-14c4 5 5 8 2 10s-6-1-5-4c0-2 1-4 3-6z" fill="#6AE5DF" stroke={INK} strokeWidth="1.500" />}
        {bandage && <path d="M7-15l9 5" stroke="#fff" strokeWidth="6" strokeLinecap="round" />}
      </g>
    </g>
  );
}

// 讓常出現的人一眼就認得出來
const GEAR = {
  cap: <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round"><path d="M-19-8C-19-24-10-30 0-30s19 6 19 22z" fill="#e8483f" /><path d="M2-9h24c3 0 3 5 0 5H4z" fill="#b8322b" /><path d="M-4-22h8v7h-8z" fill="#fff" strokeWidth="1.500" /></g>,
  glasses: <g><circle cy="-31" r="8" fill="#22223a" stroke={INK} strokeWidth="2.500" /><g fill="#ffffffb0" stroke="#fff" strokeWidth="5"><circle cx="-7.500" r="6" /><circle cx="7.500" r="6" /></g><g fill="none" stroke={INK} strokeWidth="2.500"><circle cx="-7.500" r="6.500" /><circle cx="7.500" r="6.500" /></g><g fill={INK}><circle cx="-7.500" r="2" /><circle cx="7.500" r="2" /></g></g>,
  earrings: <g stroke={INK} strokeWidth="1.500"><circle cx="-19" cy="10" r="4.500" fill="#ffd23f" /><circle cx="19" cy="10" r="4.500" fill="#ffd23f" /><path d="M-6 7c3-3 9-3 12 0-3 5-9 5-12 0z" fill="#d6204b" /></g>,
};

export function Head({ hair, hairColor, skin, face, gear }) {
  const mouth = { happy: "M-6 7c3 5 9 5 12 0", calm: "M-4 8h8", sad: "M-5 10c3-4 7-4 10 0", tired: "M-4 9c2-1 6-1 8 0" }[face];
  return (
    <>
      <circle r="18.500" fill={skin} stroke={INK} strokeWidth="2.500" />
      {face === "tired" || face === "happy"
        ? <path d={face === "happy" ? "M-10 0c1-3 5-3 6 0M4 0c1-3 5-3 6 0" : "M-10 0h6M4 0h6"} stroke={INK} strokeWidth="2.200" fill="none" strokeLinecap="round" />
        : <g fill={INK}><circle cx="-7" cy="0" r="2" /><circle cx="7" cy="0" r="2" /></g>}
      <path d={mouth} stroke={INK} strokeWidth="2.200" fill="none" strokeLinecap="round" />
      <g fill="#ff8a80" opacity=".55"><circle cx="-12" cy="5" r="3" /><circle cx="12" cy="5" r="3" /></g>
      {HAIR[hair](hairColor)}
      {GEAR[gear]}
    </>
  );
}

export default function Portrait({ who, look = 0, size = 48, face = "happy" }) {
  const p = who === "me" ? LOOKS.me(look) : LOOKS[who];
  return (
    <svg className="portrait" width={size} height={size} viewBox="-30 -34 60 60" aria-hidden="true">
      <circle cy="-4" r="29" fill={p.top} opacity=".28" />
      <path d="M-20 26c0-10 9-14 20-14s20 4 20 14z" fill={p.top} stroke={INK} strokeWidth="2.500" />
      <g transform="translate(0 -4)"><Head {...p} skin="#ffd9bd" face={face} /></g>
    </svg>
  );
}
