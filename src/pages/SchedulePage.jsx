import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader, Panel, StatCard } from "../components/ui";
import useAsyncData from "../hooks/useAsyncData";
import useNow from "../hooks/useNow";
import { CALENDAR_PROVIDERS, disconnectCalendar, syncCalendar } from "../services/calendarProviders";
import { getPortfolioBook } from "../services/dataService";
import { addEvent, deleteEvent, selectEvents, setProviderSync, setSchedulePref, useSchedule } from "../services/scheduleStore";
import { downloadIcs, googleCalendarUrl, outlookCalendarUrl } from "../utils/calendarExport";
import {
  dayKey,
  DEFAULT_REMINDERS,
  EVENT_TYPES,
  eventsByDay,
  formatCountdown,
  formatDay,
  formatReminder,
  formatTime,
  monthGrid,
  parseDayKey,
  REMINDER_OPTIONS,
  SOURCE_LABELS,
} from "../utils/schedule";
import styles from "./SchedulePage.module.css";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_MS = 24 * 60 * 60 * 1000;
const TYPE_FILTERS = [
  { id: "all", label: "All" },
  { id: "meeting", label: "👥 Meetings" },
  { id: "flight", label: "✈️ Flights" },
  { id: "other", label: "📌 Other" },
];

const ms = (iso) => new Date(iso).getTime();

function shiftMonth(monthKey, delta) {
  const date = parseDayKey(`${monthKey}-01`);
  return dayKey(new Date(date.getFullYear(), date.getMonth() + delta, 1)).slice(0, 7);
}

function timeRange(event) {
  if (event.allDay) return "All day";
  const sameDay = dayKey(event.start) === dayKey(event.end);
  return `${formatTime(event.start)} – ${sameDay ? "" : `${formatDay(event.end)} `}${formatTime(event.end)}`;
}

function SchedulePage() {
  const schedule = useSchedule();
  const now = useNow();
  const [params, setParams] = useSearchParams();
  const { data: book } = useAsyncData(getPortfolioBook);
  const [typeFilter, setTypeFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);

  const allEvents = selectEvents(schedule);
  const events = typeFilter === "all" ? allEvents : allEvents.filter((event) => event.type === typeFilter);
  const byDay = eventsByDay(events);
  const clientsById = new Map((book?.clients ?? []).map((client) => [client.id, client]));

  const todayKey = dayKey(now);
  const selectedKey = params.get("date") ?? todayKey;
  const monthKey = params.get("month") ?? selectedKey.slice(0, 7);
  const selectedEvent = allEvents.find((event) => event.id === params.get("event"));

  const updateParams = (changes) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      for (const [key, value] of Object.entries(changes)) {
        if (value == null) next.delete(key);
        else next.set(key, value);
      }
      return next;
    });

  const upcoming = allEvents.filter((event) => ms(event.start) > now);
  const nextMeeting = upcoming.find((event) => event.type === "meeting");
  const nextFlight = upcoming.find((event) => event.type === "flight");
  const todayEvents = eventsByDay(allEvents).get(todayKey) ?? [];
  const remainingToday = todayEvents.filter((event) => ms(event.end) > now);
  const nextWeek = upcoming.filter((event) => ms(event.start) < now + 7 * DAY_MS);
  const flights = allEvents.filter((event) => event.type === "flight" && ms(event.end) > now);
  const showsSamples = schedule.prefs.showSamples && schedule.sampleEvents.length > 0;

  return (
    <>
      <PageHeader
        title="Schedule"
        subtitle="Client meetings, travel and reminders — synced with Google and Microsoft calendars."
        isSample={showsSamples}
      />

      <div className={styles.statGrid}>
        <StatCard
          label="Today"
          value={`${todayEvents.length} event${todayEvents.length === 1 ? "" : "s"}`}
          detail={remainingToday.length ? `${remainingToday.length} still to come` : "Nothing left today"}
        />
        <StatCard
          label="Next meeting"
          value={nextMeeting ? formatCountdown(ms(nextMeeting.start) - now) : "—"}
          detail={nextMeeting ? `${nextMeeting.title} · ${formatDay(nextMeeting.start)} ${formatTime(nextMeeting.start)}` : "No meetings scheduled"}
        />
        <StatCard
          label="Next flight"
          value={nextFlight ? formatCountdown(ms(nextFlight.start) - now) : "—"}
          detail={nextFlight ? `${nextFlight.flight?.flightNumber ?? nextFlight.title} · ${formatDay(nextFlight.start)} ${formatTime(nextFlight.start)}` : "No upcoming travel"}
        />
        <StatCard
          label="Next 7 days"
          value={nextWeek.length}
          detail={`${nextWeek.filter((event) => event.type === "flight").length} flights · ${nextWeek.filter((event) => event.type === "meeting").length} meetings`}
        />
      </div>

      <div className={styles.mainGrid}>
        <Panel
          title={parseDayKey(`${monthKey}-01`).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          action={
            <div className={styles.toolbar}>
              <div className={styles.chips}>
                {TYPE_FILTERS.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    className={`${styles.chip} ${typeFilter === filter.id ? styles.chipActive : ""}`}
                    onClick={() => setTypeFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
              <div className={styles.monthNav}>
                <button type="button" onClick={() => updateParams({ month: shiftMonth(monthKey, -1) })} aria-label="Previous month">
                  ‹
                </button>
                <button type="button" onClick={() => updateParams({ date: null, month: null })}>
                  Today
                </button>
                <button type="button" onClick={() => updateParams({ month: shiftMonth(monthKey, 1) })} aria-label="Next month">
                  ›
                </button>
              </div>
            </div>
          }
        >
          <MonthCalendar
            monthKey={monthKey}
            byDay={byDay}
            todayKey={todayKey}
            selectedKey={selectedKey}
            onSelectDay={(key) => updateParams({ date: key, month: null })}
            onSelectEvent={(event) => updateParams({ event: event.id })}
          />
        </Panel>

        <Panel
          title={formatDay(parseDayKey(selectedKey), { weekday: "long", month: "short", day: "numeric" })}
          action={
            <button type="button" className={styles.primaryButton} onClick={() => setFormOpen(true)}>
              + Add
            </button>
          }
        >
          <DayAgenda
            events={byDay.get(selectedKey) ?? []}
            now={now}
            clientsById={clientsById}
            onSelect={(event) => updateParams({ event: event.id })}
          />
        </Panel>
      </div>

      <div className={styles.bottomGrid}>
        <Panel title="Upcoming flights">
          <FlightList flights={flights} now={now} onSelect={(event) => updateParams({ event: event.id, date: dayKey(event.start), month: null })} />
        </Panel>
        <div className={styles.sideStack}>
          <Panel title="Connected calendars">
            <CalendarConnections synced={schedule.synced} />
          </Panel>
          <Panel title="Reminders & export">
            <ReminderSettings
              showSamples={schedule.prefs.showSamples}
              exportable={allEvents.filter((event) => ["local", "sample"].includes(event.source) && ms(event.end) > now)}
            />
          </Panel>
        </div>
      </div>

      {selectedEvent && (
        <EventDetail event={selectedEvent} now={now} client={clientsById.get(selectedEvent.clientId)} onClose={() => updateParams({ event: null })} />
      )}
      {formOpen && (
        <EventForm
          dayKeyValue={selectedKey}
          now={now}
          clients={book?.clients ?? []}
          onClose={() => setFormOpen(false)}
          onSave={(event) => {
            addEvent(event);
            setFormOpen(false);
            updateParams({ date: dayKey(event.start), month: null });
          }}
        />
      )}
    </>
  );
}

function MonthCalendar({ monthKey, byDay, todayKey, selectedKey, onSelectDay, onSelectEvent }) {
  const days = monthGrid(parseDayKey(`${monthKey}-01`));
  return (
    <div className={styles.calendar}>
      {WEEKDAYS.map((day) => (
        <div key={day} className={styles.weekday}>
          {day}
        </div>
      ))}
      {days.map((date) => {
        const key = dayKey(date);
        const dayEvents = byDay.get(key) ?? [];
        const classes = [
          styles.day,
          key.slice(0, 7) !== monthKey && styles.outside,
          key === todayKey && styles.today,
          key === selectedKey && styles.selected,
        ].filter(Boolean);
        return (
          <div key={key} className={classes.join(" ")} onClick={() => onSelectDay(key)}>
            <span className={styles.dayNumber}>{date.getDate()}</span>
            {dayEvents.slice(0, 3).map((event) => (
              <button
                key={event.id}
                type="button"
                className={`${styles.pill} ${styles[`pill_${event.type}`] ?? ""}`}
                title={`${event.title} · ${timeRange(event)}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDay(key);
                  onSelectEvent(event);
                }}
              >
                {event.type === "flight" ? "✈ " : !event.allDay && dayKey(event.start) === key ? `${formatTime(event.start)} ` : ""}
                {event.type === "flight" && event.flight?.from ? `${event.flight.from}→${event.flight.to}` : event.title}
              </button>
            ))}
            {dayEvents.length > 3 && <span className={styles.more}>+{dayEvents.length - 3} more</span>}
          </div>
        );
      })}
    </div>
  );
}

function DayAgenda({ events, now, clientsById, onSelect }) {
  if (!events.length) return <p className={styles.empty}>Nothing scheduled. Use “+ Add” to create a meeting or flight.</p>;
  return (
    <ul className={styles.agenda}>
      {events.map((event) => (
        <li key={event.id}>
          <button
            type="button"
            className={`${styles.agendaItem} ${ms(event.end) < now ? styles.past : ""} ${styles[`agenda_${event.type}`] ?? ""}`}
            onClick={() => onSelect(event)}
          >
            <span className={styles.agendaTime}>{timeRange(event)}</span>
            <strong>
              {EVENT_TYPES[event.type]?.icon} {event.title}
            </strong>
            <span className={styles.agendaMeta}>
              {[event.location, clientsById.get(event.clientId)?.name].filter(Boolean).join(" · ")}
              <span className={styles.sourceBadge}>{SOURCE_LABELS[event.source]}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function FlightList({ flights, now, onSelect }) {
  if (!flights.length) return <p className={styles.empty}>No upcoming flights. Add one with “+ Add”, or connect a calendar that holds your travel bookings.</p>;
  return (
    <div className={styles.flightGrid}>
      {flights.map((event) => {
        const inAir = ms(event.start) <= now;
        return (
          <button key={event.id} type="button" className={styles.flightCard} onClick={() => onSelect(event)}>
            <div className={styles.flightTop}>
              <span>{event.flight?.flightNumber || "Flight"}</span>
              <span className={inAir ? styles.inAir : styles.countdown}>{inAir ? "In the air" : formatCountdown(ms(event.start) - now)}</span>
            </div>
            <div className={styles.route}>
              <div>
                <strong>{event.flight?.from || "—"}</strong>
                <span>{formatTime(event.start)}</span>
              </div>
              <span className={styles.routeLine} aria-hidden="true">
                ✈
              </span>
              <div>
                <strong>{event.flight?.to || "—"}</strong>
                <span>{formatTime(event.end)}</span>
              </div>
            </div>
            <div className={styles.flightMeta}>
              <span>{formatDay(event.start, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</span>
              {event.flight?.airline && <span>{event.flight.airline}</span>}
              {event.flight?.seat && <span>Seat {event.flight.seat}</span>}
              {event.flight?.confirmation && <span>Conf. {event.flight.confirmation}</span>}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function CalendarConnections({ synced }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  const sync = async (provider) => {
    setBusy(provider.id);
    setError(null);
    try {
      setProviderSync(provider.id, await syncCalendar(provider.id));
    } catch (e) {
      setError(`${provider.name}: ${e.message}`);
    } finally {
      setBusy(null);
    }
  };

  const disconnect = async (provider) => {
    setBusy(provider.id);
    try {
      await disconnectCalendar(provider.id);
    } catch {
      // Local data is cleared regardless of whether sign-out succeeds.
    }
    setProviderSync(provider.id, null);
    setBusy(null);
  };

  return (
    <div className={styles.connections}>
      {CALENDAR_PROVIDERS.map((provider) => {
        const connection = synced[provider.id];
        return (
          <div key={provider.id} className={styles.connection}>
            <div className={styles.connectionInfo}>
              <strong>
                {provider.icon} {provider.name}
              </strong>
              {connection ? (
                <span>
                  {connection.account} · {connection.events.length} events · synced {formatDay(connection.syncedAt)} {formatTime(connection.syncedAt)}
                </span>
              ) : provider.configured ? (
                <span>Not connected</span>
              ) : (
                <span>
                  Setup needed — add <code>{provider.envVar}</code> to <code>.env.local</code> (see README).
                </span>
              )}
            </div>
            <div className={styles.connectionActions}>
              {connection ? (
                <>
                  <button type="button" disabled={busy === provider.id} onClick={() => sync(provider)}>
                    {busy === provider.id ? "Syncing…" : "Sync now"}
                  </button>
                  <button type="button" className={styles.linkButton} disabled={busy === provider.id} onClick={() => disconnect(provider)}>
                    Disconnect
                  </button>
                </>
              ) : (
                <button type="button" className={styles.primaryButton} disabled={!provider.configured || busy === provider.id} onClick={() => sync(provider)}>
                  {busy === provider.id ? "Connecting…" : "Connect"}
                </button>
              )}
            </div>
          </div>
        );
      })}
      {error && <p className={styles.error}>{error}</p>}
      <p className={styles.hint}>Read-only access. Events from the next 90 days are imported; flights are detected from titles like “Flight BA 178 JFK → LHR”.</p>
    </div>
  );
}

function ReminderSettings({ showSamples, exportable }) {
  const supported = "Notification" in window;
  const [permission, setPermission] = useState(supported ? Notification.permission : "unsupported");

  const enable = async () => setPermission(await Notification.requestPermission());

  return (
    <div className={styles.settings}>
      <div className={styles.settingRow}>
        <div>
          <strong>Desktop notifications</strong>
          <span>
            {permission === "granted" && "On — you'll get alerts for meetings and flights while InvestVizn is open."}
            {permission === "default" && "In-app reminders are on. Allow desktop alerts to be notified in other tabs."}
            {permission === "denied" && "Blocked — allow notifications for this site in your browser settings."}
            {permission === "unsupported" && "Not supported in this browser; in-app reminders are still shown."}
          </span>
        </div>
        {permission === "default" && (
          <button type="button" className={styles.primaryButton} onClick={enable}>
            Enable
          </button>
        )}
        {permission === "granted" && <span className={styles.onBadge}>On</span>}
      </div>
      <div className={styles.settingRow}>
        <div>
          <strong>Export to any calendar</strong>
          <span>Download your upcoming InvestVizn meetings and flights (with reminders) as an .ics file for Google, Outlook or Apple Calendar.</span>
        </div>
        <button type="button" disabled={!exportable.length} onClick={() => downloadIcs(exportable, "investvizn-schedule.ics")}>
          Export .ics
        </button>
      </div>
      <label className={styles.checkbox}>
        <input type="checkbox" checked={showSamples} onChange={(e) => setSchedulePref("showSamples", e.target.checked)} />
        Show sample events
      </label>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} className={styles.dialog} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className={styles.dialogBody}>
        <div className={styles.dialogHeader}>
          <h2>{title}</h2>
          <button type="button" className={styles.close} onClick={() => ref.current.close()} aria-label="Close">
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function EventDetail({ event, now, client, onClose }) {
  const editable = event.source === "local";
  return (
    <Modal title={`${EVENT_TYPES[event.type]?.icon ?? ""} ${event.title}`} onClose={onClose}>
      <div className={styles.detailMeta}>
        <span className={styles.sourceBadge}>{SOURCE_LABELS[event.source]}</span>
        <span>{formatDay(event.start, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</span>
        <span>{timeRange(event)}</span>
        <span className={styles.countdown}>{formatCountdown(ms(event.start) - now)}</span>
      </div>

      {event.flight && (
        <div className={styles.detailFlight}>
          <div className={styles.route}>
            <div>
              <strong>{event.flight.from || "—"}</strong>
              <span>{formatTime(event.start)}</span>
            </div>
            <span className={styles.routeLine} aria-hidden="true">
              ✈
            </span>
            <div>
              <strong>{event.flight.to || "—"}</strong>
              <span>{formatTime(event.end)}</span>
            </div>
          </div>
          <dl className={styles.detailList}>
            {event.flight.airline && (
              <>
                <dt>Airline</dt>
                <dd>{event.flight.airline}</dd>
              </>
            )}
            {event.flight.flightNumber && (
              <>
                <dt>Flight</dt>
                <dd>{event.flight.flightNumber}</dd>
              </>
            )}
            {event.flight.confirmation && (
              <>
                <dt>Confirmation</dt>
                <dd>{event.flight.confirmation}</dd>
              </>
            )}
            {event.flight.seat && (
              <>
                <dt>Seat</dt>
                <dd>{event.flight.seat}</dd>
              </>
            )}
          </dl>
        </div>
      )}

      <dl className={styles.detailList}>
        {event.location && (
          <>
            <dt>Location</dt>
            <dd>{event.location}</dd>
          </>
        )}
        {event.url && (
          <>
            <dt>Link</dt>
            <dd>
              <a href={event.url} target="_blank" rel="noreferrer">
                {event.source === "google" || event.source === "microsoft" ? "Open meeting / event" : event.url}
              </a>
            </dd>
          </>
        )}
        {client && (
          <>
            <dt>Client</dt>
            <dd>
              <Link to={`/clients?client=${client.id}`}>{client.name}</Link>
            </dd>
          </>
        )}
        {event.attendees && (
          <>
            <dt>Attendees</dt>
            <dd>{event.attendees}</dd>
          </>
        )}
        <dt>Reminders</dt>
        <dd>{event.reminders?.length ? event.reminders.toSorted((a, b) => b - a).map(formatReminder).join(", ") + " before" : "None"}</dd>
      </dl>

      {event.notes && <p className={styles.notes}>{event.notes}</p>}

      {event.type === "meeting" && (
        <p>
          <Link
            to={`/meetings?${new URLSearchParams({
              mode: "new",
              ...(event.fundManagerId
                ? { nType: "fundManager", nWith: event.fundManagerId }
                : { nType: "client", ...(event.clientId && { nWith: event.clientId }) }),
              nTitle: event.title,
              nDate: new Date(event.start).toLocaleDateString("en-CA"),
              nAttendees: event.attendees ?? "",
            })}`}
          >
            📝 Write meeting notes
          </Link>
        </p>
      )}

      <div className={styles.dialogActions}>
        {event.source !== "google" && (
          <a className={styles.actionLink} href={googleCalendarUrl(event)} target="_blank" rel="noreferrer">
            Add to Google Calendar
          </a>
        )}
        {event.source !== "microsoft" && (
          <a className={styles.actionLink} href={outlookCalendarUrl(event)} target="_blank" rel="noreferrer">
            Add to Outlook
          </a>
        )}
        <button type="button" onClick={() => downloadIcs([event], `${event.title.replace(/[^\w]+/g, "-").toLowerCase()}.ics`)}>
          Download .ics
        </button>
        {editable && (
          <button
            type="button"
            className={styles.dangerButton}
            onClick={() => {
              deleteEvent(event.id);
              onClose();
            }}
          >
            Delete
          </button>
        )}
      </div>
    </Modal>
  );
}

const toInputValue = (date) => `${dayKey(date)}T${date.toTimeString().slice(0, 5)}`;

function defaultStart(selectedKey, now) {
  const start = parseDayKey(selectedKey);
  start.setHours(9, 0, 0, 0);
  if (start.getTime() < now) {
    const nextHour = new Date(now);
    nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);
    if (dayKey(nextHour) === selectedKey) return nextHour;
  }
  return start;
}

function EventForm({ dayKeyValue, now, clients, onClose, onSave }) {
  const [form, setForm] = useState(() => {
    const start = defaultStart(dayKeyValue, now);
    return {
      type: "meeting",
      title: "",
      start: toInputValue(start),
      end: toInputValue(new Date(start.getTime() + 60 * 60 * 1000)),
      location: "",
      url: "",
      clientId: "",
      attendees: "",
      notes: "",
      reminders: DEFAULT_REMINDERS.meeting,
      airline: "",
      flightNumber: "",
      from: "",
      to: "",
      confirmation: "",
      seat: "",
    };
  });
  const [error, setError] = useState(null);
  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));
  const isFlight = form.type === "flight";

  const setType = (type) => setForm((current) => ({ ...current, type, reminders: DEFAULT_REMINDERS[type] }));
  const toggleReminder = (minutes) =>
    setForm((current) => ({
      ...current,
      reminders: current.reminders.includes(minutes) ? current.reminders.filter((m) => m !== minutes) : [...current.reminders, minutes],
    }));

  const submit = (e) => {
    e.preventDefault();
    const start = new Date(form.start);
    const end = new Date(form.end);
    const from = form.from.trim().toUpperCase();
    const to = form.to.trim().toUpperCase();
    const flightNumber = form.flightNumber.trim().toUpperCase();
    const title = form.title.trim() || (isFlight ? `Flight ${flightNumber}${from && to ? ` · ${from} → ${to}` : ""}`.trim() : "");

    if (!title || (isFlight && !flightNumber && !form.title.trim())) return setError(isFlight ? "Enter a flight number or title." : "Enter a title.");
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return setError("Enter a valid start and end.");
    if (end <= start) return setError(isFlight ? "Arrival must be after departure." : "End must be after start.");

    onSave({
      type: form.type,
      title,
      start: start.toISOString(),
      end: end.toISOString(),
      location: form.location.trim(),
      url: form.url.trim() || undefined,
      clientId: form.clientId || undefined,
      attendees: form.attendees.trim(),
      notes: form.notes.trim(),
      reminders: form.reminders.toSorted((a, b) => b - a),
      ...(isFlight && {
        flight: { airline: form.airline.trim(), flightNumber, from, to, confirmation: form.confirmation.trim().toUpperCase(), seat: form.seat.trim().toUpperCase() },
      }),
    });
  };

  return (
    <Modal title="Add to schedule" onClose={onClose}>
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.segmented}>
          {Object.entries(EVENT_TYPES).map(([type, meta]) => (
            <button key={type} type="button" className={form.type === type ? styles.segmentActive : ""} onClick={() => setType(type)}>
              {meta.icon} {meta.label}
            </button>
          ))}
        </div>

        {isFlight && (
          <div className={styles.formGrid}>
            <label>
              Airline
              <input value={form.airline} onChange={set("airline")} placeholder="British Airways" />
            </label>
            <label>
              Flight number
              <input value={form.flightNumber} onChange={set("flightNumber")} placeholder="BA 178" />
            </label>
            <label>
              From (airport)
              <input value={form.from} onChange={set("from")} placeholder="JFK" maxLength={4} />
            </label>
            <label>
              To (airport)
              <input value={form.to} onChange={set("to")} placeholder="LHR" maxLength={4} />
            </label>
            <label>
              Confirmation
              <input value={form.confirmation} onChange={set("confirmation")} />
            </label>
            <label>
              Seat
              <input value={form.seat} onChange={set("seat")} />
            </label>
          </div>
        )}

        <label>
          Title{isFlight && " (optional)"}
          <input value={form.title} onChange={set("title")} placeholder={isFlight ? "Generated from flight details" : "Client quarterly review"} />
        </label>

        <div className={styles.formGrid}>
          <label>
            {isFlight ? "Departs" : "Starts"}
            <input type="datetime-local" value={form.start} onChange={set("start")} required />
          </label>
          <label>
            {isFlight ? "Arrives" : "Ends"}
            <input type="datetime-local" value={form.end} onChange={set("end")} required />
          </label>
        </div>

        <div className={styles.formGrid}>
          <label>
            {isFlight ? "Terminal / airport" : "Location"}
            <input value={form.location} onChange={set("location")} placeholder={isFlight ? "JFK Terminal 8" : "Room 4B"} />
          </label>
          {!isFlight && (
            <label>
              Meeting link
              <input type="url" value={form.url} onChange={set("url")} placeholder="https://teams.microsoft.com/…" />
            </label>
          )}
        </div>

        {!isFlight && (
          <div className={styles.formGrid}>
            <label>
              Client
              <select value={form.clientId} onChange={set("clientId")}>
                <option value="">— None —</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Attendees
              <input value={form.attendees} onChange={set("attendees")} placeholder="Names or emails" />
            </label>
          </div>
        )}

        <label>
          Notes
          <textarea rows={2} value={form.notes} onChange={set("notes")} />
        </label>

        <fieldset className={styles.reminderPicker}>
          <legend>Remind me before</legend>
          {REMINDER_OPTIONS.map((option) => (
            <button
              key={option.minutes}
              type="button"
              className={`${styles.chip} ${form.reminders.includes(option.minutes) ? styles.chipActive : ""}`}
              onClick={() => toggleReminder(option.minutes)}
            >
              {option.label}
            </button>
          ))}
        </fieldset>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.dialogActions}>
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={styles.primaryButton}>
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default SchedulePage;
