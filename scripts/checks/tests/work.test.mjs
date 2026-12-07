// Which cases show where (src/lib/work.ts): featured order, timeline order and groups, Recent cap, "More work".
// One real case can't prove ordering, so these use a made-up list.
import assert from "node:assert/strict";
import { test } from "node:test";
import { casesForBreadth, groupByYear, moreWork, selectedCases, timelineCases } from "../../../src/lib/work.ts";

const c = (slug, timelineYear, extra = {}) => ({
  slug,
  title: slug.toUpperCase(),
  role: "Designer",
  disciplines: ["UI"],
  timelineYear,
  current: false,
  featuredOrder: null,
  isProtected: false,
  outcome: "Outcome",
  firstDecision: null,
  cover: null,
  ...extra,
});

const CASES = [
  c("a", 2019, { featuredOrder: 3 }),
  c("b", 2025, { featuredOrder: 1 }),
  c("c", 2023),
  c("d", 2023, { featuredOrder: 2, isProtected: true, outcome: null }),
  c("e", 2021),
  c("f", 2026, { current: true }),
  c("g", 2020),
  c("h", 2018),
];
const slugs = (list) => list.map((x) => x.slug);

test("Selected: featured cases in featured order, not by year", () => {
  assert.deepEqual(slugs(selectedCases(CASES)), ["b", "d", "a"]);
  assert.deepEqual(slugs(casesForBreadth(CASES, "selected")), ["b", "d", "a"]);
});

test("Timeline: current first, then newest year; same year by featured order, then title", () => {
  assert.deepEqual(slugs(timelineCases(CASES)), ["f", "b", "d", "c", "e", "g", "a", "h"]);
});

test("Recent shows the newest 6, All shows everything", () => {
  assert.deepEqual(slugs(casesForBreadth(CASES, "recent")), ["f", "b", "d", "c", "e", "g"]);
  assert.equal(casesForBreadth(CASES, "all").length, CASES.length);
});

test("Year groups: Now first, then years newest first", () => {
  assert.deepEqual(
    groupByYear(CASES).map((g) => [g.label, slugs(g.cases)]),
    [["Now", ["f"]], ["2025", ["b"]], ["2023", ["d", "c"]], ["2021", ["e"]], ["2020", ["g"]], ["2019", ["a"]], ["2018", ["h"]]],
  );
});

test("More work: never the current case; 3 / 6 / all by breadth", () => {
  assert.deepEqual(slugs(moreWork(CASES, "b", "selected")), ["d", "a", "f"]);
  assert.equal(moreWork(CASES, "b", "recent").length, 6);
  assert.equal(moreWork(CASES, "b", "all").length, CASES.length - 1);
  for (const breadth of ["selected", "recent", "all"]) assert.ok(!slugs(moreWork(CASES, "b", breadth)).includes("b"));
});
