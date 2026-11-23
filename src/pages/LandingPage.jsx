import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader, Panel, StatCard, StatusMessage } from "../components/ui";
import useAsyncData from "../hooks/useAsyncData";
import { getMarketOverview } from "../services/dataService";
import { formatDate, formatMonth, formatNumber, formatPercent } from "../utils/format";
import styles from "./LandingPage.module.css";
import { chartColors, chartTooltipStyle } from "../theme";

const RANGES = [
  { id: "1Y", months: 12 },
  { id: "3Y", months: 36 },
  { id: "All", months: Infinity },
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function formatIndicator({ value, format }) {
  if (format === "percentPoint") return `${formatNumber(value, 1)}%`;
  if (format === "currency") return `$${formatNumber(value)}`;
  return formatNumber(value);
}

function formatIndicatorChange({ change, format }) {
  if (format === "percentPoint") return `${change > 0 ? "+" : ""}${formatNumber(change, 1)} pp`;
  return formatPercent(change, 2, true);
}

function bp(change) {
  const points = Math.round(change * 100);
  return `${points > 0 ? "+" : ""}${points} bp`;
}

function LandingPage() {
  const { data, loading, error } = useAsyncData(getMarketOverview);
  const [range, setRange] = useState("3Y");

  if (!data) return <StatusMessage loading={loading} error={error} />;

  const { fedFundsHistory, fomcDecisions, nextFomcMeeting, treasuryYieldCurve, keyIndicators, upcomingEvents } = data;
  const latest = fedFundsHistory.at(-1);
  const yearAgo = fedFundsHistory.at(-13);
  const lastDecision = fomcDecisions.at(-1);
  const daysToFomc = Math.round((new Date(nextFomcMeeting.date) - new Date(data.asOf)) / MS_PER_DAY);
  const yield2y = treasuryYieldCurve.find((p) => p.tenor === "2Y").current;
  const yield10y = treasuryYieldCurve.find((p) => p.tenor === "10Y").current;
  const curveSpread = yield10y - yield2y;
  const months = RANGES.find((r) => r.id === range).months;
  const chartData = fedFundsHistory.slice(-Math.min(months, fedFundsHistory.length));
  const indicatorGroups = Object.groupBy(keyIndicators, (i) => i.group);

  return (
    <>
      <PageHeader
        title="Market Overview"
        subtitle={`US rates and macro snapshot · as of ${formatDate(data.asOf)}`}
        isSample={data.isSample}
      />

      <div className={styles.statGrid}>
        <StatCard
          label="Fed Funds Target Range"
          value={`${formatNumber(latest.lower)}–${formatNumber(latest.upper)}%`}
          detail={`${bp(latest.upper - yearAgo.upper)} vs. 1 year ago`}
          tone={latest.upper < yearAgo.upper ? "positive" : "negative"}
        />
        <StatCard
          label="Effective Fed Funds Rate"
          value={`${formatNumber(latest.effective)}%`}
          detail="Volume-weighted overnight rate"
        />
        <StatCard
          label="Last FOMC Decision"
          value={bp(lastDecision.change)}
          detail={formatDate(lastDecision.date)}
          tone={lastDecision.change < 0 ? "positive" : "negative"}
        />
        <StatCard label="Next FOMC Meeting" value={nextFomcMeeting.label} detail={`In ${daysToFomc} days`} />
        <StatCard
          label="10Y – 2Y Spread"
          value={bp(curveSpread)}
          detail={curveSpread >= 0 ? "Curve is upward sloping" : "Curve is inverted"}
          tone={curveSpread >= 0 ? "positive" : "negative"}
        />
      </div>

      <div className={styles.twoColumn}>
        <Panel
          title="Fed Funds Rate History"
          action={
            <div className={styles.rangeToggle} role="group" aria-label="Chart range">
              {RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={r.id === range ? styles.rangeActive : ""}
                  onClick={() => setRange(r.id)}
                >
                  {r.id}
                </button>
              ))}
            </div>
          }
        >
          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="fedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartColors.accent} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={chartColors.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="date" tickFormatter={formatMonth} stroke={chartColors.muted} fontSize={12} minTickGap={24} />
                <YAxis stroke={chartColors.muted} fontSize={12} tickFormatter={(v) => `${v}%`} domain={[0, "auto"]} />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  labelFormatter={formatMonth}
                  formatter={(value, name) => [`${formatNumber(value)}%`, name]}
                />
                <Legend />
                <Area type="stepAfter" dataKey="upper" name="Target (upper)" stroke={chartColors.accent} fill="url(#fedFill)" strokeWidth={2} />
                <Area type="stepAfter" dataKey="effective" name="Effective" stroke={chartColors.info} fill="none" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title={`Next FOMC · ${nextFomcMeeting.label}`}>
          <p className={styles.muted}>Market-implied probabilities</p>
          <ul className={styles.probabilityList}>
            {nextFomcMeeting.probabilities.map((p) => (
              <li key={p.outcome}>
                <div className={styles.probabilityLabel}>
                  <span>{p.outcome}</span>
                  <strong>{formatPercent(p.probability, 0)}</strong>
                </div>
                <div className={styles.bar}>
                  <span style={{ width: `${p.probability * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <h3 className={styles.subheading}>Recent decisions</h3>
          <ul className={styles.decisionList}>
            {fomcDecisions.slice(-5).reverse().map((d) => (
              <li key={d.date}>
                <span>{formatDate(d.date)}</span>
                <span>{formatNumber(d.upper - 0.25)}–{formatNumber(d.upper)}%</span>
                <span className={d.change < 0 ? styles.positive : styles.negative}>{bp(d.change)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className={styles.twoColumn}>
        <Panel title="US Treasury Yield Curve">
          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={treasuryYieldCurve} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="tenor" stroke={chartColors.muted} fontSize={12} />
                <YAxis stroke={chartColors.muted} fontSize={12} tickFormatter={(v) => `${v}%`} domain={["auto", "auto"]} />
                <Tooltip contentStyle={chartTooltipStyle} formatter={(value, name) => [`${formatNumber(value)}%`, name]} />
                <Legend />
                <Line type="monotone" dataKey="current" name="Current" stroke={chartColors.accent} strokeWidth={2} dot />
                <Line type="monotone" dataKey="yearAgo" name="1 year ago" stroke={chartColors.muted} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Economic Calendar">
          <ul className={styles.eventList}>
            {upcomingEvents.map((e) => (
              <li key={`${e.date}-${e.event}`}>
                <span className={styles.eventDate}>{formatDate(e.date)}</span>
                <span>{e.event}</span>
                <span className={`${styles.tag} ${e.importance === "High" ? styles.tagHigh : ""}`}>{e.importance}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Key Indicators">
        <div className={styles.indicatorGroups}>
          {Object.entries(indicatorGroups).map(([group, items]) => (
            <div key={group}>
              <h3 className={styles.subheading}>{group}</h3>
              <ul className={styles.indicatorList}>
                {items.map((item) => (
                  <li key={item.id}>
                    <span>{item.label}</span>
                    <strong>{formatIndicator(item)}</strong>
                    <span className={item.change >= 0 ? styles.positive : styles.negative}>
                      {formatIndicatorChange(item)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}

export default LandingPage;
