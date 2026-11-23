import { useSearchParams } from "react-router-dom";
import { PageHeader, Panel, StatCard, StatusMessage } from "../components/ui";
import useAsyncData from "../hooks/useAsyncData";
import { getTaaViews } from "../services/dataService";
import styles from "./TaaPage.module.css";

function formatPosition(value) {
  return value > 0 ? `+${value}` : `${value}`;
}

function formatPct(value, digits = 1) {
  return value == null ? "" : `${value.toFixed(digits)}%`;
}

// Diverging heatmap around the column median: green above, red below.
function heatColor(value, values) {
  const sorted = values.toSorted((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const [min, max] = [sorted[0], sorted.at(-1)];
  if (value >= median) {
    const t = max === median ? 0 : (value - median) / (max - median);
    return `rgba(148, 193, 142, ${(t * 0.75).toFixed(2)})`;
  }
  const t = (median - value) / (median - min);
  return `rgba(224, 125, 108, ${(t * 0.75).toFixed(2)})`;
}

function TaaPage() {
  const { data, loading, error } = useAsyncData(getTaaViews);
  const [searchParams, setSearchParams] = useSearchParams();
  if (!data) return <StatusMessage loading={loading} error={error} />;

  const view = data.views.find((v) => v.id === searchParams.get("view")) ?? data.views[0];
  const overweights = view.rows.filter((r) => r.current > 0);
  const underweights = view.rows.filter((r) => r.current < 0);
  const changes = view.rows.filter((r) => r.view0to6 !== r.current || r.view6to12 !== r.view0to6);
  const topForecast = view.rows.toSorted((a, b) => b.oneYear - a.oneYear)[0];

  return (
    <>
      <PageHeader
        title="Tactical Asset Allocation"
        subtitle="House TAA positioning by asset class, the 0–6 and 6–12 month views, and the return forecasts behind them."
        isSample={data.isSample}
      />

      <div className={styles.tabs} role="tablist">
        {data.views.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={v.id === view.id}
            className={v.id === view.id ? styles.tabActive : ""}
            onClick={() => setSearchParams({ view: v.id }, { replace: true })}
          >
            {v.name}
          </button>
        ))}
      </div>

      <div className={styles.statGrid}>
        <StatCard
          label="Overweight"
          value={overweights.length}
          detail={overweights.map((r) => `${r.assetClass} ${formatPosition(r.current)}`).join(" · ") || "None"}
          tone="positive"
        />
        <StatCard
          label="Underweight"
          value={underweights.length}
          detail={underweights.map((r) => `${r.assetClass} ${formatPosition(r.current)}`).join(" · ") || "None"}
          tone="negative"
        />
        <StatCard label="Highest 1Y Forecast" value={formatPct(topForecast.oneYear)} detail={topForecast.assetClass} />
        <StatCard
          label="Planned Changes"
          value={changes.length}
          detail={
            changes.map((r) => `${r.assetClass}: ${formatPosition(r.current)} → ${formatPosition(r.view0to6)} (0–6m)`).join(" · ") ||
            "Views match current positioning"
          }
        />
      </div>

      <Panel title={view.title}>
        <TaaTable view={view} scale={data.scale} />
        <Legend scaleNotes={data.scaleNotes} />
      </Panel>
    </>
  );
}

function PositionCells({ row, scale }) {
  return scale.map((col) => {
    const classes = [styles.posCell];
    if (row.current === col) classes.push(styles.current);
    if (row.view0to6 === col) classes.push(styles.box);
    return (
      <td key={col} className={classes.join(" ")}>
        {row.view6to12 === col && <span className={styles.delta}>Δ</span>}
      </td>
    );
  });
}

function TaaTable({ view, scale }) {
  const oneYearValues = view.rows.map((r) => r.oneYear);
  const forecastCols = view.forecastYears.length + 1;

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr className={styles.groupRow}>
            <th />
            <th colSpan={scale.length}>Asset Allocation Positioning</th>
            <th className={styles.gap} />
            <th colSpan={view.forecastYears.length}>10 Year Forecast</th>
            <th className={styles.oneYearHead}>1Y</th>
          </tr>
          <tr className={styles.headRow}>
            <th>Asset class</th>
            {scale.map((col) => (
              <th key={col} className={styles.posHead}>
                {col}
              </th>
            ))}
            <th className={styles.gap} />
            {view.forecastYears.map((y) => (
              <th key={y} className={styles.num}>
                {y}
              </th>
            ))}
            <th className={styles.num}>{view.oneYearLabel}</th>
          </tr>
        </thead>
        <tbody>
          {view.rows.map((row) => (
            <tr key={row.assetClass}>
              <th scope="row">{row.assetClass}</th>
              <PositionCells row={row} scale={scale} />
              <td className={styles.gap} />
              {row.history.map((v, i) => (
                <td key={view.forecastYears[i]} className={styles.num}>
                  {formatPct(v)}
                </td>
              ))}
              <td className={`${styles.num} ${styles.oneYear}`} style={{ background: heatColor(row.oneYear, oneYearValues) }}>
                {formatPct(row.oneYear)}
              </td>
            </tr>
          ))}
        </tbody>
        {(view.summaryRows.length > 0 || view.inflation) && (
          <tbody className={styles.footerBody}>
            {view.summaryRows.map((row) => (
              <tr key={row.assetClass} className={styles.summaryRow}>
                <th scope="row">{row.assetClass}</th>
                <PositionCells row={row} scale={scale} />
                <td className={styles.gap} />
                <td colSpan={forecastCols} />
              </tr>
            ))}
            {view.inflation && (
              <tr className={styles.inflationRow}>
                <th scope="row" colSpan={scale.length + 1}>
                  Inflation Assumption
                </th>
                <td className={styles.gap} />
                {view.inflation.history.map((v, i) => (
                  <td key={view.forecastYears[i]} className={styles.num}>
                    {formatPct(v, 2)}
                  </td>
                ))}
                <td className={styles.num}>{formatPct(view.inflation.oneYear, 2)}</td>
              </tr>
            )}
          </tbody>
        )}
      </table>
    </div>
  );
}

function Legend({ scaleNotes }) {
  return (
    <div className={styles.legend}>
      <strong className={styles.legendTitle}>Legend</strong>
      <ul>
        <li>
          <span className={`${styles.swatch} ${styles.current}`} /> Current positioning
        </li>
        <li>
          <span className={`${styles.swatch} ${styles.box}`} /> 0–6 month view
        </li>
        <li>
          <span className={styles.swatch}>
            <span className={styles.delta}>Δ</span>
          </span>{" "}
          6–12 month view
        </li>
      </ul>
      <ul>
        {scaleNotes.map((n) => (
          <li key={n.label}>
            <strong>{n.label}</strong> = {n.text}
          </li>
        ))}
      </ul>
      <p className={styles.legendNote}>1Y column is shaded green above and red below the median forecast.</p>
    </div>
  );
}

export default TaaPage;
