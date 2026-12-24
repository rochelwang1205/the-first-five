import { expect, test } from "vitest";
import { illustrationMap } from "../assets/illustrations";
import { scenarios } from "../data/scenarios";

test("scenario ids run from 1 without gaps, because Next goes to id + 1", () => {
  expect(scenarios.map((s) => s.id)).toEqual(scenarios.map((_, i) => i + 1));
});

test.each(scenarios)("scenario $id has an illustration and feedback for every option", (s) => {
  expect(illustrationMap).toHaveProperty(s.imageKey);
  expect(Object.keys(s.feedback)).toEqual(s.options.map((o) => o.key));
  for (const { label } of s.options) expect(label).toBe(label.trim());
});
