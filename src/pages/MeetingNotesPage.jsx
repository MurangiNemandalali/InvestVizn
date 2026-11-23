import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader, Panel, StatCard, StatusMessage } from "../components/ui";
import useAsyncData from "../hooks/useAsyncData";
import useNow from "../hooks/useNow";
import { deleteMeetingNote, getMeetingNotes, saveMeetingNote } from "../services/dataService";
import { addEvent } from "../services/scheduleStore";
import { formatDate } from "../utils/format";
import styles from "./MeetingNotesPage.module.css";

// Params used by other pages (e.g. Schedule) to open a pre-filled new note.
const PREFILL_PARAMS = ["nType", "nWith", "nTitle", "nDate", "nAttendees"];

function counterpartyOf(note, data) {
  if (note.type === "client") {
    const client = data.clients.find((c) => c.id === note.counterpartyId);
    return client && { name: client.name, detail: client.type, href: `/clients?client=${client.id}` };
  }
  const fm = data.fundManagers.find((f) => f.id === note.counterpartyId);
  return fm && { name: fm.firm, detail: fm.strategy, href: `/managers?manager=${fm.id}` };
}

function isOverdue(item, today) {
  return !item.done && item.due && item.due < today;
}

function MeetingNotesPage() {
  const { data, loading, error } = useAsyncData(getMeetingNotes);
  if (!data) return <StatusMessage loading={loading} error={error} />;
  return <MeetingNotesBoard data={data} />;
}

function MeetingNotesBoard({ data }) {
  const [notes, setNotes] = useState(data.notes);
  const [searchParams, setSearchParams] = useSearchParams();
  const now = useNow();
  const today = new Date(now).toLocaleDateString("en-CA");

  const typeFilter = searchParams.get("type") ?? "";
  const withFilter = searchParams.get("with") ?? "";
  const query = searchParams.get("q") ?? "";
  const mode = searchParams.get("mode");
  const selected = notes.find((n) => n.id === searchParams.get("note"));

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setSearchParams(next, { replace: true });
  };

  const counterpartyOptions = [
    ...(typeFilter !== "fundManager" ? data.clients.map((c) => ({ id: c.id, name: c.name, type: "client" })) : []),
    ...(typeFilter !== "client" ? data.fundManagers.map((f) => ({ id: f.id, name: f.firm, type: "fundManager" })) : []),
  ];

  const q = query.trim().toLowerCase();
  const visible = notes
    .filter((n) => !typeFilter || n.type === typeFilter)
    .filter((n) => !withFilter || n.counterpartyId === withFilter)
    .filter(
      (n) =>
        !q ||
        [n.title, n.summary, n.discussion, n.attendees, counterpartyOf(n, data)?.name, ...n.actionItems.map((a) => a.text)]
          .join(" ")
          .toLowerCase()
          .includes(q),
    )
    .toSorted((a, b) => b.date.localeCompare(a.date));

  const openItems = notes.flatMap((note) => note.actionItems.filter((a) => !a.done).map((item) => ({ item, note })));
  const overdue = openItems.filter(({ item }) => isOverdue(item, today));
  const nextFollowUp = notes
    .filter((n) => n.followUp && n.followUp >= today)
    .toSorted((a, b) => a.followUp.localeCompare(b.followUp))[0];

  const persist = async (note) => {
    const result = await saveMeetingNote(note);
    setNotes(result.notes);
    return result.note;
  };

  const handleSave = async (note, scheduleFollowUp) => {
    const saved = await persist(note);
    if (scheduleFollowUp && saved.followUp) {
      const start = new Date(`${saved.followUp}T10:00`);
      addEvent({
        type: "meeting",
        title: `Follow-up: ${counterpartyOf(saved, data)?.name} — ${saved.title}`,
        start: start.toISOString(),
        end: new Date(start.getTime() + 60 * 60 * 1000).toISOString(),
        location: "",
        attendees: saved.attendees,
        notes: `Follow-up from the meeting on ${formatDate(saved.date)}. Open actions: ${saved.actionItems.filter((a) => !a.done).length}.`,
        clientId: saved.type === "client" ? saved.counterpartyId : undefined,
        reminders: [1440, 60],
      });
    }
    updateParams({ mode: null, note: saved.id, ...Object.fromEntries(PREFILL_PARAMS.map((p) => [p, null])) });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this meeting note?")) return;
    setNotes(await deleteMeetingNote(id));
    updateParams({ note: null });
  };

  const toggleAction = (note, actionId) =>
    persist({ ...note, actionItems: note.actionItems.map((a) => (a.id === actionId ? { ...a, done: !a.done } : a)) });

  const formInitial =
    mode === "edit" && selected
      ? selected
      : {
          type: searchParams.get("nType") ?? (typeFilter || "client"),
          counterpartyId: searchParams.get("nWith") ?? withFilter,
          title: searchParams.get("nTitle") ?? "",
          date: searchParams.get("nDate") ?? today,
          attendees: searchParams.get("nAttendees") ?? "",
        };

  return (
    <>
      <PageHeader
        title="Meeting Notes"
        subtitle="Record what was discussed, what was decided and who owes what after meetings with clients and fund managers."
        isSample={data.isSample}
      />

      <div className={styles.statGrid}>
        <StatCard
          label="Meetings Logged"
          value={notes.length}
          detail={`${notes.filter((n) => n.type === "client").length} client · ${notes.filter((n) => n.type === "fundManager").length} fund manager`}
        />
        <StatCard label="Open Action Items" value={openItems.length} detail="Across all meetings" />
        <StatCard
          label="Overdue Actions"
          value={overdue.length}
          detail={overdue.length ? "Past their due date" : "Nothing overdue"}
          tone={overdue.length ? "negative" : "positive"}
        />
        <StatCard
          label="Next Follow-up"
          value={nextFollowUp ? formatDate(nextFollowUp.followUp) : "—"}
          detail={nextFollowUp ? counterpartyOf(nextFollowUp, data)?.name : "None scheduled"}
        />
      </div>

      <div className={styles.layout}>
        <Panel className={styles.listPanel}>
          <div className={styles.listToolbar}>
            <div className={styles.segmented} role="group" aria-label="Meeting type">
              {[["", "All"], ["client", "Clients"], ["fundManager", "Fund managers"]].map(([id, label]) => (
                <button
                  key={id || "all"}
                  type="button"
                  aria-pressed={typeFilter === id}
                  className={typeFilter === id ? styles.segmentActive : ""}
                  onClick={() => updateParams({ type: id, with: null })}
                >
                  {label}
                </button>
              ))}
            </div>
            <select value={withFilter} onChange={(e) => updateParams({ with: e.target.value })} aria-label="Client or fund manager">
              <option value="">All {typeFilter === "client" ? "clients" : typeFilter === "fundManager" ? "fund managers" : "clients & fund managers"}</option>
              {counterpartyOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
            <input type="search" value={query} onChange={(e) => updateParams({ q: e.target.value })} placeholder="Search notes…" aria-label="Search notes" />
            <button type="button" className={styles.primary} onClick={() => updateParams({ mode: "new", note: null })}>
              + New meeting note
            </button>
          </div>

          <ul className={styles.noteList}>
            {visible.map((note) => {
              const cp = counterpartyOf(note, data);
              const open = note.actionItems.filter((a) => !a.done);
              const late = open.some((a) => isOverdue(a, today));
              return (
                <li key={note.id}>
                  <button
                    type="button"
                    className={`${styles.noteCard} ${selected?.id === note.id && mode !== "new" ? styles.noteCardActive : ""}`}
                    onClick={() => updateParams({ note: note.id, mode: null })}
                  >
                    <span className={styles.noteCardTop}>
                      <span className={`${styles.typeBadge} ${note.type === "client" ? styles.typeClient : styles.typeFund}`}>
                        {data.types[note.type].icon} {data.types[note.type].label}
                      </span>
                      <span className={styles.muted}>{formatDate(note.date)}</span>
                    </span>
                    <strong>{cp?.name ?? "Unknown"}</strong>
                    <span>{note.title}</span>
                    <span className={styles.noteCardMeta}>
                      {note.category}
                      {open.length > 0 && (
                        <span className={late ? styles.negative : ""}>
                          {" "}
                          · {open.length} open action{open.length > 1 ? "s" : ""}
                          {late && " (overdue)"}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
            {visible.length === 0 && <li className={styles.empty}>No meeting notes match these filters.</li>}
          </ul>
        </Panel>

        <div className={styles.mainPane}>
          {mode === "new" || (mode === "edit" && selected) ? (
            <NoteForm
              key={mode === "edit" ? selected.id : `new-${formInitial.counterpartyId}-${formInitial.title}`}
              initial={formInitial}
              data={data}
              isEdit={mode === "edit"}
              onSave={handleSave}
              onCancel={() => updateParams({ mode: null, ...Object.fromEntries(PREFILL_PARAMS.map((p) => [p, null])) })}
            />
          ) : selected ? (
            <NoteDetail
              note={selected}
              data={data}
              today={today}
              onEdit={() => updateParams({ mode: "edit" })}
              onDelete={() => handleDelete(selected.id)}
              onClose={() => updateParams({ note: null })}
              onToggleAction={(actionId) => toggleAction(selected, actionId)}
            />
          ) : (
            <ActionTracker items={openItems} data={data} today={today} onOpen={(id) => updateParams({ note: id })} />
          )}
        </div>
      </div>
    </>
  );
}

function ActionTracker({ items, data, today, onOpen }) {
  const sorted = items.toSorted((a, b) => (a.item.due || "9999").localeCompare(b.item.due || "9999"));
  return (
    <Panel title="Open Action Items">
      <p className={styles.muted}>Select a meeting on the left to read the full notes, or start a new one.</p>
      <ul className={styles.tracker}>
        {sorted.map(({ item, note }) => (
          <li key={`${note.id}-${item.id}`}>
            <button type="button" onClick={() => onOpen(note.id)}>
              <span>
                <strong>{item.text}</strong>
                <span className={styles.muted}>
                  {counterpartyOf(note, data)?.name} · {note.title}
                </span>
              </span>
              <span className={styles.trackerMeta}>
                <span>{item.owner || "Unassigned"}</span>
                <span className={isOverdue(item, today) ? styles.negative : styles.muted}>
                  {item.due ? `${isOverdue(item, today) ? "Overdue · " : "Due "}${formatDate(item.due)}` : "No due date"}
                </span>
              </span>
            </button>
          </li>
        ))}
        {sorted.length === 0 && <li className={styles.empty}>All action items are done. 🎉</li>}
      </ul>
    </Panel>
  );
}

function NoteDetail({ note, data, today, onEdit, onDelete, onClose, onToggleAction }) {
  const cp = counterpartyOf(note, data);
  return (
    <Panel className={styles.detail}>
      <div className={styles.detailHeader}>
        <div>
          <span className={`${styles.typeBadge} ${note.type === "client" ? styles.typeClient : styles.typeFund}`}>
            {data.types[note.type].icon} {data.types[note.type].label} meeting · {note.category}
          </span>
          <h2>{note.title}</h2>
          <p className={styles.muted}>
            {cp ? <Link to={cp.href}>{cp.name}</Link> : "Unknown"} · {formatDate(note.date)}
            {note.location && ` · ${note.location}`}
          </p>
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={onEdit}>
            Edit
          </button>
          <button type="button" onClick={onDelete}>
            Delete
          </button>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      {note.attendees && (
        <section className={styles.section}>
          <h3>Attendees</h3>
          <p>{note.attendees}</p>
        </section>
      )}
      {note.summary && (
        <section className={styles.section}>
          <h3>Summary</h3>
          <p className={styles.summary}>{note.summary}</p>
        </section>
      )}
      {note.discussion && (
        <section className={styles.section}>
          <h3>Discussion</h3>
          <ul className={styles.bullets}>
            {note.discussion.split("\n").filter(Boolean).map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </section>
      )}
      {note.decisions.length > 0 && (
        <section className={styles.section}>
          <h3>Decisions</h3>
          <ul className={styles.bullets}>
            {note.decisions.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </section>
      )}
      <section className={styles.section}>
        <h3>Action items</h3>
        {note.actionItems.length === 0 ? (
          <p className={styles.muted}>No action items.</p>
        ) : (
          <ul className={styles.actionList}>
            {note.actionItems.map((a) => (
              <li key={a.id} className={a.done ? styles.actionDone : ""}>
                <label>
                  <input type="checkbox" checked={a.done} onChange={() => onToggleAction(a.id)} />
                  <span>{a.text}</span>
                </label>
                <span className={styles.trackerMeta}>
                  <span>{a.owner || "Unassigned"}</span>
                  <span className={isOverdue(a, today) ? styles.negative : styles.muted}>
                    {a.due ? `${isOverdue(a, today) ? "Overdue · " : "Due "}${formatDate(a.due)}` : ""}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className={styles.muted}>Follow-up meeting: {note.followUp ? formatDate(note.followUp) : "not set"}</p>
    </Panel>
  );
}

function emptyAction() {
  return { id: crypto.randomUUID(), text: "", owner: "", due: "", done: false };
}

function NoteForm({ initial, data, isEdit, onSave, onCancel }) {
  const [form, setForm] = useState(() => ({
    id: initial.id,
    type: initial.type ?? "client",
    counterpartyId: initial.counterpartyId ?? "",
    category: initial.category ?? data.categories[initial.type ?? "client"][0],
    title: initial.title ?? "",
    date: initial.date ?? "",
    location: initial.location ?? "",
    attendees: initial.attendees ?? "",
    summary: initial.summary ?? "",
    discussion: initial.discussion ?? "",
    decisions: (initial.decisions ?? []).join("\n"),
    actionItems: initial.actionItems?.length ? initial.actionItems : [emptyAction()],
    followUp: initial.followUp ?? "",
  }));
  const [scheduleFollowUp, setScheduleFollowUp] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setType = (type) =>
    setForm((f) => (f.type === type ? f : { ...f, type, counterpartyId: "", category: data.categories[type][0] }));
  const setAction = (id, key, value) =>
    setForm((f) => ({ ...f, actionItems: f.actionItems.map((a) => (a.id === id ? { ...a, [key]: value } : a)) }));

  const options =
    form.type === "client"
      ? data.clients.map((c) => ({ id: c.id, name: c.name }))
      : data.fundManagers.map((f) => ({ id: f.id, name: `${f.firm} — ${f.strategy}` }));
  const valid = form.counterpartyId && form.title.trim() && form.date;

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onSave(
      {
        ...form,
        title: form.title.trim(),
        decisions: form.decisions.split("\n").map((d) => d.trim()).filter(Boolean),
        actionItems: form.actionItems.filter((a) => a.text.trim()).map((a) => ({ ...a, text: a.text.trim() })),
      },
      scheduleFollowUp,
    );
  };

  return (
    <Panel title={isEdit ? "Edit Meeting Note" : "New Meeting Note"}>
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.segmented} role="group" aria-label="Meeting with">
          {Object.entries(data.types).map(([id, t]) => (
            <button key={id} type="button" aria-pressed={form.type === id} className={form.type === id ? styles.segmentActive : ""} onClick={() => setType(id)}>
              {t.icon} {t.label} meeting
            </button>
          ))}
        </div>

        <div className={styles.formGrid}>
          <label>
            {form.type === "client" ? "Client" : "Fund manager"} *
            <select value={form.counterpartyId} onChange={set("counterpartyId")} required>
              <option value="">Select…</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Meeting type
            <select value={form.category} onChange={set("category")}>
              {data.categories[form.type].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className={styles.wide}>
            Title *
            <input value={form.title} onChange={set("title")} placeholder="e.g. Q4 portfolio review" required />
          </label>
          <label>
            Date *
            <input type="date" value={form.date} onChange={set("date")} required />
          </label>
          <label>
            Location
            <input value={form.location} onChange={set("location")} placeholder="Office, video call…" />
          </label>
          <label className={styles.wide}>
            Attendees
            <input value={form.attendees} onChange={set("attendees")} placeholder="Our team; their team" />
          </label>
          <label className={styles.wide}>
            Summary
            <textarea rows={2} value={form.summary} onChange={set("summary")} placeholder="The key takeaway in one or two sentences" />
          </label>
          <label className={styles.wide}>
            Discussion points <span className={styles.muted}>(one per line)</span>
            <textarea rows={5} value={form.discussion} onChange={set("discussion")} />
          </label>
          <label className={styles.wide}>
            Decisions <span className={styles.muted}>(one per line)</span>
            <textarea rows={2} value={form.decisions} onChange={set("decisions")} />
          </label>
        </div>

        <fieldset className={styles.actionFieldset}>
          <legend>Action items</legend>
          {form.actionItems.map((a) => (
            <div key={a.id} className={styles.actionRow}>
              <input value={a.text} onChange={(e) => setAction(a.id, "text", e.target.value)} placeholder="What needs to happen" aria-label="Action" />
              <input value={a.owner} onChange={(e) => setAction(a.id, "owner", e.target.value)} placeholder="Owner" aria-label="Owner" />
              <input type="date" value={a.due} onChange={(e) => setAction(a.id, "due", e.target.value)} aria-label="Due date" />
              <button
                type="button"
                aria-label="Remove action"
                onClick={() => setForm((f) => ({ ...f, actionItems: f.actionItems.filter((x) => x.id !== a.id) }))}
              >
                ✕
              </button>
            </div>
          ))}
          <button type="button" className={styles.linkButton} onClick={() => setForm((f) => ({ ...f, actionItems: [...f.actionItems, emptyAction()] }))}>
            + Add action item
          </button>
        </fieldset>

        <div className={styles.formGrid}>
          <label>
            Follow-up meeting
            <input type="date" value={form.followUp} onChange={set("followUp")} />
          </label>
          <label className={styles.checkbox}>
            <input type="checkbox" checked={scheduleFollowUp} disabled={!form.followUp} onChange={(e) => setScheduleFollowUp(e.target.checked)} />
            Add the follow-up to my Schedule (10:00, with reminders)
          </label>
        </div>

        <div className={styles.formActions}>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className={styles.primary} disabled={!valid}>
            Save note
          </button>
        </div>
      </form>
    </Panel>
  );
}

export default MeetingNotesPage;
