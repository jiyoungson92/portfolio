// Which cases show where (src/lib/work.ts): featured order, timeline order and groups, "More work".
// One real case can't prove ordering, so these use a made-up list.
import assert from "node:assert/strict";
import { test } from "node:test";
import { groupByYear, moreWork, selectedCases, timelineCases } from "../../../src/lib/work.ts";

const c = (slug, timelineYear, extra = {}) => ({
  slug,
  title: slug.toUpperCase(),
  period: String(timelineYear),
  disciplines: ["UI"],
  timelineYear,
  current: false,
  featuredOrder: null,
  isProtected: false,
  role: "Designer",
  summary: null,
  cover: null,
  visuals: [],
  ...extra,
});

const CASES = [
  c("a", 2019, { featuredOrder: 3 }),
  c("b", 2025, { featuredOrder: 1 }),
  c("c", 2023),
  c("d", 2023, { featuredOrder: 2, isProtected: true, role: null }),
  c("e", 2021),
  c("f", 2026, { current: true }),
  c("g", 2020),
  c("h", 2018),
];
const slugs = (list) => list.map((x) => x.slug);

test("Selected: featured cases in featured order, not by year", () => {
  assert.deepEqual(slugs(selectedCases(CASES)), ["b", "d", "a"]);
});

test("Timeline: current first, then newest year; same year by featured order, then title", () => {
  assert.deepEqual(slugs(timelineCases(CASES)), ["f", "b", "d", "c", "e", "g", "a", "h"]);
});

test("Year groups: Now first, then years newest first", () => {
  assert.deepEqual(
    groupByYear(CASES).map((g) => [g.label, slugs(g.cases)]),
    [["Now", ["f"]], ["2025", ["b"]], ["2023", ["d", "c"]], ["2021", ["e"]], ["2020", ["g"]], ["2019", ["a"]], ["2018", ["h"]]],
  );
});

test("More work: never the current case; featured first, topped up to 3 from the timeline", () => {
  assert.deepEqual(slugs(moreWork(CASES, "b")), ["d", "a", "f"]);
  assert.deepEqual(slugs(moreWork(CASES, "f")), ["b", "d", "a"]);
  assert.ok(!slugs(moreWork(CASES, "b")).includes("b"));
});
