import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader, Panel, StatCard, StatusMessage } from "../components/ui";
import useAsyncData from "../hooks/useAsyncData";
import {
  getFundManagerReviews,
  getPortfolioBook,
  saveFundManagerReview,
} from "../services/dataService";
import { daysBetween, formatBp, sumBy } from "../utils/analytics";
import {
  formatCurrencyCompact,
  formatDate,
  formatPercent,
} from "../utils/format";
import styles from "./ManagersPage.module.css";
import { chartColors, chartTooltipStyle } from "../theme";

const SCORE_LABELS = {
  performance: "Performance",
  process: "Investment process",
  people: "People & key-person",
  risk: "Risk management",
  operations: "Operations & compliance",
  fees: "Fees & value",
};

const STATUS_CLASS = {
  Retain: styles.statusRetain,
  Monitor: styles.statusMonitor,
  "Watch List": styles.statusWatch,
  "Under Review": styles.statusReview,
  Terminate: styles.statusTerminate,
};

const SORTS = {
  status: "Status (most at risk first)",
  excess3y: "3Y excess return",
  excessYtd: "YTD excess return",
  assets: "Assets invested",
  score: "Overall score",
  name: "Firm name",
};

const PERIODS = [
  { key: "Ytd", label: "YTD", fund: "ytdReturn", bmk: "benchmarkYtd" },
  { key: "1y", label: "1Y", fund: "return1y", bmk: "benchmark1y" },
  { key: "3y", label: "3Y ann.", fund: "return3y", bmk: "benchmark3y" },
  { key: "5y", label: "5Y ann.", fund: "return5y", bmk: "benchmark5y" },
];

const REVIEW_DUE_DAYS = 60;
const ONSITE_MAX_DAYS = 365;

const tooltipStyle = chartTooltipStyle;

async function loadFundManagerData() {
  const [book, reviewData] = await Promise.all([
    getPortfolioBook(),
    getFundManagerReviews(),
  ]);
  return { ...book, ...reviewData };
}

function averageScore(scores) {
  const values = Object.values(scores);
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function excess(fm, period) {
  return fm[period.fund] == null ? null : fm[period.fund] - fm[period.bmk];
}

function tone(value) {
  return value >= 0 ? styles.positive : styles.negative;
}

function Bp({ value }) {
  if (value == null) return <span className={styles.subtle}>—</span>;
  return <span className={tone(value)}>{formatBp(value)}</span>;
}

function StatusBadge({ status }) {
  return (
    <span className={`${styles.statusBadge} ${STATUS_CLASS[status]}`}>
      {status}
    </span>
  );
}

function ManagersPage() {
  const { data, loading, error } = useAsyncData(loadFundManagerData);
  if (!data) return <StatusMessage loading={loading} error={error} />;
  return <FundManagerReviewBoard data={data} />;
}

function FundManagerReviewBoard({ data }) {
  const { fundManagers, managers, clients, portfolios, statuses, asOf } = data;
  const [reviews, setReviews] = useState(data.reviews);
  const [statusFilter, setStatusFilter] = useState("");
  const [assetClassFilter, setAssetClassFilter] = useState("");
  const [sortBy, setSortBy] = useState("status");
  const [searchParams, setSearchParams] = useSearchParams();

  const portfolioById = Object.fromEntries(portfolios.map((p) => [p.id, p]));
  const clientById = Object.fromEntries(clients.map((c) => [c.id, c]));
  const pmById = Object.fromEntries(managers.map((m) => [m.id, m]));
  const assetClasses = [
    ...new Set(fundManagers.map((fm) => fm.assetClass)),
  ].toSorted();

  const rows = fundManagers.map((fm) => {
    const mandates = fm.mandates.map((m) => {
      const portfolio = portfolioById[m.portfolioId];
      return {
        ...m,
        portfolio,
        client: clientById[portfolio.clientId],
        share: m.amount / portfolio.aum,
      };
    });
    const assets = sumBy(mandates, (m) => m.amount);
    const review = reviews[fm.id];
    return {
      fm,
      review,
      mandates,
      assets,
      clientCount: new Set(mandates.map((m) => m.client.id)).size,
      excessYtd: excess(fm, PERIODS[0]),
      excess3y: excess(fm, PERIODS[2]),
      informationRatio: excess(fm, PERIODS[2]) / fm.trackingError,
      annualFee: (assets * fm.feeBps) / 10_000,
      score: averageScore(review.scores),
      owner: pmById[fm.relationshipOwnerId],
    };
  });

  const sorters = {
    status: (a, b) =>
      statuses.indexOf(b.review.status) - statuses.indexOf(a.review.status) ||
      a.excess3y - b.excess3y,
    excess3y: (a, b) => b.excess3y - a.excess3y,
    excessYtd: (a, b) => b.excessYtd - a.excessYtd,
    assets: (a, b) => b.assets - a.assets,
    score: (a, b) => b.score - a.score,
    name: (a, b) => a.fm.firm.localeCompare(b.fm.firm),
  };
  const visibleRows = rows
    .filter(
      (r) =>
        (!statusFilter || r.review.status === statusFilter) &&
        (!assetClassFilter || r.fm.assetClass === assetClassFilter),
    )
    .toSorted(sorters[sortBy]);
  const selected = rows.find((r) => r.fm.id === searchParams.get("manager"));
  const reviewsDue = rows.filter(
    (r) => daysBetween(asOf, r.review.nextReview) <= REVIEW_DUE_DAYS,
  ).length;
  const totalAssets = sumBy(rows, (r) => r.assets);
  const atRisk = rows.filter(
    (r) => r.review.status !== "Retain" && r.review.status !== "Monitor",
  );

  const selectManager = (id) =>
    setSearchParams(id ? { manager: id } : {}, { replace: true });

  const save = async (fundManagerId, change) => {
    const updated = await saveFundManagerReview(fundManagerId, change);
    setReviews((prev) => ({ ...prev, [fundManagerId]: updated }));
  };

  return (
    <>
      <PageHeader
        title="Fund Manager Reviews"
        subtitle="Track record, due diligence and keep-or-replace decisions for the external fund managers running client assets."
        isSample={data.isSample}
      />

      <div className={styles.statGrid}>
        <StatCard
          label="Assets with External Managers"
          value={formatCurrencyCompact(totalAssets)}
          detail={`${rows.length} fund managers`}
        />
        <StatCard
          label="Assets at Risk"
          value={formatCurrencyCompact(sumBy(atRisk, (r) => r.assets))}
          detail="Watch List, Under Review or Terminate"
          tone={atRisk.length ? "negative" : undefined}
        />
        <StatCard
          label="Annual Management Fees"
          value={formatCurrencyCompact(sumBy(rows, (r) => r.annualFee))}
          detail="Excluding performance fees"
        />
        <StatCard
          label="Reviews Due"
          value={reviewsDue}
          detail={`Within ${REVIEW_DUE_DAYS} days`}
        />
      </div>

      <div className={styles.statusGrid}>
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            className={`${styles.statusCard} ${statusFilter === status ? styles.statusCardActive : ""}`}
            onClick={() =>
              setStatusFilter(statusFilter === status ? "" : status)
            }
            aria-pressed={statusFilter === status}
          >
            <StatusBadge status={status} />
            <strong>
              {rows.filter((r) => r.review.status === status).length}
            </strong>
            <span>fund managers</span>
          </button>
        ))}
      </div>

      <Panel
        title="Fund Manager Scorecard"
        action={
          <div className={styles.filters}>
            <label className={styles.sortLabel}>
              Asset class
              <select
                value={assetClassFilter}
                onChange={(e) => setAssetClassFilter(e.target.value)}
              >
                <option value="">All</option>
                {assetClasses.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.sortLabel}>
              Sort by
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {Object.entries(SORTS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        }
      >
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Fund manager</th>
                <th>Asset class</th>
                <th className={styles.numeric}>Assets with us</th>
                <th className={styles.numeric}>YTD vs bmk</th>
                <th className={styles.numeric}>3Y vs bmk</th>
                <th className={styles.numeric}>Info ratio</th>
                <th className={styles.numeric}>Fee</th>
                <th className={styles.numeric}>Score</th>
                <th>Status</th>
                <th>Next review</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((r) => (
                <tr
                  key={r.fm.id}
                  className={
                    selected?.fm.id === r.fm.id ? styles.rowSelected : ""
                  }
                  onClick={() => selectManager(r.fm.id)}
                >
                  <td>
                    <button type="button" className={styles.nameButton}>
                      {r.fm.firm}
                    </button>
                    <span className={styles.subtle}>{r.fm.strategy}</span>
                  </td>
                  <td>
                    {r.fm.assetClass}
                    <span className={styles.subtle}>{r.fm.vehicle}</span>
                  </td>
                  <td className={styles.numeric}>
                    {formatCurrencyCompact(r.assets)}
                    <span className={styles.subtle}>
                      {r.mandates.length} portfolio
                      {r.mandates.length > 1 ? "s" : ""} · {r.clientCount}{" "}
                      client{r.clientCount > 1 ? "s" : ""}
                    </span>
                  </td>
                  <td className={styles.numeric}>
                    <Bp value={r.excessYtd} />
                  </td>
                  <td className={styles.numeric}>
                    <Bp value={r.excess3y} />
                  </td>
                  <td
                    className={`${styles.numeric} ${tone(r.informationRatio)}`}
                  >
                    {r.informationRatio.toFixed(2)}
                  </td>
                  <td className={styles.numeric}>{r.fm.feeBps} bp</td>
                  <td className={styles.numeric}>{r.score.toFixed(1)} / 5</td>
                  <td>
                    <StatusBadge status={r.review.status} />
                  </td>
                  <td className={styles.nowrap}>
                    {formatDate(r.review.nextReview)}
                  </td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={10} className={styles.empty}>
                    No fund managers match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      {selected ? (
        <FundManagerDetail
          key={selected.fm.id}
          row={selected}
          statuses={statuses}
          asOf={asOf}
          onClose={() => selectManager("")}
          onSave={(change) => save(selected.fm.id, change)}
        />
      ) : (
        <p className={styles.hint}>
          Select a fund manager to see its track record, client exposure, due
          diligence and review notes.
        </p>
      )}
    </>
  );
}

function FundManagerDetail({ row, statuses, asOf, onClose, onSave }) {
  const {
    fm,
    review,
    mandates,
    assets,
    score,
    owner,
    informationRatio,
    annualFee,
  } = row;
  const [noteText, setNoteText] = useState("");
  const [author, setAuthor] = useState("");

  const today = () => new Date().toLocaleDateString("en-CA");
  const onsiteAge = daysBetween(review.lastOnsite, asOf);
  const chartData = PERIODS.filter((p) => fm[p.fund] != null).map((p) => ({
    period: p.label,
    fund: +(fm[p.fund] * 100).toFixed(2),
    benchmark: +(fm[p.bmk] * 100).toFixed(2),
  }));

  const changeStatus = (status) => {
    if (status === review.status) return;
    onSave({
      status,
      note: {
        date: today(),
        author: author.trim() || "You",
        text: `Decision changed from ${review.status} to ${status}.`,
      },
    });
  };

  const addNote = (event) => {
    event.preventDefault();
    if (!noteText.trim()) return;
    onSave({
      note: {
        date: today(),
        author: author.trim() || "You",
        text: noteText.trim(),
      },
    });
    setNoteText("");
  };

  return (
    <section className={styles.detail} aria-label={`${fm.firm} review`}>
      <div className={styles.detailHeader}>
        <div>
          <h2>{fm.firm}</h2>
          <p className={styles.subtle}>
            {fm.strategy} · {fm.assetClass} · Hired {formatDate(fm.hiredDate)} ·
            Last review {formatDate(review.lastReview)}
          </p>
        </div>
        <div className={styles.detailActions}>
          <label className={styles.sortLabel}>
            Decision
            <select
              value={review.status}
              onChange={(e) => changeStatus(e.target.value)}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <Link
            className={styles.linkButton}
            to={`/meetings?type=fundManager&with=${fm.id}`}
          >
            Meeting notes
          </Link>
          <button type="button" className={styles.linkButton} onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <div className={styles.statGrid}>
        <StatCard
          label="Assets Invested"
          value={formatCurrencyCompact(assets)}
          detail={`${mandates.length} client portfolio${mandates.length > 1 ? "s" : ""}`}
        />
        <StatCard
          label="YTD vs Benchmark"
          value={formatBp(row.excessYtd)}
          detail={fm.benchmark}
          tone={row.excessYtd >= 0 ? "positive" : "negative"}
        />
        <StatCard
          label="3Y vs Benchmark"
          value={formatBp(row.excess3y)}
          detail="Annualised"
          tone={row.excess3y >= 0 ? "positive" : "negative"}
        />
        <StatCard
          label="Information Ratio"
          value={informationRatio.toFixed(2)}
          detail="3Y excess ÷ tracking error"
          tone={informationRatio >= 0 ? "positive" : "negative"}
        />
        <StatCard
          label="Tracking Error"
          value={formatPercent(fm.trackingError, 1)}
          detail={`Sharpe (3Y) ${fm.sharpe3y.toFixed(2)}`}
        />
        <StatCard
          label="Max Drawdown"
          value={formatPercent(fm.maxDrawdown, 1)}
          detail="Last 3 years"
          tone="negative"
        />
      </div>

      <div className={styles.detailGrid}>
        <div className={styles.column}>
          <Panel title="Performance vs Benchmark">
            <div className={styles.perfGrid}>
              <div className={styles.chart}>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={chartData}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid stroke={chartColors.grid} vertical={false} />
                    <XAxis
                      dataKey="period"
                      stroke={chartColors.muted}
                      fontSize={12}
                    />
                    <YAxis
                      stroke={chartColors.muted}
                      fontSize={12}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: "rgba(255,255,255,0.04)" }}
                      formatter={(v, name) => [`${v}%`, name]}
                    />
                    <Legend />
                    <Bar
                      dataKey="fund"
                      name={fm.strategy}
                      fill={chartColors.accent}
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="benchmark"
                      name={fm.benchmark}
                      fill={chartColors.benchmark}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <table className={`${styles.table} ${styles.staticTable}`}>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th className={styles.numeric}>Fund</th>
                    <th className={styles.numeric}>Benchmark</th>
                    <th className={styles.numeric}>Excess</th>
                  </tr>
                </thead>
                <tbody>
                  {PERIODS.map((p) => (
                    <tr key={p.key}>
                      <td>{p.label}</td>
                      <td className={styles.numeric}>
                        {fm[p.fund] == null
                          ? "—"
                          : formatPercent(fm[p.fund], 1, true)}
                      </td>
                      <td className={styles.numeric}>
                        {fm[p.bmk] == null
                          ? "—"
                          : formatPercent(fm[p.bmk], 1, true)}
                      </td>
                      <td className={styles.numeric}>
                        <Bp value={excess(fm, p)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {fm.return5y == null && (
              <p className={styles.subtle}>
                No 5-year track record yet with this manager.
              </p>
            )}
          </Panel>

          <Panel title={`Scorecard · ${score.toFixed(1)} / 5`}>
            <ul className={styles.scoreList}>
              {Object.entries(review.scores).map(([key, value]) => (
                <li key={key}>
                  <span>{SCORE_LABELS[key]}</span>
                  <div
                    className={styles.scoreBar}
                    aria-label={`${value} out of 5`}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={n <= value ? styles.scoreFilled : ""}
                      />
                    ))}
                  </div>
                  <strong>{value}</strong>
                </li>
              ))}
            </ul>
            <div className={styles.prosCons}>
              <div>
                <h3 className={styles.subheading}>Strengths</h3>
                <ul>
                  {review.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                  {review.strengths.length === 0 && (
                    <li className={styles.subtle}>None recorded</li>
                  )}
                </ul>
              </div>
              <div>
                <h3 className={styles.subheading}>Concerns</h3>
                <ul>
                  {review.concerns.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                  {review.concerns.length === 0 && (
                    <li className={styles.subtle}>None recorded</li>
                  )}
                </ul>
              </div>
            </div>
          </Panel>

          <Panel title="Client Exposure">
            <div className={styles.tableWrap}>
              <table className={`${styles.table} ${styles.staticTable}`}>
                <thead>
                  <tr>
                    <th>Portfolio</th>
                    <th className={styles.numeric}>Invested</th>
                    <th className={styles.numeric}>% of portfolio</th>
                    <th className={styles.numeric}>Annual fee</th>
                  </tr>
                </thead>
                <tbody>
                  {mandates.map((m) => (
                    <tr key={m.portfolioId}>
                      <td>
                        {m.portfolio.name}
                        <Link
                          className={styles.subtleLink}
                          to={`/clients?client=${m.client.id}`}
                        >
                          {m.client.name}
                        </Link>
                      </td>
                      <td className={styles.numeric}>
                        {formatCurrencyCompact(m.amount)}
                      </td>
                      <td className={styles.numeric}>
                        {formatPercent(m.share, 1)}
                      </td>
                      <td className={styles.numeric}>
                        {formatCurrencyCompact((m.amount * fm.feeBps) / 10_000)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="Firm & Due Diligence">
            <dl className={styles.facts}>
              <dt>Headquarters</dt>
              <dd>
                {fm.hq} · founded {fm.founded}
              </dd>
              <dt>Firm AUM</dt>
              <dd>{formatCurrencyCompact(fm.firmAum)}</dd>
              <dt>Vehicle</dt>
              <dd>{fm.vehicle}</dd>
              <dt>Liquidity</dt>
              <dd>{fm.liquidity}</dd>
              <dt>Fees</dt>
              <dd>
                {fm.feeBps} bp management
                {fm.performanceFee && ` + ${fm.performanceFee}`} ·{" "}
                {formatCurrencyCompact(annualFee)} p.a.
              </dd>
              <dt>Key people</dt>
              <dd>
                {fm.keyPeople.map((p) => (
                  <span key={p.name} className={styles.block}>
                    {p.name} <span className={styles.muted}>— {p.role}</span>
                  </span>
                ))}
              </dd>
              <dt>Operational DD</dt>
              <dd>
                <span
                  className={
                    review.operationalDD === "Pass"
                      ? styles.positive
                      : styles.warning
                  }
                >
                  {review.operationalDD}
                </span>
              </dd>
              <dt>Last on-site visit</dt>
              <dd>
                {formatDate(review.lastOnsite)}
                {onsiteAge > ONSITE_MAX_DAYS && (
                  <span className={styles.warning}>
                    {" "}
                    · overdue ({Math.floor(onsiteAge / 30)} months ago)
                  </span>
                )}
              </dd>
              <dt>Relationship owner</dt>
              <dd>
                <Link to={`/portfolios?manager=${owner.id}`}>{owner.name}</Link>{" "}
                <span className={styles.muted}>— {owner.title}</span>
              </dd>
            </dl>
          </Panel>
        </div>

        <Panel title="Review Notes" className={styles.notesPanel}>
          <form className={styles.noteForm} onSubmit={addNote}>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder={`Add a note about ${fm.firm}…`}
              rows={3}
              aria-label="Note"
            />
            <div className={styles.noteFormRow}>
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your name (optional)"
                aria-label="Author"
              />
              <button type="submit" disabled={!noteText.trim()}>
                Add note
              </button>
            </div>
          </form>
          <ol className={styles.timeline}>
            {review.notes.map((note, i) => (
              <li key={`${note.date}-${i}`}>
                <div className={styles.noteMeta}>
                  <strong>{note.author}</strong>
                  <span>{formatDate(note.date)}</span>
                </div>
                <p>{note.text}</p>
              </li>
            ))}
          </ol>
          <p className={styles.subtle}>
            Next review: {formatDate(review.nextReview)}
          </p>
        </Panel>
      </div>
    </section>
  );
}

export default ManagersPage;
