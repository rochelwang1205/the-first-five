import { expect, test } from "vitest";
import { illustrationMap } from "../assets/illustrations";
import { scenarios } from "../data/scenarios";
import { messages } from "../i18n";

/** 把訊息攤平成「路徑: 型別」，用來比對兩種語言的結構。 */
const shape = (value, path = "") =>
  value !== null && typeof value === "object"
    ? Object.entries(value).flatMap(([key, child]) => shape(child, `${path}.${key}`))
    : [`${path}: ${typeof value}`];

test("scenario ids run from 1 without gaps, because Next goes to id + 1", () => {
  expect(scenarios.map((s) => s.id)).toEqual(scenarios.map((_, i) => i + 1));
});

test("both languages have exactly the same texts", () => {
  expect(shape(messages.zh)).toEqual(shape(messages.en));
});

test.each(scenarios)("scenario $id has an illustration, and text for every option", (s) => {
  expect(illustrationMap).toHaveProperty(s.imageKey);
  for (const { scenarios: texts } of Object.values(messages)) {
    expect(Object.keys(texts[s.id].options)).toEqual(s.options);
    expect(Object.keys(texts[s.id].feedback)).toEqual(s.options);
  }
});

test("the repayment amounts match the loan terms in scenario 1", () => {
  const principal = 300_000;
  const yearlyRate = 0.00775;
  const months = 8 * 12;
  const rate = yearlyRate / 12;
  const monthly = (principal * rate) / (1 - (1 + rate) ** -months);
  expect(Math.round(monthly / 10) * 10).toBe(3220);
  expect(Math.round((monthly * months - principal) / 100) * 100).toBe(9500);
  expect(Math.round((principal * rate) / 10) * 10).toBe(190);
  expect(principal * yearlyRate * 12).toBeCloseTo(27_900);
});
