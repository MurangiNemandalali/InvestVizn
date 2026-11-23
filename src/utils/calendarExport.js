// "Add to calendar" links and .ics export. These work without any OAuth set-up:
// the PM's own Google / Outlook calendar then sends native phone/desktop alerts.

const compactUtc = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function describe(event) {
  const lines = [];
  if (event.flight) {
    const { airline, flightNumber, from, to, confirmation, seat } = event.flight;
    const header = [airline, flightNumber].filter(Boolean).join(" ");
    if (header) lines.push(header);
    if (from && to) lines.push(`${from} → ${to}`);
    if (confirmation) lines.push(`Confirmation: ${confirmation}`);
    if (seat) lines.push(`Seat: ${seat}`);
  }
  if (event.attendees) lines.push(`Attendees: ${event.attendees}`);
  if (event.url) lines.push(event.url);
  if (event.notes) lines.push(lines.length ? `\n${event.notes}` : event.notes);
  return lines.join("\n");
}

export function googleCalendarUrl(event) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${compactUtc(event.start)}/${compactUtc(event.end)}`,
    details: describe(event),
    location: event.location ?? "",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function outlookCalendarUrl(event) {
  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: event.title,
    startdt: new Date(event.start).toISOString(),
    enddt: new Date(event.end).toISOString(),
    body: describe(event),
    location: event.location ?? "",
  });
  return `https://outlook.office.com/calendar/deeplink/compose?${params}`;
}

const escapeText = (value = "") => value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

// RFC 5545 lines must be folded at 75 octets.
function fold(line) {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts = [];
  let current = "";
  for (const char of line) {
    if (new TextEncoder().encode(current + char).length > (parts.length ? 74 : 75)) {
      parts.push(current);
      current = "";
    }
    current += char;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

export function buildIcs(events) {
  const stamp = compactUtc(new Date().toISOString());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//InvestVizn//Schedule//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const event of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.id}@investvizn`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${compactUtc(event.start)}`,
      `DTEND:${compactUtc(event.end)}`,
      `SUMMARY:${escapeText(event.title)}`,
    );
    if (event.location) lines.push(`LOCATION:${escapeText(event.location)}`);
    const description = describe(event);
    if (description) lines.push(`DESCRIPTION:${escapeText(description)}`);
    if (event.url) lines.push(`URL:${event.url}`);
    lines.push(`CATEGORIES:${event.type === "flight" ? "Travel" : "Meeting"}`);
    for (const minutes of event.reminders ?? []) {
      lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escapeText(event.title)}`, `TRIGGER:-PT${minutes}M`, "END:VALARM");
    }
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n");
}

export function downloadIcs(events, filename) {
  const blob = new Blob([buildIcs(events)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}
