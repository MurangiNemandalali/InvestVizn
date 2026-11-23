export function sumBy(items, valueFn) {
  return items.reduce((sum, item) => sum + valueFn(item), 0);
}

export function aumWeighted(portfolios, valueFn) {
  const totalAum = sumBy(portfolios, (p) => p.aum);
  return totalAum ? sumBy(portfolios, (p) => valueFn(p) * p.aum) / totalAum : 0;
}

export function performanceSummary(portfolios) {
  return {
    aum: sumBy(portfolios, (p) => p.aum),
    ytd: aumWeighted(portfolios, (p) => p.ytdReturn),
    excessYtd: aumWeighted(portfolios, (p) => p.ytdReturn - p.benchmarkYtd),
    return1y: aumWeighted(portfolios, (p) => p.return1y),
    excess1y: aumWeighted(portfolios, (p) => p.return1y - p.benchmark1y),
    excess3y: aumWeighted(portfolios, (p) => p.return3y - p.benchmark3y),
    hitRate: portfolios.length
      ? portfolios.filter((p) => p.ytdReturn >= p.benchmarkYtd).length / portfolios.length
      : 0,
    annualFees: sumBy(portfolios, (p) => (p.aum * p.feeBps) / 10_000),
  };
}

// Aggregates a weighted breakdown (e.g. allocation or regions) across portfolios by AUM.
export function aggregateBreakdown(portfolios, listKey, labelKey, valueKeys) {
  const totalAum = sumBy(portfolios, (p) => p.aum);
  const totals = new Map();
  for (const portfolio of portfolios) {
    for (const row of portfolio[listKey]) {
      const entry = totals.get(row[labelKey]) ?? Object.fromEntries([[labelKey, row[labelKey]], ...valueKeys.map((k) => [k, 0])]);
      for (const key of valueKeys) entry[key] += (row[key] * portfolio.aum) / totalAum;
      totals.set(row[labelKey], entry);
    }
  }
  return [...totals.values()].toSorted((a, b) => b[valueKeys[0]] - a[valueKeys[0]]);
}

export function formatBp(ratio) {
  const points = Math.round(ratio * 10_000);
  return `${points > 0 ? "+" : ""}${points} bp`;
}

export function daysBetween(fromIso, toIso) {
  return Math.round((new Date(toIso) - new Date(fromIso)) / (24 * 60 * 60 * 1000));
}

export const ASSET_CLASS_COLORS = {
  "US Equity": "#c97a4e",
  "International Equity": "#e3ab86",
  "Emerging Markets Equity": "#9a5434",
  "Government Bonds": "#5aa9e6",
  "Corporate Credit": "#8fc6f0",
  "Municipal Bonds": "#3d7fb3",
  "Private Credit": "#c38dd6",
  Alternatives: "#9d6fb3",
  "Real Assets": "#7fc8a9",
  Cash: "#8f857a",
};
