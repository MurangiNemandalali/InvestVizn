export const EVENT_TYPES = {
  meeting: { label: "Meeting", icon: "👥" },
  flight: { label: "Flight", icon: "✈️" },
  other: { label: "Other", icon: "📌" },
};

export const SOURCE_LABELS = { sample: "Sample", local: "InvestVizn", google: "Google", microsoft: "Outlook" };

export const REMINDER_OPTIONS = [
  { minutes: 0, label: "At start" },
  { minutes: 10, label: "10 min" },
  { minutes: 15, label: "15 min" },
  { minutes: 30, label: "30 min" },
  { minutes: 60, label: "1 hour" },
  { minutes: 180, label: "3 hours" },
  { minutes: 1440, label: "1 day" },
  { minutes: 2880, label: "2 days" },
];

// Flights: 24h check-in, 3h "leave for the airport", 1h boarding reminder.
export const DEFAULT_REMINDERS = { meeting: [15], flight: [1440, 180, 60], other: [60] };

const MINUTE = 60_000;

// Local YYYY-MM-DD key.
export const dayKey = (value) => new Date(value).toLocaleDateString("en-CA");

export function parseDayKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export const formatTime = (iso) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export const formatDay = (iso, options = { weekday: "short", month: "short", day: "numeric" }) =>
  new Date(iso).toLocaleDateString(undefined, options);

export function formatCountdown(ms) {
  const past = ms < 0;
  const minutes = Math.round(Math.abs(ms) / MINUTE);
  if (minutes < 1) return "now";
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  const text = days ? `${days}d ${hours}h` : hours ? `${hours}h ${mins}m` : `${mins}m`;
  return past ? `${text} ago` : `in ${text}`;
}

export function formatReminder(minutes) {
  return REMINDER_OPTIONS.find((option) => option.minutes === minutes)?.label ?? formatCountdown(minutes * MINUTE).replace("in ", "");
}

// Month grid (6 weeks, Sunday first) for the month containing `monthStart`.
export function monthGrid(monthStart) {
  const first = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1);
  const gridStart = new Date(first);
  gridStart.setDate(1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + i);
    return date;
  });
}

// An event appears on every local day it overlaps.
export function eventsByDay(events) {
  const map = new Map();
  for (const event of events) {
    const cursor = parseDayKey(dayKey(event.start));
    const lastDay = dayKey(new Date(new Date(event.end).getTime() - 1));
    do {
      const key = dayKey(cursor);
      map.set(key, [...(map.get(key) ?? []), event]);
      cursor.setDate(cursor.getDate() + 1);
    } while (dayKey(cursor) <= lastDay);
  }
  return map;
}

export function reminderMessage(event, minutes, now) {
  const untilStart = new Date(event.start).getTime() - now;
  const startsIn = untilStart < MINUTE ? "Starting now" : `Starts ${formatCountdown(untilStart)}`;
  if (event.type !== "flight") return `${startsIn} · ${formatTime(event.start)}${event.location ? ` · ${event.location}` : ""}`;
  const route = event.flight?.from && event.flight?.to ? `${event.flight.from} → ${event.flight.to}` : "";
  const departs = `departs ${formatDay(event.start)} ${formatTime(event.start)}`;
  if (minutes >= 1440) return `Online check-in should be open — ${route} ${departs}.`;
  if (minutes >= 120) return `Time to head to the airport — ${route} ${departs}.`;
  return `Boarding soon — ${route} ${departs}.`;
}

// For each upcoming event, the most recent reminder threshold that has passed.
// Keys include the start time so a rescheduled event notifies again.
export function dueReminders(events, now) {
  const due = [];
  for (const event of events) {
    const start = new Date(event.start).getTime();
    if (start <= now - MINUTE) continue;
    const crossed = (event.reminders ?? []).filter((minutes) => start - minutes * MINUTE <= now);
    if (!crossed.length) continue;
    const minutes = Math.min(...crossed);
    due.push({
      key: `${event.id}|${event.start}|${minutes}`,
      crossedKeys: crossed.map((m) => `${event.id}|${event.start}|${m}`),
      event,
      minutes,
    });
  }
  return due;
}
