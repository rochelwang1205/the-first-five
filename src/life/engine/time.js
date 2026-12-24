import { START_AGE, START_YEAR } from "./params";

// 第 0 季是 2027 年 7–9 月（剛畢業的夏天）
export const ageAt = (q) => START_AGE + Math.floor(q / 4);
export const seasonAt = (q) => ["summer", "autumn", "winter", "spring"][q % 4];
export const yearAt = (q) => START_YEAR + Math.floor((q + 2) / 4);
/** 國曆第幾季，1–4 */
export const calendarQuarter = (q) => ((q + 2) % 4) + 1;
export const monthsAt = (q) => ["7–9 月", "10–12 月", "1–3 月", "4–6 月"][q % 4];
export const labelAt = (q) => `${yearAt(q)} 年 ${monthsAt(q)}`;
