import { Link, useSearchParams } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { PageHeader, Panel, StatCard, StatusMessage } from "../components/ui";
import useAsyncData from "../hooks/useAsyncData";
import { getPortfolioBook } from "../services/dataService";
import {
  aggregateBreakdown,
  ASSET_CLASS_COLORS,
  daysBetween,
  formatBp,
  performanceSummary,
  sumBy,
} from "../utils/analytics";
import { formatCurrencyCompact, formatDate, formatPercent } from "../utils/format";
import styles from "./ClientsPage.module.css";
import { chartColors, chartTooltipStyle } from "../theme";

const DRIFT_THRESHOLD = 0.02;
const REVIEW_SOON_DAYS = 30;

const tooltipStyle = chartTooltipStyle;

function tone(value) {
  return value >= 0 ? styles.positive : styles.negative;
}

function ClientsPage() {
  const { data, loading, error } = useAsyncData(getPortfolioBook);
  const [searchParams, setSearchParams] = useSearchParams();

  if (!data) return <StatusMessage loading={loading} error={error} />;

  const { clients, portfolios, teams, managers, fundManagers, asOf } = data;
  const teamById = Object.fromEntries(teams.map((t) => [t.id, t]));
  const managerById = Object.fromEntries(managers.map((m) => [m.id, m]));
  const portfoliosByClient = Object.groupBy(portfolios, (p) => p.clientId);
  const fundMandatesByPortfolio = Object.groupBy(
    fundManagers.flatMap((fm) => fm.mandates.map((m) => ({ ...m, fundManager: fm }))),
    (m) => m.portfolioId,
  );

  const client = clients.find((c) => c.id === searchParams.get("client")) ?? clients[0];
  const clientPortfolios = (portfoliosByClient[client.id] ?? []).toSorted((a, b) => b.aum - a.aum);
  const summary = performanceSummary(clientPortfolios);
  const allocation = aggregateBreakdown(clientPortfolios, "allocation", "assetClass", ["current", "target"]);
  const regionExposure = aggregateBreakdown(clientPortfolios, "regions", "region", ["weight"]);
  const daysToReview = daysBetween(asOf, client.nextReview);
  const onTrack = summary.return1y >= client.returnTarget;

  return (
    <>
      <PageHeader
        title="Clients"
        subtitle="Mandates, portfolio set-up and how each client's assets are split."
        isSample={data.isSample}
      />

      <div className={styles.layout}>
        <nav className={styles.clientList} aria-label="Clients">
          {clients.map((c) => {
            const cps = portfoliosByClient[c.id] ?? [];
            return (
              <button
                key={c.id}
                type="button"
                className={`${styles.clientItem} ${c.id === client.id ? styles.clientActive : ""}`}
                onClick={() => setSearchParams({ client: c.id }, { replace: true })}
                aria-current={c.id === client.id}
              >
                <span className={styles.clientName}>{c.name}</span>
                <span className={styles.clientMeta}>
                  {c.type} · {cps.length} portfolio{cps.length === 1 ? "" : "s"} · {formatCurrencyCompact(sumBy(cps, (p) => p.aum))}
                </span>
              </button>
            );
          })}
        </nav>

        <div className={styles.detail}>
          <div className={styles.clientHeader}>
            <div>
              <h2>{client.name}</h2>
              <p className={styles.muted}>
                {client.type} · Client since {formatDate(client.clientSince)} · Relationship manager:{" "}
                <strong>{client.relationshipManager}</strong> ·{" "}
                <Link to={`/meetings?type=client&with=${client.id}`}>Meeting notes</Link>
              </p>
            </div>
            <span className={`${styles.reviewBadge} ${daysToReview <= REVIEW_SOON_DAYS ? styles.reviewSoon : ""}`}>
              Next review {formatDate(client.nextReview)} · {daysToReview} days
            </span>
          </div>

          <div className={styles.statGrid}>
            <StatCard label="Total AUM" value={formatCurrencyCompact(summary.aum)} detail={`${clientPortfolios.length} portfolios`} />
            <StatCard
              label="YTD Return"
              value={formatPercent(summary.ytd, 1, true)}
              detail={`${formatBp(summary.excessYtd)} vs. benchmarks`}
              tone={summary.excessYtd >= 0 ? "positive" : "negative"}
            />
            <StatCard
              label="1Y Return vs Target"
              value={formatPercent(summary.return1y, 1, true)}
              detail={`Target ${formatPercent(client.returnTarget, 2)} · ${onTrack ? "On track" : "Behind target"}`}
              tone={onTrack ? "positive" : "negative"}
            />
            <StatCard
              label="Est. Annual Fees"
              value={formatCurrencyCompact(summary.annualFees)}
              detail={`${Math.round((summary.annualFees / summary.aum) * 10_000)} bp blended`}
            />
            {client.fundedStatus && (
              <StatCard
                label="Funded Status"
                value={formatPercent(client.fundedStatus, 0)}
                detail={client.fundedStatus >= 0.9 ? "Well funded" : "Below 90% funded"}
                tone={client.fundedStatus >= 0.9 ? "positive" : "negative"}
              />
            )}
          </div>

          <div className={styles.twoColumn}>
            <Panel title="Mandate & Constraints">
              <p className={styles.objective}>{client.objective}</p>
              <dl className={styles.facts}>
                <dt>Risk profile</dt>
                <dd>{client.riskProfile}</dd>
                <dt>Time horizon</dt>
                <dd>{client.horizon}</dd>
                <dt>Liquidity needs</dt>
                <dd>{client.liquidityNeeds}</dd>
                <dt>Return target</dt>
                <dd>{formatPercent(client.returnTarget, 2)} p.a.</dd>
              </dl>
              <h3 className={styles.subheading}>Restrictions</h3>
              <ul className={styles.restrictions}>
                {client.restrictions.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </Panel>

            <Panel title="Asset Allocation">
              <div className={styles.allocationLayout}>
                <div className={styles.donut}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={allocation} dataKey="current" nameKey="assetClass" innerRadius="60%" outerRadius="95%" stroke="none">
                        {allocation.map((a) => (
                          <Cell key={a.assetClass} fill={ASSET_CLASS_COLORS[a.assetClass]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: chartColors.text }} formatter={(v) => formatPercent(v, 1)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Asset class</th>
                      <th className={styles.numeric}>Current</th>
                      <th className={styles.numeric}>Target</th>
                      <th className={styles.numeric}>Drift</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allocation.map((a) => {
                      const drift = a.current - a.target;
                      return (
                        <tr key={a.assetClass}>
                          <td>
                            <span className={styles.swatch} style={{ background: ASSET_CLASS_COLORS[a.assetClass] }} />
                            {a.assetClass}
                          </td>
                          <td className={styles.numeric}>{formatPercent(a.current, 1)}</td>
                          <td className={styles.numeric}>{formatPercent(a.target, 1)}</td>
                          <td className={`${styles.numeric} ${Math.abs(drift) > DRIFT_THRESHOLD ? styles.negative : styles.muted}`}>
                            {formatBp(drift)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>

          <div className={styles.twoColumn}>
            <Panel title="Split by Portfolio">
              <ul className={styles.barList}>
                {clientPortfolios.map((p) => {
                  const team = teamById[p.teamId];
                  const share = p.aum / summary.aum;
                  return (
                    <li key={p.id}>
                      <div className={styles.barLabel}>
                        <span>{p.name}</span>
                        <span>
                          {formatCurrencyCompact(p.aum)} · <strong>{formatPercent(share, 1)}</strong>
                        </span>
                      </div>
                      <div className={styles.bar}>
                        <span style={{ width: `${share * 100}%`, background: team.color }} />
                      </div>
                      <span className={styles.barMeta}>{team.name}</span>
                    </li>
                  );
                })}
              </ul>
            </Panel>

            <Panel title="Regional Exposure">
              <ul className={styles.barList}>
                {regionExposure.map((r) => (
                  <li key={r.region}>
                    <div className={styles.barLabel}>
                      <span>{r.region}</span>
                      <strong>{formatPercent(r.weight, 1)}</strong>
                    </div>
                    <div className={styles.bar}>
                      <span style={{ width: `${r.weight * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          <h2 className={styles.sectionTitle}>Portfolio Set-up</h2>
          <div className={styles.portfolioGrid}>
            {clientPortfolios.map((p) => {
              const team = teamById[p.teamId];
              const excessYtd = p.ytdReturn - p.benchmarkYtd;
              return (
                <Panel key={p.id} className={styles.portfolioCard}>
                  <div className={styles.portfolioHeader} style={{ "--team-color": team.color }}>
                    <div>
                      <h3>{p.name}</h3>
                      <p className={styles.muted}>
                        {team.name} · Benchmark: {p.benchmark}
                      </p>
                    </div>
                    <strong>{formatCurrencyCompact(p.aum)}</strong>
                  </div>

                  <div className={styles.stackedBar} aria-label="Asset allocation">
                    {p.allocation.map((a) => (
                      <span
                        key={a.assetClass}
                        style={{ width: `${a.current * 100}%`, background: ASSET_CLASS_COLORS[a.assetClass] }}
                        title={`${a.assetClass}: ${formatPercent(a.current, 1)} (target ${formatPercent(a.target, 1)})`}
                      />
                    ))}
                  </div>
                  <ul className={styles.legend}>
                    {p.allocation.map((a) => (
                      <li key={a.assetClass}>
                        <span className={styles.swatch} style={{ background: ASSET_CLASS_COLORS[a.assetClass] }} />
                        {a.assetClass} {formatPercent(a.current, 0)}
                      </li>
                    ))}
                  </ul>

                  <div className={styles.metrics}>
                    <div>
                      <span>YTD</span>
                      <strong className={tone(p.ytdReturn)}>{formatPercent(p.ytdReturn, 1, true)}</strong>
                      <small className={tone(excessYtd)}>{formatBp(excessYtd)} vs bmk</small>
                    </div>
                    <div>
                      <span>1Y</span>
                      <strong>{formatPercent(p.return1y, 1, true)}</strong>
                      <small className={tone(p.return1y - p.benchmark1y)}>{formatBp(p.return1y - p.benchmark1y)}</small>
                    </div>
                    <div>
                      <span>3Y ann.</span>
                      <strong>{formatPercent(p.return3y, 1, true)}</strong>
                      <small className={tone(p.return3y - p.benchmark3y)}>{formatBp(p.return3y - p.benchmark3y)}</small>
                    </div>
                    <div>
                      <span>Volatility</span>
                      <strong>{formatPercent(p.volatility, 1)}</strong>
                      <small>{p.risk} risk</small>
                    </div>
                  </div>

                  <dl className={styles.facts}>
                    <dt>Portfolio managers</dt>
                    <dd>
                      {p.managerIds.map((id, i) => (
                        <span key={id}>
                          {i > 0 && ", "}
                          <Link to={`/portfolios?manager=${id}`}>{managerById[id].name}</Link>
                          {i === 0 && " (lead)"}
                        </span>
                      ))}
                    </dd>
                    <dt>Fund managers</dt>
                    <dd>
                      {(fundMandatesByPortfolio[p.id] ?? []).map((m, i) => (
                        <span key={m.fundManager.id}>
                          {i > 0 && ", "}
                          <Link to={`/managers?manager=${m.fundManager.id}`}>{m.fundManager.firm}</Link>{" "}
                          ({formatPercent(m.amount / p.aum, 0)})
                        </span>
                      ))}
                      {!fundMandatesByPortfolio[p.id] && "Managed in-house"}
                    </dd>
                    <dt>Inception</dt>
                    <dd>{formatDate(p.inception)}</dd>
                    <dt>Liquidity</dt>
                    <dd>{p.liquidity}</dd>
                    <dt>Fee</dt>
                    <dd>
                      {p.feeBps} bp · {formatCurrencyCompact((p.aum * p.feeBps) / 10_000)} p.a.
                    </dd>
                  </dl>

                  <h4 className={styles.subheading}>Top holdings</h4>
                  <ul className={styles.holdings}>
                    {p.topHoldings.map((h) => (
                      <li key={h.name}>
                        <span>{h.name}</span>
                        <span>{formatPercent(h.weight, 1)}</span>
                      </li>
                    ))}
                  </ul>
                </Panel>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

export default ClientsPage;
