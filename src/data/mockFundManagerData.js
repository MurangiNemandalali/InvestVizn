// External fund managers (asset managers / sub-advisors) hired to run money
// inside client portfolios. `mandates` records how much of each portfolio is
// invested with the manager; `relationshipOwnerId` is the internal PM who
// oversees the relationship.

export const FUND_REVIEW_STATUSES = ["Retain", "Monitor", "Watch List", "Under Review", "Terminate"];

export const fundManagers = [
  {
    id: "fm1", firm: "Northstar Asset Management", strategy: "Global Quality Equity", assetClass: "Global Equity",
    vehicle: "Separate account", benchmark: "MSCI ACWI", hq: "Boston, MA", founded: 1998, firmAum: 182_000_000_000,
    hiredDate: "2015-04-01", liquidity: "Daily", feeBps: 42, performanceFee: null, relationshipOwnerId: "m1",
    keyPeople: [{ name: "Catherine Hale", role: "CIO & lead PM" }, { name: "Marcus Webb", role: "Co-PM" }],
    ytdReturn: 0.151, return1y: 0.178, return3y: 0.118, return5y: 0.121,
    benchmarkYtd: 0.128, benchmark1y: 0.158, benchmark3y: 0.104, benchmark5y: 0.109,
    trackingError: 0.031, maxDrawdown: -0.142, sharpe3y: 0.84,
    mandates: [{ portfolioId: "p1", amount: 400_000_000 }, { portfolioId: "p9", amount: 150_000_000 }, { portfolioId: "p10", amount: 120_000_000 }],
  },
  {
    id: "fm2", firm: "Bluewater Capital", strategy: "US Large Cap Growth", assetClass: "US Equity",
    vehicle: "Separate account", benchmark: "Russell 1000 Growth", hq: "San Francisco, CA", founded: 2004, firmAum: 64_000_000_000,
    hiredDate: "2016-09-01", liquidity: "Daily", feeBps: 38, performanceFee: null, relationshipOwnerId: "m2",
    keyPeople: [{ name: "Daniel Ortiz", role: "Lead PM" }, { name: "Grace Lin", role: "Director of Research" }],
    ytdReturn: 0.189, return1y: 0.214, return3y: 0.162, return5y: 0.158,
    benchmarkYtd: 0.176, benchmark1y: 0.205, benchmark3y: 0.155, benchmark5y: 0.151,
    trackingError: 0.042, maxDrawdown: -0.218, sharpe3y: 0.91,
    mandates: [{ portfolioId: "p2", amount: 300_000_000 }, { portfolioId: "p9", amount: 100_000_000 }],
  },
  {
    id: "fm3", firm: "Lotus Emerging Markets Partners", strategy: "EM Equity Opportunities", assetClass: "Emerging Markets Equity",
    vehicle: "Commingled fund", benchmark: "MSCI EM", hq: "Singapore", founded: 2009, firmAum: 21_000_000_000,
    hiredDate: "2018-01-15", liquidity: "Daily", feeBps: 75, performanceFee: null, relationshipOwnerId: "m3",
    keyPeople: [{ name: "Arjun Mehta", role: "Founder & CIO" }, { name: "Wei Zhang", role: "Head of China research (departed Aug 2026)" }],
    ytdReturn: 0.089, return1y: 0.114, return3y: 0.049, return5y: 0.061,
    benchmarkYtd: 0.112, benchmark1y: 0.139, benchmark3y: 0.068, benchmark5y: 0.066,
    trackingError: 0.058, maxDrawdown: -0.276, sharpe3y: 0.21,
    mandates: [{ portfolioId: "p3", amount: 250_000_000 }, { portfolioId: "p1", amount: 70_000_000 }, { portfolioId: "p10", amount: 40_000_000 }],
  },
  {
    id: "fm4", firm: "Keystone Fixed Income", strategy: "Core Plus Fixed Income", assetClass: "Fixed Income",
    vehicle: "Separate account", benchmark: "Bloomberg US Aggregate", hq: "New York, NY", founded: 1991, firmAum: 240_000_000_000,
    hiredDate: "2010-02-01", liquidity: "Daily", feeBps: 22, performanceFee: null, relationshipOwnerId: "m4",
    keyPeople: [{ name: "Robert Lang", role: "Head of Fixed Income" }, { name: "Nina Alvarez", role: "Lead PM, Core Plus" }],
    ytdReturn: 0.064, return1y: 0.075, return3y: 0.034, return5y: 0.021,
    benchmarkYtd: 0.058, benchmark1y: 0.066, benchmark3y: 0.027, benchmark5y: 0.012,
    trackingError: 0.011, maxDrawdown: -0.151, sharpe3y: 0.32,
    mandates: [{ portfolioId: "p5", amount: 600_000_000 }, { portfolioId: "p9", amount: 120_000_000 }, { portfolioId: "p11", amount: 80_000_000 }],
  },
  {
    id: "fm5", firm: "Sterling Credit Advisors", strategy: "Investment Grade Corporate", assetClass: "Fixed Income",
    vehicle: "Separate account", benchmark: "Bloomberg US Credit", hq: "Chicago, IL", founded: 2001, firmAum: 48_000_000_000,
    hiredDate: "2014-03-01", liquidity: "Daily", feeBps: 26, performanceFee: null, relationshipOwnerId: "m8",
    keyPeople: [{ name: "Helen Brooks", role: "Lead PM" }, { name: "Tom Fischer", role: "Head of Credit Research" }],
    ytdReturn: 0.063, return1y: 0.072, return3y: 0.031, return5y: 0.018,
    benchmarkYtd: 0.064, benchmark1y: 0.074, benchmark3y: 0.033, benchmark5y: 0.019,
    trackingError: 0.009, maxDrawdown: -0.168, sharpe3y: 0.18,
    mandates: [{ portfolioId: "p7", amount: 300_000_000 }, { portfolioId: "p11", amount: 60_000_000 }],
  },
  {
    id: "fm6", firm: "Granite Municipal Advisors", strategy: "Tax-Exempt Intermediate", assetClass: "Fixed Income",
    vehicle: "Separate account", benchmark: "Bloomberg Municipal 1–15Y", hq: "Philadelphia, PA", founded: 1996, firmAum: 9_500_000_000,
    hiredDate: "2019-06-01", liquidity: "Daily", feeBps: 30, performanceFee: null, relationshipOwnerId: "m8",
    keyPeople: [{ name: "Paul Donnelly", role: "Lead PM (retiring Dec 2026)" }, { name: "Sophie Grant", role: "Co-PM" }],
    ytdReturn: 0.033, return1y: 0.041, return3y: 0.017, return5y: 0.012,
    benchmarkYtd: 0.041, benchmark1y: 0.052, benchmark3y: 0.025, benchmark5y: 0.018,
    trackingError: 0.012, maxDrawdown: -0.094, sharpe3y: -0.12,
    mandates: [{ portfolioId: "p8", amount: 150_000_000 }],
  },
  {
    id: "fm7", firm: "Aurora Macro Partners", strategy: "Discretionary Global Macro", assetClass: "Hedge Fund",
    vehicle: "Limited partnership", benchmark: "HFRI Macro", hq: "London, UK", founded: 2011, firmAum: 14_000_000_000,
    hiredDate: "2016-09-01", liquidity: "Monthly, 30 days' notice", feeBps: 150, performanceFee: "15% over cash", relationshipOwnerId: "m9",
    keyPeople: [{ name: "James Whitaker", role: "Founder & CIO" }, { name: "Isabelle Moreau", role: "Head of Risk" }],
    ytdReturn: 0.082, return1y: 0.091, return3y: 0.071, return5y: 0.079,
    benchmarkYtd: 0.068, benchmark1y: 0.072, benchmark3y: 0.058, benchmark5y: 0.061,
    trackingError: 0.054, maxDrawdown: -0.064, sharpe3y: 0.77,
    mandates: [{ portfolioId: "p12", amount: 300_000_000 }],
  },
  {
    id: "fm8", firm: "Crescent Point Capital", strategy: "Direct Lending Fund IV", assetClass: "Private Credit",
    vehicle: "Closed-end LP", benchmark: "Cliffwater Direct Lending", hq: "New York, NY", founded: 2013, firmAum: 11_000_000_000,
    hiredDate: "2022-02-01", liquidity: "Closed-end (2030 term)", feeBps: 125, performanceFee: "10% over 6% hurdle", relationshipOwnerId: "m10",
    keyPeople: [{ name: "Victor Shah", role: "Managing Partner" }, { name: "Rachel Kim", role: "Head of Underwriting" }],
    ytdReturn: 0.084, return1y: 0.109, return3y: 0.097, return5y: null,
    benchmarkYtd: 0.098, benchmark1y: 0.121, benchmark3y: 0.109, benchmark5y: null,
    trackingError: 0.024, maxDrawdown: -0.038, sharpe3y: 1.02,
    mandates: [{ portfolioId: "p13", amount: 350_000_000 }],
  },
  {
    id: "fm9", firm: "Evergreen Infrastructure Partners", strategy: "Core Infrastructure Fund", assetClass: "Real Assets",
    vehicle: "Open-end fund", benchmark: "CPI + 4%", hq: "Toronto, Canada", founded: 2007, firmAum: 33_000_000_000,
    hiredDate: "2020-10-01", liquidity: "Quarterly, 90 days' notice", feeBps: 95, performanceFee: "10% over 8% hurdle", relationshipOwnerId: "m10",
    keyPeople: [{ name: "Laura Mitchell", role: "Head of Infrastructure" }, { name: "Owen Price", role: "Portfolio Manager" }],
    ytdReturn: 0.061, return1y: 0.076, return3y: 0.071, return5y: null,
    benchmarkYtd: 0.067, benchmark1y: 0.074, benchmark3y: 0.07, benchmark5y: null,
    trackingError: 0.046, maxDrawdown: -0.071, sharpe3y: 0.58,
    mandates: [{ portfolioId: "p14", amount: 200_000_000 }],
  },
  {
    id: "fm10", firm: "Pinnacle Index Solutions", strategy: "Passive Index Suite", assetClass: "Multi-Asset Index",
    vehicle: "Collective investment trust", benchmark: "Underlying indices", hq: "Valley Forge, PA", founded: 1985, firmAum: 1_900_000_000_000,
    hiredDate: "2017-01-01", liquidity: "Daily", feeBps: 3, performanceFee: null, relationshipOwnerId: "m7",
    keyPeople: [{ name: "Index team", role: "Team-managed" }],
    ytdReturn: 0.1265, return1y: 0.1503, return3y: 0.0942, return5y: 0.0871,
    benchmarkYtd: 0.1268, benchmark1y: 0.1506, benchmark3y: 0.0945, benchmark5y: 0.0874,
    trackingError: 0.0004, maxDrawdown: -0.188, sharpe3y: 0.69,
    mandates: [{ portfolioId: "p10", amount: 400_000_000 }, { portfolioId: "p2", amount: 150_000_000 }, { portfolioId: "p11", amount: 50_000_000 }],
  },
];

// Qualitative scores are 1–5.
export const fundManagerReviews = {
  fm1: {
    status: "Retain", lastReview: "2026-09-30", nextReview: "2027-03-31", lastOnsite: "2026-05-14", operationalDD: "Pass",
    scores: { performance: 5, process: 5, people: 4, risk: 4, operations: 5, fees: 4 },
    strengths: ["+230 bp YTD and +140 bp annualised over 3 years vs ACWI", "Repeatable quality-growth process, low style drift", "Clean operational due diligence"],
    concerns: ["Capacity: firm AUM in the strategy up 40% in two years"],
    notes: [
      { date: "2026-09-30", author: "Investment Committee", text: "Retain. Ask Northstar for a written capacity limit for the strategy at the next meeting." },
      { date: "2026-05-14", author: "Sarah Mitchell", text: "On-site visit in Boston. Team stable; research process unchanged since hire." },
    ],
  },
  fm2: {
    status: "Retain", lastReview: "2026-09-30", nextReview: "2027-03-31", lastOnsite: "2026-03-20", operationalDD: "Pass",
    scores: { performance: 4, process: 4, people: 4, risk: 3, operations: 4, fees: 4 },
    strengths: ["Ahead of Russell 1000 Growth over 1, 3 and 5 years", "Responsive client service and transparent reporting"],
    concerns: ["High mega-cap tech concentration (top 10 = 58%)", "Drawdown of -21.8% in the 2025 sell-off"],
    notes: [
      { date: "2026-09-30", author: "Investment Committee", text: "Retain. Risk to report the overlap between Bluewater and our internal US Large Cap book." },
    ],
  },
  fm3: {
    status: "Watch List", lastReview: "2026-10-20", nextReview: "2027-01-31", lastOnsite: "2026-02-11", operationalDD: "Pass with findings",
    scores: { performance: 2, process: 3, people: 2, risk: 3, operations: 3, fees: 3 },
    strengths: ["Strong long-term record in India and Southeast Asia", "Fees cut by 5 bp at the 2025 renewal"],
    concerns: ["Behind MSCI EM by 230 bp YTD and 190 bp annualised over 3 years", "Head of China research left in August 2026", "Trade allocation finding from the 2026 operational review still open"],
    notes: [
      { date: "2026-10-20", author: "Investment Committee", text: "Placed on Watch List. Want the China research succession plan and the trade allocation fix before the January review." },
      { date: "2026-08-19", author: "Priya Nair", text: "Lotus confirmed Wei Zhang's departure. Coverage temporarily moved to the CIO." },
      { date: "2026-02-11", author: "Operations DD", text: "Found an allocation policy gap for IPO shares across accounts. Remediation promised by Q3." },
    ],
  },
  fm4: {
    status: "Retain", lastReview: "2026-08-28", nextReview: "2027-02-28", lastOnsite: "2026-06-03", operationalDD: "Pass",
    scores: { performance: 4, process: 5, people: 5, risk: 5, operations: 5, fees: 5 },
    strengths: ["Consistent excess returns with very low tracking error", "Deep team and very low fees for the size of the mandate"],
    concerns: [],
    notes: [
      { date: "2026-08-28", author: "Investment Committee", text: "Retain. Consider giving Keystone some of the IG credit mandate." },
    ],
  },
  fm5: {
    status: "Monitor", lastReview: "2026-10-05", nextReview: "2027-01-15", lastOnsite: "2025-11-12", operationalDD: "Pass",
    scores: { performance: 3, process: 3, people: 3, risk: 4, operations: 4, fees: 3 },
    strengths: ["Disciplined credit research; no defaults since hire"],
    concerns: ["Slightly behind Bloomberg US Credit over every period, after fees", "On-site visit overdue (last one Nov 2025)"],
    notes: [
      { date: "2026-10-05", author: "Elena Rossi", text: "Monitor. Behind by about the fee amount; checking whether it is worth the fee compared with Keystone." },
    ],
  },
  fm6: {
    status: "Terminate", lastReview: "2026-11-12", nextReview: "2026-12-10", lastOnsite: "2026-07-22", operationalDD: "Pass",
    scores: { performance: 2, process: 3, people: 1, risk: 3, operations: 4, fees: 2 },
    strengths: ["Good tax-loss harvesting for the Whitfield account"],
    concerns: ["Lead PM retiring in December 2026 with no proven successor", "Behind the benchmark by 80 bp YTD and 80 bp annualised over 3 years", "High fee for a muni separate account"],
    notes: [
      { date: "2026-11-12", author: "Investment Committee", text: "Decision: terminate. Move the account to a transition manager by January, then run a search for a replacement." },
      { date: "2026-09-02", author: "James Okafor", text: "Granite announced Paul Donnelly's retirement. Sophie Grant has no lead-PM record." },
    ],
  },
  fm7: {
    status: "Retain", lastReview: "2026-09-15", nextReview: "2027-03-15", lastOnsite: "2026-04-08", operationalDD: "Pass",
    scores: { performance: 4, process: 4, people: 4, risk: 5, operations: 4, fees: 3 },
    strengths: ["Positive returns that move independently of equities, with shallow drawdowns", "Independent risk function reporting to the board"],
    concerns: ["Performance fee makes the total cost high (~2.4% in 2025)"],
    notes: [
      { date: "2026-09-15", author: "Investment Committee", text: "Retain. Ask for a lower fee class at the 2027 renewal." },
    ],
  },
  fm8: {
    status: "Under Review", lastReview: "2026-11-10", nextReview: "2026-12-15", lastOnsite: "2026-10-01", operationalDD: "Pass with findings",
    scores: { performance: 2, process: 2, people: 3, risk: 2, operations: 3, fees: 3 },
    strengths: ["Strong network for finding mid-market lending deals"],
    concerns: ["Behind Cliffwater by 140 bp YTD and 120 bp annualised over 3 years", "Two loans on the credit watch list (4.9% of NAV)", "Valuation policy relies on manager marks with no independent valuer"],
    notes: [
      { date: "2026-11-10", author: "Investment Committee", text: "Formal review opened. Decide at the December IC whether to commit to Fund V." },
      { date: "2026-10-02", author: "Risk", text: "Two borrowers moved to the credit watch list. Asked for third-party valuations." },
      { date: "2026-08-21", author: "Ravi Patel", text: "Asked Crescent Point about underwriting standards. They will add a second sign-off on new deals." },
    ],
  },
  fm9: {
    status: "Monitor", lastReview: "2026-09-18", nextReview: "2027-02-15", lastOnsite: "2026-06-25", operationalDD: "Pass",
    scores: { performance: 3, process: 4, people: 4, risk: 4, operations: 4, fees: 3 },
    strengths: ["Diversified toll road, utility and data center assets", "Distributions to investors in line with expectations"],
    concerns: ["Behind CPI + 4% YTD as rate rises hit valuations", "Redemption queue built up in Q2 2026"],
    notes: [
      { date: "2026-09-18", author: "Investment Committee", text: "Monitor. Redemption queue has cleared; check again once Q4 valuations are in." },
    ],
  },
  fm10: {
    status: "Retain", lastReview: "2026-08-28", nextReview: "2027-08-28", lastOnsite: "2025-09-10", operationalDD: "Pass",
    scores: { performance: 5, process: 5, people: 4, risk: 5, operations: 5, fees: 5 },
    strengths: ["Tracks its indices within ~3 bp at a 3 bp fee", "Can handle very large inflows"],
    concerns: [],
    notes: [
      { date: "2026-08-28", author: "Michael Brennan", text: "Annual check complete. Tracking difference and securities lending income are within expectations." },
    ],
  },
};
