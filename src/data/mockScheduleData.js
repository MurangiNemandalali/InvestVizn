// Illustrative schedule generated relative to "today" so the calendar always
// has something upcoming to show. Times are in the viewer's local time zone.

function at(base, dayOffset, time) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date(base);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export function buildSampleEvents(today) {
  const base = new Date(today);
  base.setHours(0, 0, 0, 0);
  const sample = (id, fields) => ({ id: `sample-${id}`, source: "sample", attendees: "", notes: "", location: "", ...fields });

  return [
    sample("northbridge-review", {
      type: "meeting",
      title: "Northbridge Endowment — investment committee",
      start: at(base, -2, "10:00"),
      end: at(base, -2, "11:30"),
      location: "Board room, 12th floor",
      clientId: "c2",
      attendees: "David Chen, Northbridge CIO office",
      reminders: [30],
    }),
    sample("ic-standup", {
      type: "meeting",
      title: "Morning investment stand-up",
      start: at(base, 0, "09:00"),
      end: at(base, 0, "09:30"),
      location: "Teams",
      attendees: "All PMs",
      reminders: [10],
    }),
    sample("harbor-qbr", {
      type: "meeting",
      title: "Harbor State Pension — quarterly review",
      start: at(base, 0, "14:00"),
      end: at(base, 0, "15:00"),
      location: "Zoom",
      url: "https://zoom.us/",
      clientId: "c1",
      attendees: "Sarah Mitchell, Harbor State trustees",
      notes: "Walk through Q3 attribution and private credit pacing (16.7% vs 20% cap).",
      reminders: [30, 10],
    }),
    sample("fi-duration", {
      type: "meeting",
      title: "Fixed Income — duration positioning ahead of FOMC",
      start: at(base, 1, "10:30"),
      end: at(base, 1, "11:30"),
      location: "Room 4B",
      attendees: "James Okafor, Elena Rossi, Tom Weber",
      reminders: [15],
    }),
    sample("whitfield-call", {
      type: "meeting",
      title: "Whitfield Family Office — liquidity check-in",
      start: at(base, 1, "15:00"),
      end: at(base, 1, "15:45"),
      location: "Phone",
      clientId: "c4",
      reminders: [15],
    }),
    sample("fund-review", {
      type: "meeting",
      title: "Fund manager review — Crescent Point Capital",
      start: at(base, 2, "08:30"),
      end: at(base, 2, "09:30"),
      location: "CIO office",
      attendees: "Laura Santos, Ravi Patel, Victor Shah (Crescent Point)",
      fundManagerId: "fm8",
      notes: "Decide whether to keep Crescent Point (currently 'Under Review'). See Fund Manager Reviews page.",
      reminders: [60, 15],
    }),
    sample("flight-ord", {
      type: "flight",
      title: "Flight UA 1142 · JFK → ORD",
      start: at(base, 3, "07:15"),
      end: at(base, 3, "09:05"),
      location: "JFK Terminal 7",
      flight: { airline: "United Airlines", flightNumber: "UA 1142", from: "JFK", to: "ORD", confirmation: "K7Q2LP", seat: "4C" },
      reminders: [1440, 180, 60],
    }),
    sample("coastal-board", {
      type: "meeting",
      title: "Coastal Teachers Retirement — board meeting",
      start: at(base, 3, "13:00"),
      end: at(base, 3, "16:00"),
      location: "Coastal Teachers HQ, Chicago",
      clientId: "c3",
      attendees: "Michael Brennan, Aisha Khumalo",
      reminders: [60],
    }),
    sample("flight-jfk", {
      type: "flight",
      title: "Flight AA 2310 · ORD → JFK",
      start: at(base, 4, "18:40"),
      end: at(base, 4, "21:55"),
      location: "ORD Terminal 3",
      flight: { airline: "American Airlines", flightNumber: "AA 2310", from: "ORD", to: "JFK", confirmation: "ZX81TR", seat: "7A" },
      reminders: [1440, 180, 60],
    }),
    sample("meridian-alm", {
      type: "meeting",
      title: "Meridian Insurance — ALM workshop",
      start: at(base, 8, "09:30"),
      end: at(base, 8, "12:00"),
      location: "Meridian offices",
      clientId: "c5",
      attendees: "James Okafor, Elena Rossi",
      reminders: [60],
    }),
    sample("flight-lhr", {
      type: "flight",
      title: "Flight BA 178 · JFK → LHR",
      start: at(base, 10, "19:30"),
      end: at(base, 11, "07:40"),
      location: "JFK Terminal 8",
      flight: { airline: "British Airways", flightNumber: "BA 178", from: "JFK", to: "LHR", confirmation: "BA9XQ4", seat: "12K" },
      reminders: [1440, 180, 60],
    }),
    sample("atlas-trustees", {
      type: "meeting",
      title: "Atlas Corporate DB Plan — trustee meeting",
      start: at(base, 11, "14:00"),
      end: at(base, 11, "16:00"),
      location: "Atlas Corporate, London",
      clientId: "c6",
      attendees: "Michael Brennan",
      reminders: [60],
    }),
    sample("flight-home", {
      type: "flight",
      title: "Flight BA 175 · LHR → JFK",
      start: at(base, 13, "11:00"),
      end: at(base, 13, "14:05"),
      location: "LHR Terminal 5",
      flight: { airline: "British Airways", flightNumber: "BA 175", from: "LHR", to: "JFK", confirmation: "BA9XQ4", seat: "12K" },
      reminders: [1440, 180, 60],
    }),
    sample("attribution", {
      type: "other",
      title: "Monthly performance attribution due",
      start: at(base, 15, "17:00"),
      end: at(base, 15, "17:30"),
      reminders: [1440],
    }),
  ];
}
