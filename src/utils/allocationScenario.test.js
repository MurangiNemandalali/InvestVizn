import { strict as assert } from "node:assert";
import { test } from "node:test";
import { allocationToDraft, parseAllocationDraft } from "./allocationScenario.js";
import { aggregateBreakdown } from "./analytics.js";

const allocation = [
  { assetClass: "Equity", current: 0.6, target: 0.5 },
  { assetClass: "Cash", current: 0.4, target: 0.5 },
];

test("valid percentage edits update the weighted client allocation without mutating the source", () => {
  const draft = allocationToDraft(allocation);
  draft[0].current = "70.5";
  draft[1].current = "29.5";
  const adjusted = parseAllocationDraft(draft);
  const totals = aggregateBreakdown([
    { aum: 3, allocation: adjusted },
    { aum: 1, allocation },
  ], "allocation", "assetClass", ["current", "target"]);
  assert.ok(Math.abs(totals.find((item) => item.assetClass === "Equity").current - 0.67875) < 1e-10);
  assert.equal(totals.find((item) => item.assetClass === "Equity").target, 0.5);
  assert.equal(allocation[0].current, 0.6);
});

test("rejects empty, non-numeric and out-of-range percentages", () => {
  for (const invalid of ["", "-1", "101", "NaN", "1e2"]) {
    const draft = allocationToDraft(allocation);
    draft[0].current = invalid;
    assert.throws(() => parseAllocationDraft(draft), /Equity.*between 0 and 100/);
  }
});

test("current and target totals are validated independently", () => {
  const draft = allocationToDraft(allocation);
  draft[0].current = "70";
  assert.throws(() => parseAllocationDraft(draft), /Current percentages must total 100%/);
  draft[1].current = "30";
  draft[0].target = "75";
  assert.throws(() => parseAllocationDraft(draft), /Target percentages must total 100%/);
});
