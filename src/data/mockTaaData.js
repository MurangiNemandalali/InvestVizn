// SAMPLE DATA ONLY: house Tactical Asset Allocation (TAA) views.
// Positioning uses a -2..+2 scale: 0 = neutral, ±1 = 1–2% and ±2 = 2–4% over/underweight.
// `current` = current positioning, `view0to6` = 0–6 month view, `view6to12` = 6–12 month view.
// Forecasts are percentages; `forecasts` lines up with `forecastYears` (null = no forecast that year).

export const TAA_SCALE = [-2, -1, 0, 1, 2];

export const TAA_SCALE_NOTES = [
  { label: "0", text: "Neutral" },
  { label: "+/-1", text: "1% to 2% over/underweight" },
  { label: "+/-2", text: "2% to 4% over/underweight" },
];

const forecastYears = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];

const forecasts = {
  "SA Equities": { history: [11.5, 12.5, 12.5, 11.5, 14.0, 14.0, 14.0, 11.6], oneYear: 43.6 },
  "SA Bonds": { history: [8.5, 9.0, 10.0, 10.0, 10.5, 10.5, 11.0, 7.5], oneYear: 11.1 },
  "SA ILB": { history: [8.0, 8.5, 9.0, 9.0, 9.5, 9.8, 10.0, 7.0], oneYear: 10.8 },
  "SA Property": { history: [10.5, 12.0, 13.0, 12.0, 13.0, 13.5, 13.5, 11.5], oneYear: 14.9 },
  "SA Cash": { history: [7.0, 7.0, 6.0, 6.0, 4.5, 7.5, 7.5, 5.5], oneYear: 7.5 },
  "DM Equity": { history: [11.0, 11.0, 10.5, 11.0, 10.5, 11.5, 11.5, 10.5], oneYear: 17.5 },
  "EM Equity": { history: [12.0, 12.5, 12.5, 12.0, 12.5, 13.5, 12.5, 9.5], oneYear: 54.7 },
  "Global Bonds": { history: [6.5, 6.5, 6.5, 6.5, 7.0, 8.3, 8.3, 5.5], oneYear: 5.0 },
  "Global ILB": { history: [6.8, 6.5, 6.0, 6.0, 6.5, 7.8, 7.8, 5.0], oneYear: 5.8 },
  "Global Infrastructure": { history: [null, null, null, null, null, null, null, null], oneYear: 11.1 },
  "Global Property": { history: [10.0, 9.0, 10.0, 10.0, 11.0, 11.0, 11.0, 7.5], oneYear: 7.5 },
  "Global Cash": { history: [6.8, 6.0, 5.3, 6.5, 5.5, 7.5, 7.5, 5.5], oneYear: 4.3 },
};

function row(assetClass, current, view0to6 = current, view6to12 = view0to6) {
  return { assetClass, current, view0to6, view6to12, ...forecasts[assetClass] };
}

const inflation = { history: [5.5, 5.5, 5.0, 5.0, 5.5, 5.5, 5.5, null], oneYear: 4.0 };

export const taaViews = [
  {
    id: "sa",
    name: "SA Multi-Asset",
    title: "TAA: November 2026",
    forecastYears,
    oneYearLabel: "11'2026",
    rows: [
      row("SA Equities", 1),
      row("SA Bonds", 0),
      row("SA ILB", 0),
      row("SA Property", 0),
      row("SA Cash", -2),
      row("DM Equity", 1),
      row("EM Equity", 2),
      row("Global Bonds", 0),
      row("Global ILB", 1),
      row("Global Infrastructure", 0),
      row("Global Property", -1),
      row("Global Cash", -2),
    ],
    summaryRows: [{ assetClass: "International", current: 1, view0to6: 1, view6to12: 1 }],
    inflation,
  },
  {
    id: "global",
    name: "Global",
    title: "Global TAA: November 2026",
    forecastYears,
    oneYearLabel: "10'2026",
    rows: [
      row("DM Equity", 1),
      row("EM Equity", 2),
      row("Global Bonds", 0),
      row("Global ILB", 1, 0, 0),
      row("Global Infrastructure", 0),
      row("Global Property", -1),
      row("Global Cash", -2),
    ],
    summaryRows: [],
    inflation: null,
  },
];
