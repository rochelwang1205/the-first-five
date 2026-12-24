import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test } from "vitest";
import { CARDS, GROUPS, ITEMS, TILES } from "../life/board/data";
import { aiAnswer, aiTurn, answer, arrive, createGame, current, endTurn, promptOf, ranking, rentOf, roll, useItem as playItem } from "../life/board/game";
import { useBoard } from "../life/board/useBoard";
import LifeApp from "../life/ui/LifeApp";
import { useLife } from "../life/ui/useLife";

/** 玩完一局。玩家每次都選第一個能選的選項。 */
function playGame(options) {
  const g = createGame(options);
  for (let step = 0; g.phase !== "end"; step++) {
    if (step > 9000) throw new Error(`卡在 ${g.phase}`);
    const { human } = current(g);
    if (g.phase === "ready") {
      const plan = human ? { dice: 2 } : aiTurn(g);
      if (plan.item) expect(playItem(g, plan.item, plan.choice)).toBeTruthy();
      else roll(g, plan.dice);
    } else if (g.phase === "moving") arrive(g);
    else if (g.phase === "prompt") {
      const ask = promptOf(g);
      expect(JSON.stringify(ask)).not.toMatch(/undefined|NaN/);
      answer(g, human ? (ask.game ? 90 : ask.options.findIndex((o) => !o.off)) : aiAnswer(g));
      expect(g.phase).not.toBe("prompt");
    } else endTurn(g);
    for (const p of g.players) {
      expect(Number.isFinite(p.cash)).toBe(true);
      expect(p.items.length).toBeLessThanOrEqual(4);
    }
  }
  return g;
}

describe("大富翁模式：規則", () => {
  test("棋盤有 26 格，每個城市兩塊地，卡片代號不重複", () => {
    expect(TILES).toHaveLength(26);
    for (const group of Object.keys(GROUPS)) expect(TILES.filter((t) => t.group === group)).toHaveLength(2);
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length);
  });

  test.each([["saver", 18], ["worker", 18], ["lucky", 36], ["charm", 36]])("天賦 %s 的 %i 回合都能玩完", (talent, rounds) => {
    for (const seed of [3, 44, 555]) {
      const g = playGame({ seed, talent, rounds });
      expect(g.history).toHaveLength(rounds + 1);
      expect(ranking(g)).toHaveLength(4);
    }
  });

  test("湊齊同城市的兩塊地，過路費加倍", () => {
    const g = createGame({ seed: 1 });
    g.land[1] = { owner: "me", level: 1 };
    const single = rentOf(g, 1);
    g.land[3] = { owner: "me", level: 0 };
    expect(rentOf(g, 1)).toBe(single * 2);
  });

  test("付過路費時，錢會從付的人轉到地主", () => {
    const g = createGame({ seed: 1 });
    g.players[0].items = [];
    g.land[1] = { owner: "yun", level: 0 };
    roll(g, 1, 1);
    arrive(g);
    expect(g.phase).toBe("done");
    expect(g.players[0].cash).toBe(120 - rentOf(g, 1));
    expect(g.players[2].cash).toBe(120 + rentOf(g, 1));
  });

  test("路障會攔下經過的人，而且只用一次", () => {
    const g = createGame({ seed: 1 });
    g.blocks = [2];
    roll(g, 1, 6);
    expect(g.players[0].pos).toBe(2);
    expect(g.blocks).toEqual([]);
  });

  test("經過發薪日領薪水；坐車經過也一樣", () => {
    const g = createGame({ seed: 1, talent: "charm" });
    g.players[0].pos = 24;
    roll(g, 1, 4);
    expect(g.players[0].cash).toBe(158);
    Object.assign(g, { phase: "prompt", prompt: { kind: "travel" } });
    g.players[0].pos = 13;
    answer(g, 103);
    expect(g.players[0].pos).toBe(3);
    expect(g.players[0].cash).toBe(158 + 41);
  });
});

describe("大富翁模式：畫面", () => {
  beforeEach(() => {
    localStorage.clear();
    useLife.setState({ view: "title", run: null });
    useBoard.setState({ game: null, records: [], sound: false, fast: true });
  });

  test("從標題開局、看道具說明、擲骰子走到下一格", async () => {
    const user = userEvent.setup();
    render(<LifeApp />);
    await user.click(screen.getByRole("button", { name: "玩大富翁模式" }));
    await user.type(screen.getByLabelText("名字"), "阿綠");
    await user.click(screen.getByRole("button", { name: "開始擲骰" }));
    const item = ITEMS[useBoard.getState().game.players[0].items[0]];
    await user.click(screen.getByRole("button", { name: item.name }));
    expect(screen.getByText(item.note)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "丟 1 顆" }));
    await expect.poll(() => useBoard.getState().game.phase, { timeout: 5000 }).toMatch(/prompt|done/);
    expect(useBoard.getState().game.players[0].pos).toBeGreaterThan(0);
    expect(JSON.parse(localStorage.getItem("tf5-board")).state.game.players[0].name).toBe("阿綠");
  });

  test("結束時顯示名次與頒獎", () => {
    useBoard.setState({ game: playGame({ seed: 8, rounds: 18 }) });
    useLife.setState({ view: "board" });
    render(<LifeApp />);
    expect(screen.getByText(/四十歲，第 \d 名/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "再玩一局" })).toBeInTheDocument();
  });
});
