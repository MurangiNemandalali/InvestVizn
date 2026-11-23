// SAMPLE DATA ONLY: values are illustrative and not live market data.

// FOMC target-range decisions (upper bound, %). Entries after 2025 are mock.
export const fomcDecisions = [
  { date: "2022-03-17", upper: 0.5, change: 0.25 },
  { date: "2022-05-05", upper: 1.0, change: 0.5 },
  { date: "2022-06-16", upper: 1.75, change: 0.75 },
  { date: "2022-07-28", upper: 2.5, change: 0.75 },
  { date: "2022-09-22", upper: 3.25, change: 0.75 },
  { date: "2022-11-03", upper: 4.0, change: 0.75 },
  { date: "2022-12-15", upper: 4.5, change: 0.5 },
  { date: "2023-02-02", upper: 4.75, change: 0.25 },
  { date: "2023-03-23", upper: 5.0, change: 0.25 },
  { date: "2023-05-04", upper: 5.25, change: 0.25 },
  { date: "2023-07-27", upper: 5.5, change: 0.25 },
  { date: "2024-09-19", upper: 5.0, change: -0.5 },
  { date: "2024-11-08", upper: 4.75, change: -0.25 },
  { date: "2024-12-19", upper: 4.5, change: -0.25 },
  { date: "2025-09-18", upper: 4.25, change: -0.25 },
  { date: "2025-10-30", upper: 4.0, change: -0.25 },
  { date: "2025-12-11", upper: 3.75, change: -0.25 },
  { date: "2026-03-19", upper: 3.5, change: -0.25 },
  { date: "2026-06-18", upper: 3.25, change: -0.25 },
];

const INITIAL_UPPER = 0.25;
const EFFECTIVE_SPREAD_BELOW_UPPER = 0.17;

function buildMonthlySeries(start, end) {
  const series = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
    const lastDecision = fomcDecisions.filter((d) => new Date(d.date) <= monthEnd).at(-1);
    const upper = lastDecision ? lastDecision.upper : INITIAL_UPPER;
    series.push({
      date: `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`,
      upper,
      lower: upper - 0.25,
      effective: Number((upper - EFFECTIVE_SPREAD_BELOW_UPPER).toFixed(2)),
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return series;
}

export const fedFundsHistory = buildMonthlySeries(new Date(2022, 0, 1), new Date(2026, 10, 1));

export const nextFomcMeeting = {
  date: "2026-12-09",
  label: "Dec 8–9, 2026",
  probabilities: [
    { outcome: "Hold at 3.00–3.25%", probability: 0.62 },
    { outcome: "Cut 25 bp", probability: 0.35 },
    { outcome: "Cut 50 bp", probability: 0.03 },
  ],
};

export const treasuryYieldCurve = [
  { tenor: "1M", current: 3.18, yearAgo: 3.92 },
  { tenor: "3M", current: 3.12, yearAgo: 3.85 },
  { tenor: "6M", current: 3.05, yearAgo: 3.74 },
  { tenor: "1Y", current: 3.01, yearAgo: 3.6 },
  { tenor: "2Y", current: 3.08, yearAgo: 3.52 },
  { tenor: "5Y", current: 3.42, yearAgo: 3.66 },
  { tenor: "10Y", current: 3.96, yearAgo: 4.08 },
  { tenor: "30Y", current: 4.58, yearAgo: 4.68 },
];

export const keyIndicators = [
  { id: "sp500", label: "S&P 500", value: 6842.15, change: 0.0124, format: "index", group: "Markets" },
  { id: "nasdaq", label: "Nasdaq Composite", value: 23104.6, change: 0.0158, format: "index", group: "Markets" },
  { id: "vix", label: "VIX", value: 15.42, change: -0.061, format: "index", group: "Markets" },
  { id: "dxy", label: "US Dollar Index", value: 98.73, change: -0.0021, format: "index", group: "Markets" },
  { id: "gold", label: "Gold ($/oz)", value: 3985.4, change: 0.0047, format: "currency", group: "Commodities" },
  { id: "wti", label: "WTI Crude ($/bbl)", value: 61.82, change: -0.0135, format: "currency", group: "Commodities" },
  { id: "cpi", label: "CPI YoY", value: 2.7, change: -0.1, format: "percentPoint", group: "Economy" },
  { id: "corePce", label: "Core PCE YoY", value: 2.6, change: -0.1, format: "percentPoint", group: "Economy" },
  { id: "unemployment", label: "Unemployment Rate", value: 4.4, change: 0.1, format: "percentPoint", group: "Economy" },
  { id: "gdp", label: "Real GDP (QoQ ann.)", value: 2.1, change: 0.3, format: "percentPoint", group: "Economy" },
];

export const upcomingEvents = [
  { date: "2026-11-25", event: "Core PCE Price Index (Oct)", importance: "High" },
  { date: "2026-11-26", event: "Q3 GDP — Second Estimate", importance: "Medium" },
  { date: "2026-12-04", event: "Nonfarm Payrolls (Nov)", importance: "High" },
  { date: "2026-12-08", event: "FOMC Meeting Begins", importance: "High" },
  { date: "2026-12-09", event: "FOMC Rate Decision & SEP", importance: "High" },
  { date: "2026-12-10", event: "CPI (Nov)", importance: "High" },
];
