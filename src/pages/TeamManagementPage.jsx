import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader, Panel, StatCard, StatusMessage } from "../components/ui";
import useAsyncData from "../hooks/useAsyncData";
import { getPortfolioBook } from "../services/dataService";
import { formatCurrencyCompact, formatDate } from "../utils/format";
import styles from "./TeamManagementPage.module.css";

const TEAM_COLORS = ["#c97a4e", "#8eaacb", "#7fc8a9", "#c38dd6", "#eb6f6f", "#f2c94c", "#6fcf97", "#9aa5ff"];

function initials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({ name, color }) {
  return (
    <span className={styles.avatar} style={{ "--avatar-color": color ?? "var(--accent)" }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

function NewManagerForm({ teams, onCreate, onCancel }) {
  const [name, setName] = useState("");
  const [title, setTitle] = useState("Portfolio Manager");
  const [startDate, setStartDate] = useState("");
  const [teamIds, setTeamIds] = useState([]);

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onCreate({ name: name.trim(), title: title.trim(), startDate }, teamIds);
      }}
    >
      <label>
        Full name *
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Naledi Dlamini" required />
      </label>
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        Start date
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      </label>
      <fieldset className={styles.checkGroup}>
        <legend>Add to teams</legend>
        {teams.map((t) => (
          <label key={t.id} className={styles.check}>
            <input
              type="checkbox"
              checked={teamIds.includes(t.id)}
              onChange={() => setTeamIds((ids) => (ids.includes(t.id) ? ids.filter((i) => i !== t.id) : [...ids, t.id]))}
            />
            <span className={styles.dot} style={{ background: t.color }} /> {t.name}
          </label>
        ))}
      </fieldset>
      <div className={styles.formActions}>
        <button type="button" className={styles.secondary} onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className={styles.primary}>
          Add portfolio manager
        </button>
      </div>
    </form>
  );
}

function NewTeamForm({ managers, teamCount, onCreate, onCancel }) {
  const [name, setName] = useState("");
  const [leadId, setLeadId] = useState("");
  const [color, setColor] = useState(TEAM_COLORS[teamCount % TEAM_COLORS.length]);
  const [memberIds, setMemberIds] = useState([]);

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim() || !leadId) return;
        onCreate({ name: name.trim(), leadId, color, memberIds: [...new Set([leadId, ...memberIds])] });
      }}
    >
      <label>
        Team name *
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sustainable Investing" required />
      </label>
      <label>
        Team lead *
        <select value={leadId} onChange={(e) => setLeadId(e.target.value)} required>
          <option value="">Select…</option>
          {managers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Colour
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className={styles.colorInput} />
      </label>
      <fieldset className={styles.checkGroup}>
        <legend>Members</legend>
        {managers.map((m) => (
          <label key={m.id} className={styles.check}>
            <input
              type="checkbox"
              checked={m.id === leadId || memberIds.includes(m.id)}
              disabled={m.id === leadId}
              onChange={() =>
                setMemberIds((ids) => (ids.includes(m.id) ? ids.filter((i) => i !== m.id) : [...ids, m.id]))
              }
            />
            {m.name}
          </label>
        ))}
      </fieldset>
      <div className={styles.formActions}>
        <button type="button" className={styles.secondary} onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className={styles.primary}>
          Create team
        </button>
      </div>
    </form>
  );
}

function TeamCard({ team, managers, portfolios, onSetLead, onAddMember, onRemoveMember, onDelete }) {
  const members = team.memberIds.map((id) => managers.find((m) => m.id === id)).filter(Boolean);
  const candidates = managers.filter((m) => !team.memberIds.includes(m.id));
  const teamPortfolios = portfolios.filter((p) => p.teamId === team.id);
  const aum = teamPortfolios.reduce((sum, p) => sum + p.aum, 0);

  return (
    <article className={styles.teamCard} style={{ "--team-color": team.color }}>
      <header className={styles.teamHeader}>
        <h3>{team.name}</h3>
        <button
          type="button"
          className={styles.iconButton}
          onClick={() => onDelete(team.id)}
          disabled={teamPortfolios.length > 0}
          title={teamPortfolios.length ? "Move this team's portfolios before deleting it" : "Delete team"}
          aria-label={`Delete ${team.name}`}
        >
          🗑
        </button>
      </header>
      <p className={styles.teamStats}>
        {members.length} members · {teamPortfolios.length} portfolios · {formatCurrencyCompact(aum)} AUM
      </p>

      <label className={styles.inlineField}>
        Team lead
        <select value={team.leadId} onChange={(e) => onSetLead(team.id, e.target.value)}>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>

      <ul className={styles.memberList}>
        {members.map((m) => (
          <li key={m.id}>
            <Avatar name={m.name} color={team.color} />
            <span className={styles.memberName}>
              {m.name}
              <small>{m.id === team.leadId ? "Team lead" : m.title}</small>
            </span>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => onRemoveMember(team.id, m.id)}
              disabled={m.id === team.leadId}
              title={m.id === team.leadId ? "Choose a new lead before removing" : "Remove from team"}
              aria-label={`Remove ${m.name} from ${team.name}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      {candidates.length > 0 && (
        <select
          className={styles.addSelect}
          aria-label={`Add member to ${team.name}`}
          value=""
          onChange={(e) => e.target.value && onAddMember(team.id, e.target.value)}
        >
          <option value="">＋ Add member…</option>
          {candidates.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      )}

      {teamPortfolios.length > 0 && (
        <p className={styles.teamPortfolios}>
          {teamPortfolios.map((p) => p.name).join(" · ")}
        </p>
      )}
    </article>
  );
}

function ManagerDetail({ manager, teams, portfolios, clients, onToggleTeam, onTogglePortfolio, onRemove, onClose }) {
  const assigned = portfolios.filter((p) => p.managerIds.includes(manager.id));
  const leads = teams.filter((t) => t.leadId === manager.id);
  const byTeam = teams
    .map((t) => ({ team: t, items: portfolios.filter((p) => p.teamId === t.id) }))
    .filter((g) => g.items.length);

  return (
    <Panel
      title={manager.name}
      action={
        <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Close">
          ✕
        </button>
      }
    >
      <p className={styles.detailMeta}>
        {manager.title}
        {manager.startDate && ` · joined ${formatDate(manager.startDate)}`} · {assigned.length} portfolios ·{" "}
        {formatCurrencyCompact(assigned.reduce((sum, p) => sum + p.aum, 0))} AUM
      </p>

      <h4 className={styles.subhead}>Teams</h4>
      <div className={styles.teamToggles}>
        {teams.map((t) => {
          const isMember = t.memberIds.includes(manager.id);
          const isLead = t.leadId === manager.id;
          return (
            <label key={t.id} className={styles.check} title={isLead ? "Team lead: assign a new lead first" : ""}>
              <input type="checkbox" checked={isMember} disabled={isLead} onChange={() => onToggleTeam(t.id, manager.id)} />
              <span className={styles.dot} style={{ background: t.color }} /> {t.name}
              {isLead && <span className={styles.leadTag}>Lead</span>}
            </label>
          );
        })}
      </div>

      <h4 className={styles.subhead}>Assigned portfolios</h4>
      {byTeam.map(({ team, items }) => (
        <fieldset key={team.id} className={styles.portfolioGroup}>
          <legend>
            <span className={styles.dot} style={{ background: team.color }} /> {team.name}
          </legend>
          {items.map((p) => (
            <label key={p.id} className={styles.portfolioRow}>
              <input type="checkbox" checked={p.managerIds.includes(manager.id)} onChange={() => onTogglePortfolio(p.id, manager.id)} />
              <span>
                {p.name}
                <small>{clients.find((c) => c.id === p.clientId)?.name}</small>
              </span>
              <span className={styles.num}>{formatCurrencyCompact(p.aum)}</span>
            </label>
          ))}
        </fieldset>
      ))}

      <div className={styles.detailActions}>
        <Link to={`/portfolios?manager=${manager.id}`} className={styles.secondary}>
          View on Client Portfolios
        </Link>
        <button
          type="button"
          className={styles.danger}
          onClick={() => onRemove(manager.id)}
          disabled={leads.length > 0}
          title={leads.length ? `Leads ${leads.map((t) => t.name).join(", ")}; assign a new lead first` : ""}
        >
          Remove portfolio manager
        </button>
      </div>
    </Panel>
  );
}

function TeamBoard({ book }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [managers, setManagers] = useState(book.managers);
  const [teams, setTeams] = useState(book.teams);
  const [portfolios, setPortfolios] = useState(book.portfolios);
  const [form, setForm] = useState(null);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  const tab = searchParams.get("tab") === "managers" ? "managers" : "teams";
  const selected = managers.find((m) => m.id === searchParams.get("pm"));

  function setParams(params) {
    setSearchParams(params, { replace: true });
  }

  const updateTeam = (teamId, change) => setTeams((list) => list.map((t) => (t.id === teamId ? { ...t, ...change(t) } : t)));
  const toggleMember = (teamId, managerId) =>
    updateTeam(teamId, (t) => ({
      memberIds: t.memberIds.includes(managerId) ? t.memberIds.filter((id) => id !== managerId) : [...t.memberIds, managerId],
    }));
  const togglePortfolio = (portfolioId, managerId) =>
    setPortfolios((list) =>
      list.map((p) =>
        p.id === portfolioId
          ? {
              ...p,
              managerIds: p.managerIds.includes(managerId)
                ? p.managerIds.filter((id) => id !== managerId)
                : [...p.managerIds, managerId],
            }
          : p,
      ),
    );

  function createManager(details, teamIds) {
    const id = `pm-${crypto.randomUUID().slice(0, 8)}`;
    setManagers((list) => [...list, { id, ...details }]);
    setTeams((list) => list.map((t) => (teamIds.includes(t.id) ? { ...t, memberIds: [...t.memberIds, id] } : t)));
    setForm(null);
    setNotice(`${details.name} added. Assign portfolios below.`);
    setParams({ tab: "managers", pm: id });
  }

  function createTeam(details) {
    setTeams((list) => [...list, { id: `team-${crypto.randomUUID().slice(0, 8)}`, ...details }]);
    setForm(null);
    setNotice(`Team “${details.name}” created.`);
    setParams({});
  }

  function removeManager(managerId) {
    const manager = managers.find((m) => m.id === managerId);
    if (!window.confirm(`Remove ${manager.name}? They will be taken off all teams and portfolios.`)) return;
    setManagers((list) => list.filter((m) => m.id !== managerId));
    setTeams((list) => list.map((t) => ({ ...t, memberIds: t.memberIds.filter((id) => id !== managerId) })));
    setPortfolios((list) => list.map((p) => ({ ...p, managerIds: p.managerIds.filter((id) => id !== managerId) })));
    setNotice(`${manager.name} removed.`);
    setParams({ tab: "managers" });
  }

  function deleteTeam(teamId) {
    const team = teams.find((t) => t.id === teamId);
    if (!window.confirm(`Delete the ${team.name} team?`)) return;
    setTeams((list) => list.filter((t) => t.id !== teamId));
    setNotice(`Team “${team.name}” deleted.`);
  }

  const unassigned = portfolios.filter((p) => !p.managerIds.length);
  const unteamed = managers.filter((m) => !teams.some((t) => t.memberIds.includes(m.id)));
  const q = query.trim().toLowerCase();
  const managerRows = managers
    .filter((m) => !q || m.name.toLowerCase().includes(q) || m.title.toLowerCase().includes(q))
    .map((m) => {
      const assigned = portfolios.filter((p) => p.managerIds.includes(m.id));
      return {
        manager: m,
        teams: teams.filter((t) => t.memberIds.includes(m.id)),
        count: assigned.length,
        aum: assigned.reduce((sum, p) => sum + p.aum, 0),
      };
    });

  return (
    <>
      <div className={styles.demoBanner} role="note">
        <strong>Demo mode:</strong> changes here are for illustration only. They reset when you reload and don't
        update the other pages.
      </div>

      <div className={styles.statGrid}>
        <StatCard label="Portfolio Managers" value={managers.length} detail={unteamed.length ? `${unteamed.length} not on a team` : "All on a team"} tone={unteamed.length ? "negative" : undefined} />
        <StatCard label="Teams" value={teams.length} detail={`Avg ${(teams.reduce((s, t) => s + t.memberIds.length, 0) / (teams.length || 1)).toFixed(1)} members`} />
        <StatCard label="Portfolios" value={portfolios.length} detail={formatCurrencyCompact(portfolios.reduce((s, p) => s + p.aum, 0)) + " AUM"} />
        <StatCard
          label="Without a PM"
          value={unassigned.length}
          detail={unassigned.length ? unassigned.map((p) => p.name).join(" · ") : "Every portfolio is covered"}
          tone={unassigned.length ? "negative" : "positive"}
        />
      </div>

      <div className={styles.toolbar}>
        <div className={styles.tabs} role="tablist">
          <button type="button" role="tab" aria-selected={tab === "teams"} className={tab === "teams" ? styles.tabActive : ""} onClick={() => setParams({})}>
            👥 Teams
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "managers"}
            className={tab === "managers" ? styles.tabActive : ""}
            onClick={() => setParams({ tab: "managers" })}
          >
            🧑‍💼 Portfolio managers
          </button>
        </div>
        <div className={styles.toolbarActions}>
          <button type="button" className={styles.secondary} onClick={() => setForm(form === "team" ? null : "team")}>
            ＋ New team
          </button>
          <button type="button" className={styles.primary} onClick={() => setForm(form === "manager" ? null : "manager")}>
            ＋ New portfolio manager
          </button>
        </div>
      </div>

      {notice && (
        <p className={styles.notice} role="status">
          {notice}
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss">
            ✕
          </button>
        </p>
      )}

      {form === "manager" && (
        <Panel title="New portfolio manager" className={styles.formPanel}>
          <NewManagerForm teams={teams} onCreate={createManager} onCancel={() => setForm(null)} />
        </Panel>
      )}
      {form === "team" && (
        <Panel title="New team" className={styles.formPanel}>
          <NewTeamForm managers={managers} teamCount={teams.length} onCreate={createTeam} onCancel={() => setForm(null)} />
        </Panel>
      )}

      {tab === "teams" ? (
        <div className={styles.teamGrid}>
          {teams.map((t) => (
            <TeamCard
              key={t.id}
              team={t}
              managers={managers}
              portfolios={portfolios}
              onSetLead={(teamId, leadId) => updateTeam(teamId, () => ({ leadId }))}
              onAddMember={toggleMember}
              onRemoveMember={toggleMember}
              onDelete={deleteTeam}
            />
          ))}
        </div>
      ) : (
        <div className={selected ? styles.split : ""}>
          <Panel
            title="All portfolio managers"
            action={
              <input
                type="search"
                className={styles.search}
                placeholder="Search name or title…"
                aria-label="Search portfolio managers"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            }
          >
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Teams</th>
                    <th className={styles.num}>Portfolios</th>
                    <th className={styles.num}>AUM</th>
                  </tr>
                </thead>
                <tbody>
                  {managerRows.map(({ manager, teams: pmTeams, count, aum }) => (
                    <tr
                      key={manager.id}
                      className={manager.id === selected?.id ? styles.rowActive : ""}
                      onClick={() => setParams({ tab: "managers", pm: manager.id })}
                    >
                      <td>
                        <button type="button" className={styles.nameButton}>
                          <Avatar name={manager.name} color={pmTeams[0]?.color} />
                          <span className={styles.memberName}>
                            {manager.name}
                            <small>{manager.title}</small>
                          </span>
                        </button>
                      </td>
                      <td>
                        <div className={styles.teamChips}>
                          {pmTeams.length ? (
                            pmTeams.map((t) => (
                              <span key={t.id} className={styles.teamChip} style={{ "--team-color": t.color }}>
                                {t.name}
                                {t.leadId === manager.id && " ★"}
                              </span>
                            ))
                          ) : (
                            <span className={styles.muted}>No team</span>
                          )}
                        </div>
                      </td>
                      <td className={styles.num}>{count}</td>
                      <td className={styles.num}>{formatCurrencyCompact(aum)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          {selected && (
            <ManagerDetail
              manager={selected}
              teams={teams}
              portfolios={portfolios}
              clients={book.clients}
              onToggleTeam={toggleMember}
              onTogglePortfolio={togglePortfolio}
              onRemove={removeManager}
              onClose={() => setParams({ tab: "managers" })}
            />
          )}
        </div>
      )}
    </>
  );
}

function TeamManagementPage() {
  const { data, loading, error } = useAsyncData(getPortfolioBook);
  return (
    <>
      <PageHeader
        title="Team Management"
        subtitle="Add portfolio managers and teams, choose who sits on each team, and assign portfolios to PMs."
        isSample={data?.isSample}
      />
      {data ? <TeamBoard book={data} /> : <StatusMessage loading={loading} error={error} />}
    </>
  );
}

export default TeamManagementPage;
