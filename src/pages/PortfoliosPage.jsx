import { Link, useSearchParams } from "react-router-dom";
import { PageHeader, Panel, StatCard, StatusMessage } from "../components/ui";
import useAsyncData from "../hooks/useAsyncData";
import { getPortfolioBook } from "../services/dataService";
import { formatCurrencyCompact, formatPercent } from "../utils/format";
import styles from "./PortfoliosPage.module.css";

const ALL = "";

function summarize(portfolios) {
  const totalAum = portfolios.reduce((sum, p) => sum + p.aum, 0);
  const weightedReturn = totalAum
    ? portfolios.reduce((sum, p) => sum + p.ytdReturn * p.aum, 0) / totalAum
    : 0;
  return { totalAum, weightedReturn };
}

function PortfoliosPage() {
  const { data, loading, error } = useAsyncData(getPortfolioBook);
  const [searchParams, setSearchParams] = useSearchParams();

  if (!data) return <StatusMessage loading={loading} error={error} />;

  const { managers, teams, clients, portfolios } = data;
  const managerId = searchParams.get("manager") ?? ALL;
  const teamId = searchParams.get("team") ?? ALL;
  const query = searchParams.get("q") ?? "";

  const managerById = Object.fromEntries(managers.map((m) => [m.id, m]));
  const teamById = Object.fromEntries(teams.map((t) => [t.id, t]));
  const clientById = Object.fromEntries(clients.map((c) => [c.id, c]));
  const selectedManager = managerById[managerId];

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = portfolios.filter(
    (p) =>
      (!managerId || p.managerIds.includes(managerId)) &&
      (!teamId || p.teamId === teamId) &&
      (!normalizedQuery ||
        p.name.toLowerCase().includes(normalizedQuery) ||
        clientById[p.clientId].name.toLowerCase().includes(normalizedQuery)),
  );

  const visibleTeams = teams.filter(
    (t) => (!managerId || t.memberIds.includes(managerId)) && (!teamId || t.id === teamId),
  );

  const { totalAum, weightedReturn } = summarize(filtered);
  const clientCount = new Set(filtered.map((p) => p.clientId)).size;
  const hasFilters = managerId || teamId || query;

  return (
    <>
      <PageHeader
        title="Client Portfolios"
        subtitle="Filter the book by portfolio manager to see their teams and the portfolios they are responsible for."
        isSample={data.isSample}
      />

      <div className={styles.filters}>
        <label>
          Portfolio manager
          <select value={managerId} onChange={(e) => updateParam("manager", e.target.value)}>
            <option value={ALL}>All managers</option>
            {managers
              .toSorted((a, b) => a.name.localeCompare(b.name))
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          Team
          <select value={teamId} onChange={(e) => updateParam("team", e.target.value)}>
            <option value={ALL}>All teams</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.search}>
          Search
          <input
            type="search"
            placeholder="Portfolio or client name"
            value={query}
            onChange={(e) => updateParam("q", e.target.value)}
          />
        </label>
        {hasFilters && (
          <button type="button" className={styles.clear} onClick={() => setSearchParams({}, { replace: true })}>
            Clear filters
          </button>
        )}
      </div>

      {selectedManager && (
        <p className={styles.managerBanner}>
          Showing <strong>{selectedManager.name}</strong> · {selectedManager.title}
        </p>
      )}

      <div className={styles.statGrid}>
        <StatCard label="Portfolios" value={filtered.length} />
        <StatCard label="Clients" value={clientCount} />
        <StatCard label="Assets Under Management" value={formatCurrencyCompact(totalAum)} />
        <StatCard
          label="AUM-Weighted YTD Return"
          value={formatPercent(weightedReturn, 1, true)}
          tone={weightedReturn >= 0 ? "positive" : "negative"}
        />
      </div>

      <h2 className={styles.sectionTitle}>Teams</h2>
      <div className={styles.teamGrid}>
        {visibleTeams.map((team) => {
          const teamPortfolios = filtered.filter((p) => p.teamId === team.id);
          const isSelected = teamId === team.id;
          return (
            <button
              key={team.id}
              type="button"
              className={`${styles.teamCard} ${isSelected ? styles.teamSelected : ""}`}
              style={{ "--team-color": team.color }}
              onClick={() => updateParam("team", isSelected ? ALL : team.id)}
              aria-pressed={isSelected}
            >
              <div className={styles.teamHeader}>
                <h3>{team.name}</h3>
                <span>{formatCurrencyCompact(teamPortfolios.reduce((s, p) => s + p.aum, 0))}</span>
              </div>
              <ul className={styles.memberList}>
                {team.memberIds.map((id) => (
                  <li key={id} className={id === managerId ? styles.memberHighlight : ""}>
                    {managerById[id].name}
                    {id === team.leadId && <span className={styles.leadBadge}>Lead</span>}
                  </li>
                ))}
              </ul>
              <p className={styles.teamFooter}>
                {teamPortfolios.length} portfolio{teamPortfolios.length === 1 ? "" : "s"} in view
              </p>
            </button>
          );
        })}
        {visibleTeams.length === 0 && <p className={styles.empty}>No teams match the current filters.</p>}
      </div>

      <Panel title="Portfolios">
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Portfolio</th>
                <th>Client</th>
                <th>Team</th>
                <th>Managers</th>
                <th>Benchmark</th>
                <th>Risk</th>
                <th className={styles.numeric}>AUM</th>
                <th className={styles.numeric}>YTD</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const team = teamById[p.teamId];
                return (
                  <tr key={p.id}>
                    <td className={styles.strong}>{p.name}</td>
                    <td>
                      <Link to={`/clients?client=${p.clientId}`} className={styles.clientLink}>
                        {clientById[p.clientId].name}
                      </Link>
                      <span className={styles.clientType}>{clientById[p.clientId].type}</span>
                    </td>
                    <td>
                      <span className={styles.teamChip} style={{ "--team-color": team.color }}>
                        {team.name}
                      </span>
                    </td>
                    <td>
                      {p.managerIds.map((id, index) => (
                        <button
                          key={id}
                          type="button"
                          className={`${styles.managerLink} ${id === managerId ? styles.memberHighlight : ""}`}
                          onClick={() => updateParam("manager", id)}
                          title={index === 0 ? "Lead PM" : "Co-PM"}
                        >
                          {managerById[id].name}
                        </button>
                      ))}
                    </td>
                    <td className={styles.muted}>{p.benchmark}</td>
                    <td>{p.risk}</td>
                    <td className={styles.numeric}>{formatCurrencyCompact(p.aum)}</td>
                    <td className={`${styles.numeric} ${p.ytdReturn >= 0 ? styles.positive : styles.negative}`}>
                      {formatPercent(p.ytdReturn, 1, true)}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className={styles.empty}>
                    No portfolios match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

export default PortfoliosPage;
