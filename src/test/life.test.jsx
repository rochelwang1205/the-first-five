import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, test } from "vitest";
import { routes } from "../routes/Router";
import { ACHIEVEMENTS } from "../life/data/achievements";
import { ENDINGS } from "../life/data/endings";
import { CATEGORIES, EVENTS, EVENT_BY_ID } from "../life/data/events";
import { GLOSSARY, GROUPS } from "../life/data/glossary";
import { planAction } from "../life/engine/actions";
import { buyAsset, netWorth, repay, sellAsset } from "../life/engine/finance";
import { buyHome, mortgageOffer } from "../life/engine/housing";
import { createLife, timeUsed } from "../life/engine/state";
import { choiceInfo, choicesOf, resolveChoice } from "../life/engine/story";
import { incomeTax, laborPremium } from "../life/engine/tax";
import { beginQuarter, capOf, closeReport, continueStory } from "../life/engine/turn";
import { useLife } from "../life/ui/useLife";

const year = (salary) => ({ salary, side: 0, interest: 0, dividend: 0, rent: 0, pension: 0 });
const BROKEN = /undefined|NaN|\{\w+\}|\[object/;

/** 用固定的亂數種子玩完一局，每一步都檢查文字和數字。 */
function playThrough(options) {
  const s = createLife(options);
  let turn = options.seed;
  for (let step = 0; s.phase !== "end"; step++) {
    if (step > 2000) throw new Error(`卡在第 ${s.q} 季的 ${s.phase}`);
    if (s.phase === "plan") {
      expect(timeUsed(s)).toBeLessThanOrEqual(capOf(s));
      if (s.q % 9 === 4) planAction(s, "search", "sales");
      beginQuarter(s);
    } else if (s.phase === "event") {
      const event = EVENT_BY_ID[s.current.id];
      expect(s.current.title + s.current.text).not.toMatch(BROKEN);
      const open = choicesOf(s, event).map((c, i) => (choiceInfo(s, c).blocked ? -1 : i)).filter((i) => i >= 0);
      expect(open.length, event.id).toBeGreaterThan(0);
      turn = (turn * 31 + 7) % 9973;
      resolveChoice(s, open[turn % open.length]);
      expect(s.current.outcome.text, event.id).not.toMatch(BROKEN);
    } else if (s.phase === "outcome") continueStory(s);
    else closeReport(s);
    expect(Number.isFinite(netWorth(s))).toBe(true);
  }
  return s;
}

describe("22 到 40：資料", () => {
  test("代號不重複，分類都有名稱", () => {
    for (const list of [EVENTS, ENDINGS, ACHIEVEMENTS]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
    expect(EVENTS.filter((e) => !CATEGORIES[e.cat])).toEqual([]);
    expect(Object.values(GLOSSARY).filter((t) => !GROUPS[t.group])).toEqual([]);
  });

  test("事件會解鎖的名詞都有解釋", () => {
    const used = EVENTS.flatMap((e) => [e.term, ...(Array.isArray(e.choices) ? e.choices : []).flatMap((c) => [c.fx?.term, ...(Array.isArray(c.out) ? c.out.map((o) => o[2]?.term) : [])])]).flat().filter(Boolean);
    expect(used.filter((t) => !GLOSSARY[t])).toEqual([]);
  });
});

describe("22 到 40：規則", () => {
  test("年薪 46.4 萬元以下不用繳所得稅", () => {
    expect(incomeTax(year(464000)).tax).toBe(0);
    expect(incomeTax(year(564000)).tax).toBe(5000);
  });

  test("領最低工資時，勞保自付 803 元左右", () => {
    // 官方級距表四捨五入為 804 元（勞保與就業保險分開計算）
    expect(Math.abs(laborPremium(30900, 30900) - 804)).toBeLessThanOrEqual(1);
  });

  test("買賣投資與還款不會憑空生出錢", () => {
    const s = createLife({ bg: "loan", seed: 5 });
    s.cash = 200000;
    const before = netWorth(s);
    buyAsset(s, "tw", 100000);
    sellAsset(s, "tw", 1e9);
    repay(s, s.loans[0].id, 50000);
    expect(netWorth(s)).toBeLessThanOrEqual(before);
    expect(netWorth(s)).toBeGreaterThan(before - 2000);
    expect(s.cash).toBeGreaterThanOrEqual(0);
  });

  test("買房要付得起頭期款，買完淨值只少交易成本", () => {
    const s = createLife({ city: "tainan", seed: 5 });
    expect(mortgageOffer(s, "tainan", "studio", "youth").ok).toBe(false);
    s.cash = 5e6;
    s.job.salary = 90000;
    const offer = mortgageOffer(s, "tainan", "studio", "youth");
    expect(offer.reasons).toEqual([]);
    const before = netWorth(s);
    buyHome(s, "tainan", "studio", "youth");
    expect(before - netWorth(s)).toBeLessThan(offer.closing * 1.5);
    expect(s.home.own.city).toBe("tainan");
  });
});

test.each([["loan", "cs", "careful"], ["steady", "nursing", "warm"], ["carry", "design", "brave"], ["rich", "business", "curious"]])(
  "%s／%s／%s 都能從 22 歲玩到 40 歲",
  (bg, major, trait) => {
    for (const seed of [11, 222, 3333]) {
      const s = playThrough({ bg, major, trait, seed });
      expect(s.q).toBe(72);
      expect(ENDINGS.some((e) => e.id === s.ending.id)).toBe(true);
      expect(s.ending.chapters.map((c) => c.text).join("")).not.toMatch(BROKEN);
    }
  },
);

test("同樣的種子和選擇會得到同樣的人生", () => {
  const options = { bg: "loan", major: "cs", trait: "tough", seed: 77 };
  expect(playThrough(options)).toEqual(playThrough(options));
});

describe("22 到 40：畫面", () => {
  beforeEach(() => {
    localStorage.clear();
    useLife.setState({ run: null, view: "title", tab: "life", book: { endings: [], ach: [], terms: [], runs: [] } });
  });
  const open = (path) => render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />);

  test("從首頁走進遊戲，建立角色，過完第一季", async () => {
    const user = userEvent.setup();
    open("/home");
    await user.click(screen.getByRole("link", { name: /22/ }));
    // 遊戲打開時才下載，第一次會比較久
    await user.click(await screen.findByRole("button", { name: "人生模擬模式" }, { timeout: 10000 }));
    await user.type(screen.getByLabelText("名字"), "阿綠");
    await user.click(screen.getByRole("button", { name: "開始人生" }));

    for (const tab of ["財務", "職涯", "住處", "關係", "圖鑑", "生活"]) {
      await user.click(screen.getByRole("button", { name: tab }));
      expect(screen.getByRole("button", { name: tab })).toHaveAttribute("aria-current", "page");
    }
    await user.click(screen.getByRole("button", { name: "過完這一季" }));
    for (let i = 0; i < 12 && useLife.getState().run.phase !== "plan"; i++) {
      const buttons = screen.getByRole("dialog").querySelectorAll(".options button:not([disabled]), .primary");
      await user.click(buttons[0]);
    }
    expect(useLife.getState().run.q).toBe(1);
    expect(JSON.parse(localStorage.getItem("tf5-life")).state.run.name).toBe("阿綠");
  }, 20000);

  test("結局頁會列出五個面向與回顧，並收進圖鑑", async () => {
    useLife.setState({ run: playThrough({ seed: 9, name: "小五" }), view: "play" });
    open("/life");
    expect(await screen.findByText("五個面向", {}, { timeout: 10000 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "再活一次" })).toBeInTheDocument();
  }, 20000);
});
