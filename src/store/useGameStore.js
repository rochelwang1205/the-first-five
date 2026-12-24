import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { scenarios } from "../data/scenarios";

const emptyChoices = () => Object.fromEntries(scenarios.map(({ id }) => [id, null]));

// 存在 sessionStorage：重新整理不會遺失作答，關掉分頁就清空
export const useGameStore = create(
  persist(
    (set) => ({
      choices: emptyChoices(),
      setChoice: (id, key) =>
        set((state) => ({ choices: { ...state.choices, [id]: key } })),
      reset: () => set({ choices: emptyChoices() }),
    }),
    {
      name: "tf5-choices",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);

/** 第一個還沒作答的情境 id；全部答完時回傳 null。 */
export const findFirstUnanswered = (choices) =>
  scenarios.find(({ id }) => !choices[id])?.id ?? null;
