// SAMPLE DATA ONLY: invented, illustrative headlines. They are not real articles.
// "url" points to each publisher's section page, not to a specific story.

export const NEWS_FEEDS = [
  { id: "general", label: "General news", icon: "🌐", description: "World, business and policy headlines" },
  { id: "markets", label: "Market news", icon: "💹", description: "From Bloomberg, Reuters, FT, CNBC and more" },
];

export const NEWS_SOURCES = {
  bloomberg: { name: "Bloomberg", url: "https://www.bloomberg.com/markets", color: "#a78bfa" },
  reuters: { name: "Reuters", url: "https://www.reuters.com/", color: "#f59e0b" },
  ft: { name: "Financial Times", url: "https://www.ft.com/", color: "#f9a8d4" },
  cnbc: { name: "CNBC", url: "https://www.cnbc.com/world/", color: "#60a5fa" },
  wsj: { name: "The Wall Street Journal", url: "https://www.wsj.com/", color: "#d1d5db" },
  bbc: { name: "BBC News", url: "https://www.bbc.com/news", color: "#ef4444" },
  ap: { name: "AP News", url: "https://apnews.com/", color: "#f87171" },
  news24: { name: "News24", url: "https://www.news24.com/", color: "#34d399" },
  businessday: { name: "Business Day", url: "https://www.businesslive.co.za/bd/", color: "#fbbf24" },
};

export const sampleNews = [
  // Market news
  {
    id: "n1", feed: "markets", source: "bloomberg", category: "Rates", publishedAt: "2026-11-22T18:40:00+02:00", readMinutes: 4,
    title: "Fed officials signal patience as December FOMC decision draws near",
    summary: "Several policymakers said the 3.00%–3.25% range is close to neutral, and futures now price roughly even odds of a hold at the December meeting.",
    tags: ["Fed", "FOMC", "US"], featured: true,
  },
  {
    id: "n2", feed: "markets", source: "reuters", category: "Equities", publishedAt: "2026-11-22T16:05:00+02:00", readMinutes: 3,
    title: "Global stocks edge higher as chipmakers extend rally",
    summary: "MSCI's world index rose for a third session, led by semiconductors after upbeat data-centre spending guidance.",
    tags: ["Equities", "Tech"],
  },
  {
    id: "n3", feed: "markets", source: "ft", category: "Credit", publishedAt: "2026-11-22T14:20:00+02:00", readMinutes: 6,
    title: "Private credit funds face scrutiny over loan valuations",
    summary: "Investors are pressing direct lenders for more detail on marks for watch-list loans as default rates tick up in the middle market.",
    tags: ["Private credit", "Alternatives"],
  },
  {
    id: "n4", feed: "markets", source: "bloomberg", category: "Emerging markets", publishedAt: "2026-11-22T12:10:00+02:00", readMinutes: 4,
    title: "Rand firms as SARB keeps a hawkish tone",
    summary: "The rand gained against the dollar after Reserve Bank commentary pointed to a cautious path for further repo rate cuts.",
    tags: ["South Africa", "FX", "SARB"],
  },
  {
    id: "n5", feed: "markets", source: "cnbc", category: "Rates", publishedAt: "2026-11-22T10:45:00+02:00", readMinutes: 3,
    title: "Treasury curve steepens as 10-year yield climbs",
    summary: "Long-dated yields rose on heavier supply expectations while the two-year was little changed, widening the 2s10s spread.",
    tags: ["Treasuries", "Yield curve"],
  },
  {
    id: "n6", feed: "markets", source: "wsj", category: "Commodities", publishedAt: "2026-11-21T21:30:00+02:00", readMinutes: 5,
    title: "Oil slips as OPEC+ weighs output plans for next year",
    summary: "Brent fell for a second day as traders awaited signals on whether the group will extend voluntary supply curbs.",
    tags: ["Oil", "Commodities"],
  },
  {
    id: "n7", feed: "markets", source: "businessday", category: "Equities", publishedAt: "2026-11-21T17:15:00+02:00", readMinutes: 4,
    title: "JSE all share hits record on resources and banks",
    summary: "Miners tracked firmer metal prices while banks rallied on expectations of steady credit growth into 2027.",
    tags: ["JSE", "South Africa"],
  },
  {
    id: "n8", feed: "markets", source: "reuters", category: "Fixed income", publishedAt: "2026-11-21T13:50:00+02:00", readMinutes: 3,
    title: "Investment-grade issuance on track for busiest November in years",
    summary: "Companies are tapping bond markets ahead of the holiday slowdown, with new deals drawing strong order books.",
    tags: ["Credit", "Issuance"],
  },
  {
    id: "n9", feed: "markets", source: "ft", category: "Asset management", publishedAt: "2026-11-21T09:00:00+02:00", readMinutes: 7,
    title: "Asset owners rethink active managers as fee pressure builds",
    summary: "Pension funds are consolidating manager line-ups and shifting core allocations to index strategies, consultants say.",
    tags: ["Fund managers", "Fees"],
  },
  {
    id: "n10", feed: "markets", source: "bloomberg", category: "Emerging markets", publishedAt: "2026-11-20T19:25:00+02:00", readMinutes: 5,
    title: "EM equity funds see biggest inflows since 2024",
    summary: "Weekly flow data showed renewed appetite for emerging-market stocks, led by India, Korea and Brazil.",
    tags: ["EM", "Fund flows"],
  },

  // General news
  {
    id: "g1", feed: "general", source: "bbc", category: "World", publishedAt: "2026-11-22T19:10:00+02:00", readMinutes: 4,
    title: "G20 finance ministers agree on framework for climate finance reporting",
    summary: "Ministers endorsed common disclosure principles intended to make climate-related investment flows easier to compare across countries.",
    tags: ["G20", "Climate"], featured: true,
  },
  {
    id: "g2", feed: "general", source: "ap", category: "Politics", publishedAt: "2026-11-22T17:30:00+02:00", readMinutes: 3,
    title: "US lawmakers reach tentative deal to avoid year-end funding lapse",
    summary: "Negotiators outlined a short-term spending bill that would keep the government funded into February.",
    tags: ["US", "Fiscal"],
  },
  {
    id: "g3", feed: "general", source: "news24", category: "South Africa", publishedAt: "2026-11-22T15:00:00+02:00", readMinutes: 4,
    title: "Eskom reports longest stretch without load shedding this year",
    summary: "Improved plant availability and new renewable capacity have kept the grid stable through the start of summer.",
    tags: ["South Africa", "Energy"],
  },
  {
    id: "g4", feed: "general", source: "reuters", category: "Technology", publishedAt: "2026-11-22T11:40:00+02:00", readMinutes: 5,
    title: "EU finalises guidance on AI use in financial services",
    summary: "The new guidance sets expectations for model oversight, explainability and record-keeping at banks and asset managers.",
    tags: ["AI", "Regulation", "EU"],
  },
  {
    id: "g5", feed: "general", source: "bbc", category: "Business", publishedAt: "2026-11-21T20:15:00+02:00", readMinutes: 3,
    title: "UK retail sales rise ahead of the holiday season",
    summary: "Shoppers spent more on clothing and electronics in October, beating economists' expectations.",
    tags: ["UK", "Consumer"],
  },
  {
    id: "g6", feed: "general", source: "ap", category: "World", publishedAt: "2026-11-21T14:05:00+02:00", readMinutes: 4,
    title: "Shipping traffic through key trade routes returns to normal levels",
    summary: "Freight operators say transit times have recovered, easing pressure on delivery costs for importers.",
    tags: ["Trade", "Shipping"],
  },
  {
    id: "g7", feed: "general", source: "news24", category: "Business", publishedAt: "2026-11-21T08:30:00+02:00", readMinutes: 3,
    title: "Medium-term budget update points to narrower deficit",
    summary: "Treasury officials projected improved revenue collection and a gradual stabilisation of debt over three years.",
    tags: ["South Africa", "Fiscal"],
  },
  {
    id: "g8", feed: "general", source: "reuters", category: "Travel", publishedAt: "2026-11-20T16:45:00+02:00", readMinutes: 2,
    title: "Airlines add capacity on Johannesburg–London and New York routes",
    summary: "Carriers are adding frequencies for the December peak as business travel demand stays firm.",
    tags: ["Travel", "Airlines"],
  },
];
