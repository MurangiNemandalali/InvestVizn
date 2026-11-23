// Deep links into InvestVizn pages for common tasks.
export const workspaceShortcuts = [
  { to: "/meetings?mode=new", label: "Write a meeting note", icon: "✍️" },
  { to: "/meetings?type=fundManager", label: "Fund manager meeting notes", icon: "📋" },
  { to: "/meetings?type=client", label: "Client meeting notes", icon: "🏛️" },
  { to: "/taa?view=sa", label: "SA multi-asset TAA", icon: "🇿🇦" },
  { to: "/taa?view=global", label: "Global TAA", icon: "🌍" },
  { to: "/schedule", label: "Upcoming meetings & flights", icon: "✈️" },
];

// Curated external sites. Keep URLs to stable landing pages.
export const LINK_CATEGORIES = [
  { id: "rates", label: "Central banks & rates", icon: "🏦" },
  { id: "economy", label: "Economic data", icon: "📊" },
  { id: "markets", label: "Markets & news", icon: "📰" },
  { id: "research", label: "Funds, indices & filings", icon: "🔎" },
  { id: "regulation", label: "Regulation & industry", icon: "⚖️" },
  { id: "productivity", label: "Calendar & travel", icon: "🧳" },
];

export const externalLinks = [
  // Central banks & rates
  { id: "fomc", category: "rates", name: "FOMC meeting calendar", url: "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm", description: "Fed meeting dates, statements, minutes and projections." },
  { id: "fedwatch", category: "rates", name: "CME FedWatch", url: "https://www.cmegroup.com/markets/interest-rates/cme-fedwatch-tool.html", description: "Market-implied probabilities for the next Fed Funds move." },
  { id: "treasury-yields", category: "rates", name: "US Treasury yield curve", url: "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/TextView?type=daily_treasury_yield_curve", description: "Daily par yield curve rates from the US Treasury." },
  { id: "sarb", category: "rates", name: "South African Reserve Bank", url: "https://www.resbank.co.za/", description: "Repo rate decisions, MPC statements and SA market data." },
  { id: "ecb", category: "rates", name: "European Central Bank", url: "https://www.ecb.europa.eu/", description: "ECB policy rates, press conferences and euro area statistics." },
  { id: "boe", category: "rates", name: "Bank of England", url: "https://www.bankofengland.co.uk/", description: "Bank Rate decisions and Monetary Policy Reports." },

  // Economic data
  { id: "fred", category: "economy", name: "FRED", url: "https://fred.stlouisfed.org/", description: "St. Louis Fed database with 800k+ economic time series." },
  { id: "bls-cpi", category: "economy", name: "BLS — Consumer Price Index", url: "https://www.bls.gov/cpi/", description: "US CPI releases and release schedule." },
  { id: "bea", category: "economy", name: "Bureau of Economic Analysis", url: "https://www.bea.gov/", description: "US GDP, PCE inflation and personal income." },
  { id: "statssa", category: "economy", name: "Stats SA", url: "https://www.statssa.gov.za/", description: "South African CPI, GDP and labour market statistics." },
  { id: "imf-weo", category: "economy", name: "IMF World Economic Outlook", url: "https://www.imf.org/en/Publications/WEO", description: "Global growth and inflation forecasts by country." },
  { id: "econ-calendar", category: "economy", name: "Trading Economics calendar", url: "https://tradingeconomics.com/calendar", description: "Global economic release calendar with consensus forecasts." },

  // Markets & news
  { id: "bloomberg", category: "markets", name: "Bloomberg Markets", url: "https://www.bloomberg.com/markets", description: "Market news, rates, currencies and commodities." },
  { id: "reuters", category: "markets", name: "Reuters Markets", url: "https://www.reuters.com/markets/", description: "Breaking market and economic news." },
  { id: "ft", category: "markets", name: "Financial Times Markets", url: "https://www.ft.com/markets", description: "Global markets coverage and analysis." },
  { id: "wsj", category: "markets", name: "WSJ Markets", url: "https://www.wsj.com/finance", description: "US markets, stocks and economy news." },
  { id: "yahoo", category: "markets", name: "Yahoo Finance", url: "https://finance.yahoo.com/", description: "Free quotes, charts and company fundamentals." },
  { id: "jse", category: "markets", name: "Johannesburg Stock Exchange", url: "https://www.jse.co.za/", description: "JSE market data, indices and company announcements." },

  // Funds, indices & filings
  { id: "edgar", category: "research", name: "SEC EDGAR full-text search", url: "https://www.sec.gov/edgar/search/", description: "Company filings: 10-K, 10-Q, 13F and fund holdings." },
  { id: "iapd", category: "research", name: "SEC adviser search (IAPD)", url: "https://adviserinfo.sec.gov/", description: "Form ADV and disciplinary history for fund manager due diligence." },
  { id: "morningstar", category: "research", name: "Morningstar", url: "https://www.morningstar.com/", description: "Fund ratings, holdings and manager research." },
  { id: "msci", category: "research", name: "MSCI Indexes", url: "https://www.msci.com/indexes", description: "Index factsheets and performance for MSCI benchmarks." },
  { id: "spdji", category: "research", name: "S&P Dow Jones Indices", url: "https://www.spglobal.com/spdji/", description: "S&P 500 and other benchmark data, including SPIVA reports." },
  { id: "ftse-russell", category: "research", name: "FTSE Russell", url: "https://www.lseg.com/en/ftse-russell", description: "FTSE and Russell index data and methodology." },

  // Regulation & industry
  { id: "sec", category: "regulation", name: "US SEC", url: "https://www.sec.gov/", description: "US securities regulation, rules and enforcement actions." },
  { id: "finra", category: "regulation", name: "FINRA", url: "https://www.finra.org/", description: "Broker-dealer rules and BrokerCheck." },
  { id: "fsca", category: "regulation", name: "FSCA", url: "https://www.fsca.co.za/", description: "South Africa's Financial Sector Conduct Authority." },
  { id: "cfa", category: "regulation", name: "CFA Institute", url: "https://www.cfainstitute.org/", description: "GIPS standards, ethics and research." },

  // Calendar & travel
  { id: "gcal", category: "productivity", name: "Google Calendar", url: "https://calendar.google.com/", description: "Open your Google calendar." },
  { id: "outlook", category: "productivity", name: "Outlook Calendar", url: "https://outlook.office.com/calendar/", description: "Open your Microsoft 365 calendar." },
  { id: "teams", category: "productivity", name: "Microsoft Teams", url: "https://teams.microsoft.com/", description: "Join client and fund manager calls." },
  { id: "flightaware", category: "productivity", name: "FlightAware", url: "https://www.flightaware.com/", description: "Live flight status and delays." },
  { id: "worldclock", category: "productivity", name: "World Clock", url: "https://www.timeanddate.com/worldclock/", description: "Time zones for scheduling across regions." },
];
