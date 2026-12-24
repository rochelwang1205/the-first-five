import { useBoard } from "./useBoard";

// 音效用瀏覽器即時合成，不需要音檔。每個音是 [頻率, 開始秒數, 長度]。
const TUNES = {
  step: [[520, 0, 0.05]],
  dice: [[180, 0, 0.04], [240, 0.09, 0.04], [200, 0.18, 0.04], [320, 0.3, 0.07]],
  coin: [[988, 0, 0.08], [1319, 0.08, 0.2]],
  pay: [[330, 0, 0.1], [220, 0.1, 0.2]],
  card: [[440, 0, 0.07], [660, 0.07, 0.12]],
  win: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.4]],
};
let context;

export function play(name) {
  if (!useBoard.getState().sound) return;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") context.resume();
    for (const [pitch, at, length] of TUNES[name]) {
      const start = context.currentTime + at;
      const tone = context.createOscillator();
      const gain = context.createGain();
      tone.type = "triangle";
      tone.frequency.value = pitch;
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      tone.connect(gain).connect(context.destination);
      tone.start(start);
      tone.stop(start + length);
    }
  } catch { /* 沒有音效也能玩 */ }
}
