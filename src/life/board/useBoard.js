import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { BOARD_VERSION, createGame, ranking, score } from "./game";

export const useBoard = create(
  persist(
    (set, get) => ({
      game: null,
      tick: 0, // 每次改變都加一，動畫靠它知道該重新開始
      records: [],
      sound: true,
      pace: 1, // 0 慢、1 一般、2 快
      begin: (options) => set({ game: createGame(options), tick: get().tick + 1 }),
      quit: () => set({ game: null }),
      toggleSound: () => set({ sound: !get().sound }),
      nextPace: () => set({ pace: (get().pace + 1) % 3 }),
      act: (change) => {
        const { game, tick, records } = get();
        if (!game) return undefined;
        const next = JSON.parse(JSON.stringify(game));
        const out = change(next);
        const ended = next.phase === "end" && game.phase !== "end";
        const me = next.players[0];
        const record = ended && { name: me.name, score: score(next, me), rank: ranking(next).indexOf(me) + 1, rounds: next.rounds };
        set({ game: next, tick: tick + 1, records: record ? [record, ...records].slice(0, 20) : records });
        return out;
      },
    }),
    {
      name: "tf5-board",
      storage: createJSONStorage(() => localStorage),
      partialize: ({ game, records, sound, pace }) => ({ game, records, sound, pace }),
      version: BOARD_VERSION,
      migrate: (old) => ({ game: null, records: old?.records ?? [], sound: old?.sound ?? true, pace: old?.pace ?? 1 }),
    },
  ),
);
