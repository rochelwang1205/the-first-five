import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, expect, test } from "vitest";
import { scenarios } from "../data/scenarios";
import { messages, useLanguage } from "../i18n";
import { routes } from "../routes/Router";
import { useGameStore } from "../store/useGameStore";

const open = (path) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
};

beforeEach(() => {
  sessionStorage.clear();
  useGameStore.getState().reset();
  useLanguage.getState().setLanguage("en");
});

test.each(["en", "zh"])("a full journey in %s goes from the reminder to a recap of every choice", async (language) => {
  useLanguage.getState().setLanguage(language);
  const { reminder, home, scenario, scenarios: texts, summary } = messages[language];
  const user = userEvent.setup();
  const router = open("/");

  await user.click(screen.getByRole("button", { name: reminder.confirm }));
  await user.click(screen.getByRole("button", { name: new RegExp(home.start) }));

  for (const { id } of scenarios) {
    expect(await screen.findByRole("heading", { name: texts[id].title })).toBeInTheDocument();
    const submit = screen.getByRole("button", { name: new RegExp(`${scenario.next}|${scenario.summary}`) });
    expect(submit).toBeDisabled();
    await user.click(screen.getAllByRole("radio")[1]);
    expect(screen.getByRole("status")).toHaveTextContent(texts[id].feedback.B);
    await user.click(submit);
  }

  expect(router.state.location.pathname).toBe("/summary");
  expect(screen.getByText(summary.completeTitle)).toBeInTheDocument();
  expect(screen.queryByText(summary.noAnswer)).not.toBeInTheDocument();
  for (const { id } of scenarios) {
    expect(screen.getByText(`B）${texts[id].options.B}`)).toBeInTheDocument();
  }
});

test("switching language keeps the page and the selected option, and is remembered", async () => {
  const user = userEvent.setup();
  open("/scenario/2");
  await user.click(screen.getAllByRole("radio")[0]);
  await user.click(screen.getByRole("button", { name: "中文" }));

  expect(screen.getByRole("heading", { name: messages.zh.scenarios[2].title })).toBeInTheDocument();
  expect(screen.getAllByRole("radio")[0]).toBeChecked();
  expect(document.documentElement.lang).toBe("zh-Hant-TW");
  expect(document.title).toBe(messages.zh.documentTitle);
  expect(JSON.parse(localStorage.getItem("tf5-language")).state.language).toBe("zh");
});

test("options can be chosen with the keyboard", async () => {
  const user = userEvent.setup();
  open("/scenario/1");
  screen.getAllByRole("radio")[0].focus();
  await user.keyboard(" ");
  expect(screen.getAllByRole("radio")[0]).toBeChecked();
  await user.keyboard("{ArrowDown}");
  expect(screen.getAllByRole("radio")[1]).toBeChecked();
});

test("going back to a scenario shows the earlier choice", () => {
  useGameStore.getState().setChoice(2, "C");
  open("/scenario/2");
  expect(screen.getAllByRole("radio")[2]).toBeChecked();
});

test("choices are saved for a page reload", () => {
  useGameStore.getState().setChoice(1, "A");
  expect(JSON.parse(sessionStorage.getItem("tf5-choices")).state.choices[1]).toBe("A");
});

test("an unfinished journey links to the first unanswered scenario", () => {
  useGameStore.getState().setChoice(1, "A");
  open("/summary");
  expect(screen.queryByText(/Congratulations/)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Continue with scenario 2" })).toHaveAttribute("href", "/scenario/2");
});

test("restarting clears the earlier choices", async () => {
  scenarios.forEach((s) => useGameStore.getState().setChoice(s.id, "A"));
  const router = open("/summary");
  await userEvent.click(screen.getByRole("button", { name: /Restart/ }));
  expect(router.state.location.pathname).toBe("/");
  expect(Object.values(useGameStore.getState().choices)).toEqual([null, null, null, null]);
});

test.each(["/scenario/99", "/nope"])("%s shows the not-found page", (path) => {
  open(path);
  expect(screen.getByRole("heading", { name: "NOT FOUND" })).toBeInTheDocument();
});
