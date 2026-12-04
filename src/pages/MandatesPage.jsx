import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, Panel, StatCard, StatusMessage } from "../components/ui";
import useAsyncData from "../hooks/useAsyncData";
import { getPortfolioBook } from "../services/dataService";
import { formatCurrencyCompact, formatPercent } from "../utils/format";
import { assignmentsForPortfolio, parseAssignmentDraft, summarizeAssignments } from "../utils/mandates";
import styles from "./MandatesPage.module.css";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const formatMoney = (value) => dollars.format(value);

function MandatesPage() {
  const { data, loading, error } = useAsyncData(getPortfolioBook);
  if (!data) return <StatusMessage loading={loading} error={error} />;
  return <MandateBoard data={data} />;
}

function MandateBoard({ data }) {
  const { portfolios, clients, managers, fundManagers } = data;
  const [scenarios, setScenarios] = useState({});
  const [editingId, setEditingId] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const [pmFilter, setPmFilter] = useState("");
  const [fundFilter, setFundFilter] = useState("");
  const [query, setQuery] = useState("");

  const clientById = Object.fromEntries(clients.map((client) => [client.id, client]));
  const managerById = Object.fromEntries(fundManagers.map((manager) => [manager.id, manager]));
  const assignments = Object.fromEntries(portfolios.map((portfolio) => [
    portfolio.id, scenarios[portfolio.id] ?? assignmentsForPortfolio(fundManagers, portfolio.id),
  ]));
  const filtered = portfolios.filter((portfolio) => {
    const text = [portfolio.name, clientById[portfolio.clientId].name,
      ...assignments[portfolio.id].map((item) => managerById[item.managerId].firm)].join(" ").toLowerCase();
    return (!clientFilter || portfolio.clientId === clientFilter)
      && (!pmFilter || portfolio.managerIds.includes(pmFilter))
      && (!fundFilter || assignments[portfolio.id].some((item) => item.managerId === fundFilter))
      && text.includes(query.trim().toLowerCase());
  });
  const summaries = filtered.map((portfolio) => summarizeAssignments(assignments[portfolio.id], portfolio.aum));
  const totalAum = filtered.reduce((sum, portfolio) => sum + portfolio.aum, 0);
  const totalAssigned = summaries.reduce((sum, item) => sum + item.assigned, 0);
  const totalUnassigned = summaries.reduce((sum, item) => sum + item.unassigned, 0);
  const overCount = summaries.filter((item) => item.excess > 0).length;
  const editingPortfolio = portfolios.find((portfolio) => portfolio.id === editingId);

  return (
    <>
      <PageHeader title="Fund Manager Allocations" subtitle="See which external managers hold each portfolio's assets and model changes to their assignments." isSample={data.isSample} />
      <p className={styles.notice}><strong>Temporary scenario:</strong> Changes stay on this page only and are lost when you leave or reload. Clients and Fund Manager Reviews continue to show the original data. Unassigned amounts are not necessarily managed in-house.</p>
      <div className={styles.filters}>
        <label>Client
          <select value={clientFilter} onChange={(event) => setClientFilter(event.target.value)}>
            <option value="">All clients</option>
            {clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
          </select>
        </label>
        <label>Portfolio manager
          <select value={pmFilter} onChange={(event) => setPmFilter(event.target.value)}>
            <option value="">All portfolio managers</option>
            {managers.toSorted((a, b) => a.name.localeCompare(b.name)).map((manager) => <option key={manager.id} value={manager.id}>{manager.name}</option>)}
          </select>
        </label>
        <label>External fund manager
          <select value={fundFilter} onChange={(event) => setFundFilter(event.target.value)}>
            <option value="">All fund managers</option>
            {fundManagers.toSorted((a, b) => a.firm.localeCompare(b.firm)).map((manager) => <option key={manager.id} value={manager.id}>{manager.firm}</option>)}
          </select>
        </label>
        <label className={styles.search}>Search
          <input type="search" placeholder="Portfolio, client or fund manager" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      {fundFilter && <p className={styles.helper}>Matching portfolios show all of their assignments, not just the selected manager.</p>}
      <div className={styles.stats}>
        <StatCard label="Portfolios in view" value={filtered.length} detail={`${formatCurrencyCompact(totalAum)} total portfolio AUM`} />
        <StatCard label="Assigned to fund managers" value={formatCurrencyCompact(totalAssigned)} detail="Full assignments for portfolios in view" />
        <StatCard label="Unassigned to fund managers" value={formatCurrencyCompact(totalUnassigned)} detail="Sum of positive portfolio balances" />
        <StatCard label="Above portfolio AUM" value={overCount} detail="Portfolios requiring review" tone={overCount ? "negative" : undefined} />
      </div>

      {editingPortfolio && <AssignmentEditor
        key={editingPortfolio.id}
        portfolio={editingPortfolio}
        assignments={assignments[editingPortfolio.id]}
        fundManagers={fundManagers}
        onCancel={() => setEditingId("")}
        onSave={(items) => {
          setScenarios((current) => ({ ...current, [editingPortfolio.id]: items }));
          setEditingId("");
        }}
      />}

      <div className={styles.list}>
        {filtered.map((portfolio) => {
          const items = assignments[portfolio.id];
          const summary = summarizeAssignments(items, portfolio.aum);
          const isScenario = Object.hasOwn(scenarios, portfolio.id);
          return <Panel key={portfolio.id} className={styles.portfolio}>
            <div className={styles.portfolioHeader}>
              <div>
                <h2>{portfolio.name}</h2>
                <p><Link to={`/clients?client=${portfolio.clientId}`}>{clientById[portfolio.clientId].name}</Link> · Portfolio AUM {formatMoney(portfolio.aum)}</p>
              </div>
              <div className={styles.actions}>
                {isScenario && <span className={styles.badge}>Scenario</span>}
                <button type="button" className={styles.button} disabled={Boolean(editingId)} onClick={() => setEditingId(portfolio.id)}>Edit assignments</button>
                {isScenario && <button type="button" className={styles.button} disabled={Boolean(editingId)} onClick={() => setScenarios((current) => {
                  const next = { ...current };
                  delete next[portfolio.id];
                  return next;
                })}>Reset</button>}
              </div>
            </div>
            {items.length ? <div className={styles.tableWrap}><table className={styles.table}>
              <thead><tr><th>External fund manager</th><th>Strategy</th><th className={styles.numeric}>Amount</th><th className={styles.numeric}>Portfolio share</th></tr></thead>
              <tbody>{items.map((item) => {
                const manager = managerById[item.managerId];
                return <tr key={item.managerId}>
                  <td><Link to={`/managers?manager=${manager.id}`}>{manager.firm}</Link></td>
                  <td>{manager.strategy}</td>
                  <td className={styles.numeric}>{formatMoney(item.amount)}</td>
                  <td className={styles.numeric}>{portfolio.aum ? formatPercent(item.amount / portfolio.aum, 1) : "—"}</td>
                </tr>;
              })}</tbody>
            </table></div> : <p className={styles.empty}>No external fund managers assigned.</p>}
            <div className={styles.totals}>
              <span>Assigned <strong>{formatMoney(summary.assigned)}</strong></span>
              <span>Unassigned <strong>{formatMoney(summary.unassigned)}</strong></span>
              {summary.excess > 0 && <span className={styles.warning}>Above AUM by {formatMoney(summary.excess)} — review assignments.</span>}
            </div>
          </Panel>;
        })}
        {!filtered.length && <p className={styles.empty}>No portfolios match these filters.</p>}
      </div>
    </>
  );
}

function AssignmentEditor({ portfolio, assignments, fundManagers, onCancel, onSave }) {
  const [draft, setDraft] = useState(() => assignments.map((item) => ({ ...item, amount: String(item.amount) })));
  const [error, setError] = useState("");
  const editorRef = useRef(null);

  useEffect(() => {
    editorRef.current?.focus();
  }, []);

  function submit(event) {
    event.preventDefault();
    try {
      onSave(parseAssignmentDraft(draft, new Set(fundManagers.map((manager) => manager.id))));
    } catch (issue) {
      setError(issue.message);
    }
  }

  function update(index, field, value) {
    setDraft((current) => current.map((item, i) => i === index ? { ...item, [field]: value } : item));
    setError("");
  }

  const validAmounts = draft.every((item) => /^\d+(?:\.\d{1,2})?$/.test(item.amount) && Number.isFinite(Number(item.amount)) && Number(item.amount) > 0);
  const excess = validAmounts
    ? summarizeAssignments(draft.map((item) => ({ amount: Number(item.amount) })), portfolio.aum).excess
    : 0;

  return <div ref={editorRef} tabIndex={-1}><Panel title={`Edit assignments — ${portfolio.name}`} className={styles.editor}>
    <p className={styles.helper}>Enter dollar amounts, not percentages. Remove a row to remove an assignment. Portfolio AUM: {formatMoney(portfolio.aum)}.</p>
    <form onSubmit={submit} noValidate>
      {draft.map((item, index) => <div className={styles.editRow} key={index}>
        <label>Fund manager
          <select aria-label={`Fund manager for assignment ${index + 1}`} value={item.managerId} onChange={(event) => update(index, "managerId", event.target.value)}>
            <option value="">Choose a fund manager</option>
            {fundManagers.toSorted((a, b) => a.firm.localeCompare(b.firm)).map((manager) => <option key={manager.id} value={manager.id} disabled={draft.some((other, i) => i !== index && other.managerId === manager.id)}>{manager.firm} — {manager.strategy}</option>)}
          </select>
        </label>
        <label>Amount (USD)
          <input type="number" min="0.01" step="0.01" aria-label={`Amount for assignment ${index + 1} in USD`} value={item.amount} onChange={(event) => update(index, "amount", event.target.value)} />
        </label>
        <button type="button" className={styles.button} aria-label={`Remove assignment ${index + 1}`} onClick={() => { setDraft((current) => current.filter((_, i) => i !== index)); setError(""); }}>Remove</button>
      </div>)}
      {!draft.length && <p className={styles.helper}>No assignments. Save to leave this portfolio unassigned.</p>}
      {excess > 0 && <p className={styles.warning} role="status">Assignments exceed portfolio AUM by {formatMoney(excess)}. You can still save this scenario.</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.editorActions}>
        <button type="button" className={styles.button} disabled={draft.length >= fundManagers.length} onClick={() => setDraft((current) => [...current, { managerId: "", amount: "" }])}>+ Add manager</button>
        <button type="submit" className={styles.primary}>Save scenario</button>
        <button type="button" className={styles.button} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  </Panel></div>;
}

export default MandatesPage;
