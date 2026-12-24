const PATHS = {
  life: "M4 11 12 4l8 7v9h-5v-6H9v6H4z",
  money: "M3 7h18v11H3zM3 11h18M7 15h3",
  work: "M3 8h18v11H3zM9 8V5h6v3M3 13h18",
  home: "M5 21V4h10v17M15 10h4v11M3 21h18M8 8h1M11 8h1M8 12h1M11 12h1M9 21v-4h2v4",
  people: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5M16.5 11.500a2.500 2.500 0 1 0 0-5M16 14c3 0 5.500 1.800 5.500 5",
  book: "M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14",
  mood: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.500 14.500c1.800 2.200 5.200 2.200 7 0M9 9.500v.5M15 9.500v.5",
  health: "M12 20S4 15 4 9.500A4.200 4.200 0 0 1 12 7.500a4.200 4.200 0 0 1 8 2C20 15 12 20 12 20z",
  stress: "M13 3 5 14h6l-1 7 8-11h-6z",
  skill: "M12 3l2.700 5.600 6.100.8-4.500 4.200 1.100 6-5.400-3-5.400 3 1.100-6L3.200 9.400l6.100-.8z",
  network: "M12 8a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM5 21a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM19 21a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM11 8l-5 8M13 8l5 8M7.500 18.500h9",
  wisdom: "M9 18h6M10 21h4M8 15c-2-1.500-3-3.500-3-5.500a7 7 0 0 1 14 0c0 2-1 4-3 5.500z",
  next: "M5 12h14M13 6l6 6-6 6",
  back: "M19 12H5M11 6l-6 6 6 6",
  close: "M6 6l12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
  check: "M5 12.500 10 17.500 19 7",
  news: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12.500h7M7 16h4",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14",
  chip: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
  care: "M9 4h6v5h5v6h-5v5H9v-5H4V9h5z",
  gov: "M3 9l9-5 9 5zM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18",
  handshake: "M3 8l5-2 4 2 4-2 5 2v8l-3 1-6 4-6-4-3-1zM12 8l-3 4 2 1.500 3-2 4 4",
  megaphone: "M4 10v5h4l9 4V6L8 10zM8 15l1 5h3l-1-4M20 11v3",
  pen: "M4 20l1-5L16 4l4 4L9 19zM13 7l4 4",
  bank: "M4 20h16M5 20V10h14v10M12 4l9 6H3zM12 13v4",
  folder: "M3 6h6l2 2h10v11H3z",
  cup: "M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 9h2a2 2 0 0 1 0 5h-2M9 5V3M13 5V3",
  wrench: "M20 6a5 5 0 0 1-6.500 5.500L7 18a2 2 0 0 1-3-3l6.500-6.500A5 5 0 0 1 16 3l-2.500 3 3 3z",
  scam: "M12 4 2.500 20h19zM12 10v5M12 17.500v.5",
  market: "M3 18l6-6 4 3 8-9M16 6h5v5",
  spend: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  love: "M12 20S4 15 4 9.500A4.200 4.200 0 0 1 12 7.500a4.200 4.200 0 0 1 8 2C20 15 12 20 12 20z",
  family: "M4 11 12 4l8 7v9H4zM12 17s-3-1.800-3-3.800a1.600 1.600 0 0 1 3-.7 1.600 1.600 0 0 1 3 .7c0 2-3 3.800-3 3.800z",
  friend: "M4 5h16v11h-8l-5 4v-4H4zM8.500 10v.5M12 10v.5M15.500 10v.5",
  world: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  shop: "M4 10h16v10H4zM3 10l2-6h14l2 6M9 20v-5h6v5",
  trophy: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 14v3M8 20h8",
};

export default function Icon({ name, size = 22, className = "" }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] ?? PATHS.life} />
    </svg>
  );
}
