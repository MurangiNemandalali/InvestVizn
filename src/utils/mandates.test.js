import { strict as assert } from "node:assert";
import { test } from "node:test";
import { assignmentsForPortfolio, parseAssignmentDraft, summarizeAssignments } from "./mandates.js";

test("collects each portfolio's external assignments without altering source data", () => {
  const managers = [
    { id: "m1", mandates: [{ portfolioId: "p1", amount: 100 }, { portfolioId: "p2", amount: 50 }] },
    { id: "m2", mandates: [{ portfolioId: "p1", amount: 25 }] },
  ];
  const result = assignmentsForPortfolio(managers, "p1");
  assert.deepEqual(result, [{ managerId: "m1", amount: 100 }, { managerId: "m2", amount: 25 }]);
  result[0].amount = 999;
  assert.equal(managers[0].mandates[0].amount, 100);
});

test("validates managers and currency inputs while permitting an empty or over-AUM scenario", () => {
  const ids = new Set(["m1", "m2"]);
  const valid = parseAssignmentDraft([{ managerId: "m1", amount: "70.25" }, { managerId: "m2", amount: "40.75" }], ids);
  assert.deepEqual(summarizeAssignments(valid, 100), { assigned: 111, unassigned: 0, excess: 11 });
  assert.deepEqual(summarizeAssignments([], 100), { assigned: 0, unassigned: 100, excess: 0 });
  assert.deepEqual(parseAssignmentDraft([], ids), []);
  assert.throws(() => parseAssignmentDraft([{ managerId: "", amount: "1" }], ids), /Choose a fund manager/);
  assert.throws(() => parseAssignmentDraft([{ managerId: "m1", amount: "1" }, { managerId: "m1", amount: "2" }], ids), /only appear once/);
  for (const amount of ["", "0", "-1", "1.001", "1e2", "Infinity", "999999999999999999"]) {
    assert.throws(() => parseAssignmentDraft([{ managerId: "m1", amount }], ids), /positive dollar amount/);
  }
});

test("calculates cent-accurate unassigned and excess balances", () => {
  const items = [{ amount: 0.1 }, { amount: 0.2 }];
  assert.deepEqual(summarizeAssignments(items, 0.3), { assigned: 0.3, unassigned: 0, excess: 0 });
  assert.deepEqual(summarizeAssignments(items, 0.5), { assigned: 0.3, unassigned: 0.2, excess: 0 });
});
