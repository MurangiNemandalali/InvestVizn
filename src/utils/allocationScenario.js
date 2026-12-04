export function allocationToDraft(allocation) {
  return allocation.map((item) => ({
    assetClass: item.assetClass,
    current: String(Number((item.current * 100).toPrecision(12))),
    target: String(Number((item.target * 100).toPrecision(12))),
  }));
}

export function parseAllocationDraft(draft) {
  const parsed = draft.map((item) => {
    const values = {};
    for (const field of ["current", "target"]) {
      const text = item[field].trim();
      const value = Number(text);
      if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) || !Number.isFinite(value) || value < 0 || value > 100) {
        throw new Error(`${item.assetClass}: enter a ${field} percentage between 0 and 100.`);
      }
      values[field] = value;
    }
    return { assetClass: item.assetClass, ...values };
  });
  for (const field of ["current", "target"]) {
    const total = parsed.reduce((sum, item) => sum + item[field], 0);
    if (Math.abs(total - 100) > 0.000001) {
      throw new Error(`${field === "current" ? "Current" : "Target"} percentages must total 100% (currently ${Number(total.toFixed(6))}%).`);
    }
  }
  return parsed.map((item) => ({ ...item, current: item.current / 100, target: item.target / 100 }));
}
