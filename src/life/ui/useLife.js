import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createLife, SAVE_VERSION } from "../engine/state";
import { netWorth } from "../engine/finance";

const clone = (v) => JSON.parse(JSON.stringify(v));
const emptyBook = () => ({ endings: [], ach: [], terms: [], runs: [] });
const union = (a, b) => [...new Set([...a, ...b])];

/** 把這一局解鎖的東西併進跨局的收藏。 */
function collect(book, run, finished) {
  const next = { ...book, ach: union(book.ach, run.ach), terms: union(book.terms, run.terms) };
  if (finished) {
    next.endings = union(book.endings, [run.ending.id, ...run.ending.also]);
    next.runs = [{ name: run.name, bg: run.bg, ending: run.ending.id, total: run.ending.total, net: Math.round(netWorth(run)) }, ...book.runs].slice(0, 20);
  }
  return next;
}

export const useLife = create(
  persist(
    (set, get) => ({
      run: null,
      view: "title",
      tab: "life",
      book: emptyBook(),
      go: (view) => set({ view }),
      setTab: (tab) => set({ tab }),
      begin: (options) => set({ run: createLife(options), view: "play", tab: "life" }),
      /** 所有遊戲動作都經過這裡：在副本上修改，再整份換掉並自動存檔。 */
      act: (change) => {
        const { run, book } = get();
        if (!run) return;
        const next = clone(run);
        change(next);
        const finished = next.phase === "end" && run.phase !== "end";
        set({ run: next, book: collect(book, next, finished) });
      },
      abandon: () => set({ run: null, view: "title" }),
    }),
    {
      name: "tf5-life",
      storage: createJSONStorage(() => localStorage),
      partialize: ({ run, book, view }) => ({ run, book, view }),
      version: SAVE_VERSION,
      // 存檔格式改變時，保留收藏，放棄進行中的那一局
      migrate: (old) => ({ run: null, view: "title", book: { ...emptyBook(), ...old?.book } }),
    },
  ),
);
