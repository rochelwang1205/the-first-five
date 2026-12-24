import { create } from "zustand";
import { persist } from "zustand/middleware";
import en from "./en";
import zh from "./zh";

export const messages = { en, zh };
export const htmlLang = { en: "en", zh: "zh-Hant-TW" };

const browserLanguage = () => (navigator.language?.toLowerCase().startsWith("zh") ? "zh" : "en");

// 第一次造訪依瀏覽器語言決定，之後記住使用者的選擇
export const useLanguage = create(
  persist(
    (set) => ({
      language: browserLanguage(),
      setLanguage: (language) => set({ language }),
    }),
    { name: "tf5-language" },
  ),
);

export const useMessages = () => messages[useLanguage((state) => state.language)];
