export function assignmentsForPortfolio(fundManagers, portfolioId) {
  return fundManagers.flatMap((manager) => manager.mandates
    .filter((mandate) => mandate.portfolioId === portfolioId)
    .map((mandate) => ({ managerId: manager.id, amount: mandate.amount })));
}

export function summarizeAssignments(assignments, aum) {
  const assigned = assignments.reduce((sum, item) => sum + Math.round(item.amount * 100), 0) / 100;
  const balance = (Math.round(aum * 100) - Math.round(assigned * 100)) / 100;
  return {
    assigned,
    unassigned: Math.max(0, balance),
    excess: Math.max(0, -balance),
  };
}

export function parseAssignmentDraft(draft, managerIds) {
  const seen = new Set();
  let totalCents = 0;
  return draft.map((item) => {
    if (!managerIds.has(item.managerId)) throw new Error("Choose a fund manager for every assignment.");
    if (seen.has(item.managerId)) throw new Error("A fund manager can only appear once per portfolio.");
    seen.add(item.managerId);
    const text = item.amount.trim();
    const amount = Number(text);
    if (!/^\d+(?:\.\d{1,2})?$/.test(text) || !Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(Math.round(amount * 100))) {
      throw new Error("Enter a positive dollar amount with at most two decimal places. Remove an assignment instead of entering zero.");
    }
    totalCents += Math.round(amount * 100);
    if (!Number.isSafeInteger(totalCents)) throw new Error("The total assigned amount is too large.");
    return { managerId: item.managerId, amount };
  });
}
