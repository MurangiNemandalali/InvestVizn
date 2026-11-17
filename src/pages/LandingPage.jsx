import { useState } from "react";
import styles from "./LandingPage.module.css";

const suggestedPrompts = [
  "How is my portfolio performing?",
  "Where am I overexposed?",
  "Summarize this week's market moves",
];

const holdings = [
  { ticker: "VOO", name: "Vanguard S&P 500 ETF", value: "$84,920", change: "+1.24%", tone: "copper" },
  { ticker: "AAPL", name: "Apple Inc.", value: "$42,180", change: "+0.86%", tone: "sage" },
  { ticker: "MSFT", name: "Microsoft Corp.", value: "$36,450", change: "+1.58%", tone: "blue" },
];

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4.5 10h10.75m0 0-4.5-4.5m4.5 4.5-4.5 4.5" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M10 2.5 11.8 8.2 17.5 10l-5.7 1.8L10 17.5l-1.8-5.7L2.5 10l5.7-1.8L10 2.5Z" />
    </svg>
  );
}

function LandingPage() {
  const [prompt, setPrompt] = useState("");
  const [submitted, setSubmitted] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const question = prompt.trim();
    if (!question) return;
    setSubmitted(question);
    setPrompt("");
  }

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <a className={styles.brand} href="#home" aria-label="InvestVizn home">
          <span className={styles.brandMark} aria-hidden="true">i</span>
          <span>Invest<span className={styles.brandAccent}>Vizn</span></span>
        </a>
        <nav className={styles.navigation} aria-label="Main navigation">
          <a href="#overview">Overview</a>
          <a href="#holdings">Holdings</a>
          <a href="#insights">Insights</a>
        </nav>
        <button className={styles.profileButton} type="button" aria-label="Open profile menu">
          <span className={styles.avatar}>J</span>
          <span className={styles.profileName}>Jordan</span>
          <span className={styles.chevron} aria-hidden="true">⌄</span>
        </button>
      </header>

      <section className={styles.hero} id="home">
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className={styles.heroContent}>
          <div className={styles.eyebrow}>
            <span className={styles.statusDot} />
            YOUR WEALTH, IN A NEW LIGHT
          </div>
          <h1>
            Good morning, Jordan.
            <br />
            <span>Let&apos;s make sense of it all.</span>
          </h1>
          <p className={styles.heroDescription}>
            One thoughtful place to understand your portfolio, explore what&apos;s
            possible, and feel confident about what comes next.
          </p>

          <form className={styles.promptForm} onSubmit={handleSubmit}>
            <SparkleIcon />
            <label className={styles.visuallyHidden} htmlFor="portfolio-prompt">
              Ask about your portfolio
            </label>
            <input
              id="portfolio-prompt"
              type="text"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Ask anything about your portfolio..."
            />
            <button type="submit" aria-label="Send question" disabled={!prompt.trim()}>
              <ArrowIcon />
            </button>
          </form>

          {submitted ? (
            <div className={styles.responseNote} role="status">
              <span className={styles.responseSparkle}><SparkleIcon /></span>
              <span>
                <strong>That&apos;s a good question.</strong> Connect your accounts to get a
                personalized answer to “{submitted}”.
              </span>
              <button type="button" onClick={() => setSubmitted("")} aria-label="Dismiss message">
                ×
              </button>
            </div>
          ) : (
            <div className={styles.suggestions} aria-label="Suggested questions">
              <span className={styles.suggestionsLabel}>TRY ASKING</span>
              {suggestedPrompts.map((suggestion) => (
                <button
                  className={styles.suggestion}
                  key={suggestion}
                  type="button"
                  onClick={() => setPrompt(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={styles.portfolioSection} id="overview">
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>A LITTLE CLARITY, AT A GLANCE</span>
            <h2>Your portfolio</h2>
          </div>
          <span className={styles.sampleBadge}><span /> SAMPLE DATA</span>
        </div>

        <div className={styles.dashboardGrid}>
          <article className={styles.balanceCard}>
            <div className={styles.cardTopline}>
              <span className={styles.cardLabel}>TOTAL INVESTED</span>
              <button className={styles.moreButton} type="button" aria-label="More portfolio options">···</button>
            </div>
            <div className={styles.balanceAmount}>$248,560<span>.40</span></div>
            <div className={styles.performance}>
              <span className={styles.performanceBadge}>↗ 5.45%</span>
              <span>+$12,840.20 this month</span>
            </div>

            <div className={styles.chart} aria-label="Portfolio value trending upward over the last six months">
              <div className={styles.chartGuides} aria-hidden="true">
                <span>$260k</span><span>$240k</span><span>$220k</span><span>$200k</span>
              </div>
              <svg className={styles.chartLine} viewBox="0 0 680 180" preserveAspectRatio="none" role="img" aria-label="Portfolio performance line chart">
                <defs>
                  <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#c98663" stopOpacity=".22" />
                    <stop offset="100%" stopColor="#c98663" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 148 C35 143 42 119 76 126 S121 135 151 112 S196 122 227 91 S272 108 303 83 S346 99 378 67 S423 80 454 57 S498 72 530 45 S572 58 603 31 S647 49 680 16 V180 H0Z" fill="url(#chartFill)" />
                <path d="M0 148 C35 143 42 119 76 126 S121 135 151 112 S196 122 227 91 S272 108 303 83 S346 99 378 67 S423 80 454 57 S498 72 530 45 S572 58 603 31 S647 49 680 16" fill="none" stroke="#d49370" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                <circle cx="680" cy="16" r="5" fill="#d49370" />
              </svg>
              <div className={styles.chartMonths} aria-hidden="true">
                <span>JUN</span><span>JUL</span><span>AUG</span><span>SEP</span><span>OCT</span><span>NOV</span>
              </div>
            </div>
          </article>

          <article className={styles.allocationCard}>
            <div className={styles.cardTopline}>
              <span className={styles.cardLabel}>ALLOCATION</span>
              <span className={styles.mutedSmall}>By asset class</span>
            </div>
            <div className={styles.allocationContent}>
              <div className={styles.donut} role="img" aria-label="Allocation: 58 percent equities, 24 percent bonds, 12 percent cash, 6 percent other">
                <div className={styles.donutCenter}>
                  <span>4</span>
                  <small>ASSETS</small>
                </div>
              </div>
              <ul className={styles.legend}>
                <li><span className={styles.legendDot} /> <span>Equities</span><strong>58%</strong></li>
                <li><span className={`${styles.legendDot} ${styles.legendBond}`} /> <span>Bonds</span><strong>24%</strong></li>
                <li><span className={`${styles.legendDot} ${styles.legendCash}`} /> <span>Cash</span><strong>12%</strong></li>
                <li><span className={`${styles.legendDot} ${styles.legendOther}`} /> <span>Other</span><strong>6%</strong></li>
              </ul>
            </div>
            <a className={styles.textLink} href="#holdings">Explore allocation <ArrowIcon /></a>
          </article>
        </div>
      </section>

      <section className={styles.holdingsSection} id="holdings">
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>THE BIG PICTURE, AND THE DETAILS</span>
            <h2>Top holdings</h2>
          </div>
          <a className={styles.textLink} href="#insights">View all holdings <ArrowIcon /></a>
        </div>
        <div className={styles.holdingsCard}>
          <div className={styles.holdingsHeader}>
            <span>ASSET</span><span>VALUE</span><span>DAY CHANGE</span>
          </div>
          {holdings.map((holding) => (
            <div className={styles.holdingRow} key={holding.ticker}>
              <div className={styles.assetInfo}>
                <span className={`${styles.assetIcon} ${styles[holding.tone]}`}>{holding.ticker.slice(0, 1)}</span>
                <span><strong>{holding.ticker}</strong><small>{holding.name}</small></span>
              </div>
              <strong className={styles.assetValue}>{holding.value}</strong>
              <span className={styles.assetChange}>{holding.change}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className={styles.footer} id="insights">
        <a className={styles.brand} href="#home">
          <span className={styles.brandMark} aria-hidden="true">i</span>
          <span>Invest<span className={styles.brandAccent}>Vizn</span></span>
        </a>
        <span>A clearer view of your financial world.</span>
        <span className={styles.footerNote}>A sample experience · Not financial advice</span>
      </footer>
    </main>
  );
}

export default LandingPage;
