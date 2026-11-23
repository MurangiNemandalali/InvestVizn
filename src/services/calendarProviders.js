// Google Calendar and Microsoft 365 / Outlook connectors. Both run entirely in
// the browser with OAuth (read-only calendar scope); add the client IDs from
// your Google Cloud / Microsoft Entra app registrations to .env.local:
//   VITE_GOOGLE_CLIENT_ID=...
//   VITE_MICROSOFT_CLIENT_ID=...

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const MICROSOFT_CLIENT_ID = import.meta.env.VITE_MICROSOFT_CLIENT_ID;

const SYNC_PAST_DAYS = 7;
const SYNC_FUTURE_DAYS = 90;
const MAX_PAGES = 5;

export const CALENDAR_PROVIDERS = [
  { id: "google", name: "Google Calendar", icon: "🟢", envVar: "VITE_GOOGLE_CLIENT_ID", configured: Boolean(GOOGLE_CLIENT_ID) },
  { id: "microsoft", name: "Microsoft Outlook", icon: "🔵", envVar: "VITE_MICROSOFT_CLIENT_ID", configured: Boolean(MICROSOFT_CLIENT_ID) },
];

function syncWindow() {
  const start = new Date();
  start.setDate(start.getDate() - SYNC_PAST_DAYS);
  const end = new Date();
  end.setDate(end.getDate() + SYNC_FUTURE_DAYS);
  return { start: start.toISOString(), end: end.toISOString() };
}

const FLIGHT_NUMBER = /\b([A-Z][A-Z0-9]|[A-Z0-9][A-Z])\s?(\d{1,4})\b/;
const ROUTE = /\b([A-Z]{3})\s*(?:→|->|–|-|to)\s*([A-Z]{3})\b/;

// Airline / Gmail / TripIt generated events don't carry a structured type, so
// detect flights from the title and description.
function detectFlight(title, notes = "") {
  if (!/\bflight\b|✈/i.test(`${title} ${notes}`)) return null;
  const number = title.match(FLIGHT_NUMBER);
  const route = title.match(ROUTE) ?? notes.match(ROUTE);
  return {
    flightNumber: number ? `${number[1]} ${number[2]}` : "",
    from: route?.[1] ?? "",
    to: route?.[2] ?? "",
  };
}

function normalize(provider, fields) {
  const flight = detectFlight(fields.title, fields.notes);
  return { ...fields, source: provider, type: flight ? "flight" : "meeting", ...(flight && { flight }) };
}

// All-day dates have no time zone; anchor them to local midnight.
const localDate = (date) => new Date(`${date}T00:00`).toISOString();

// ---------- Google ----------

let googleScript;
function loadGoogleIdentity() {
  googleScript ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load Google sign-in."));
    document.head.append(script);
  });
  return googleScript;
}

let googleToken = null;

async function getGoogleToken() {
  if (googleToken && googleToken.expiresAt > Date.now() + 60_000) return googleToken.value;
  await loadGoogleIdentity();
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "https://www.googleapis.com/auth/calendar.readonly",
      callback: (response) => {
        if (response.error) return reject(new Error(response.error_description ?? response.error));
        googleToken = { value: response.access_token, expiresAt: Date.now() + response.expires_in * 1000 };
        resolve(googleToken.value);
      },
      error_callback: (error) => reject(new Error(error.message ?? "Google sign-in was cancelled.")),
    });
    client.requestAccessToken();
  });
}

async function googleFetch(token, url) {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`Google Calendar request failed (${response.status}).`);
  return response.json();
}

async function syncGoogle() {
  const token = await getGoogleToken();
  const base = "https://www.googleapis.com/calendar/v3/calendars/primary";
  const calendar = await googleFetch(token, base);
  const { start, end } = syncWindow();
  const params = new URLSearchParams({ timeMin: start, timeMax: end, singleEvents: "true", orderBy: "startTime", maxResults: "250" });

  const items = [];
  let pageToken;
  for (let page = 0; page < MAX_PAGES; page++) {
    if (pageToken) params.set("pageToken", pageToken);
    const data = await googleFetch(token, `${base}/events?${params}`);
    items.push(...data.items);
    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }

  const events = items
    .filter((item) => item.status !== "cancelled")
    .map((item) =>
      normalize("google", {
        id: `google-${item.id}`,
        title: item.summary ?? "(No title)",
        start: item.start.dateTime ? new Date(item.start.dateTime).toISOString() : localDate(item.start.date),
        end: item.end.dateTime ? new Date(item.end.dateTime).toISOString() : localDate(item.end.date),
        allDay: !item.start.dateTime,
        location: item.location ?? "",
        notes: (item.description ?? "").replace(/<[^>]+>/g, " ").trim(),
        attendees: (item.attendees ?? []).map((a) => a.displayName ?? a.email).join(", "),
        url: item.hangoutLink ?? item.htmlLink,
        reminders: item.reminders?.useDefault
          ? (calendar.defaultReminders ?? [{ minutes: 10 }]).map((r) => r.minutes)
          : (item.reminders?.overrides ?? []).map((r) => r.minutes),
      }),
    );

  return { account: calendar.id, events };
}

async function disconnectGoogle() {
  if (googleToken) window.google?.accounts.oauth2.revoke(googleToken.value);
  googleToken = null;
}

// ---------- Microsoft ----------

const MICROSOFT_SCOPES = ["Calendars.Read"];
let msalInstance;

function getMsal() {
  msalInstance ??= import("@azure/msal-browser").then(async ({ PublicClientApplication }) => {
    const redirectUri = `${window.location.origin}/redirect.html`;
    const pca = new PublicClientApplication({
      auth: {
        clientId: MICROSOFT_CLIENT_ID,
        authority: "https://login.microsoftonline.com/common",
        redirectUri,
        postLogoutRedirectUri: redirectUri,
      },
      cache: { cacheLocation: "localStorage" },
    });
    await pca.initialize();
    return pca;
  });
  return msalInstance;
}

async function getMicrosoftToken() {
  const pca = await getMsal();
  const account = pca.getAllAccounts()[0];
  if (account) {
    try {
      return await pca.acquireTokenSilent({ scopes: MICROSOFT_SCOPES, account });
    } catch {
      // Fall through to interactive sign-in.
    }
  }
  return pca.acquireTokenPopup({ scopes: MICROSOFT_SCOPES });
}

// Graph returns times in UTC (requested via the Prefer header) without a "Z".
const graphTime = (value, allDay) => (allDay ? localDate(value.dateTime.slice(0, 10)) : new Date(`${value.dateTime}Z`).toISOString());

async function syncMicrosoft() {
  const auth = await getMicrosoftToken();
  const { start, end } = syncWindow();
  const select = "id,subject,start,end,isAllDay,location,attendees,bodyPreview,webLink,onlineMeeting,isReminderOn,reminderMinutesBeforeStart,isCancelled";
  let url = `https://graph.microsoft.com/v1.0/me/calendarView?startDateTime=${start}&endDateTime=${end}&$top=200&$orderby=start/dateTime&$select=${select}`;

  const items = [];
  for (let page = 0; page < MAX_PAGES && url; page++) {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${auth.accessToken}`, Prefer: 'outlook.timezone="UTC"' },
    });
    if (!response.ok) throw new Error(`Microsoft Graph request failed (${response.status}).`);
    const data = await response.json();
    items.push(...data.value);
    url = data["@odata.nextLink"];
  }

  const events = items
    .filter((item) => !item.isCancelled)
    .map((item) =>
      normalize("microsoft", {
        id: `microsoft-${item.id}`,
        title: item.subject || "(No title)",
        start: graphTime(item.start, item.isAllDay),
        end: graphTime(item.end, item.isAllDay),
        allDay: item.isAllDay,
        location: item.location?.displayName ?? "",
        notes: item.bodyPreview ?? "",
        attendees: (item.attendees ?? []).map((a) => a.emailAddress?.name).filter(Boolean).join(", "),
        url: item.onlineMeeting?.joinUrl ?? item.webLink,
        reminders: item.isReminderOn ? [item.reminderMinutesBeforeStart] : [],
      }),
    );

  return { account: auth.account?.username ?? "Microsoft account", events };
}

async function disconnectMicrosoft() {
  const pca = await getMsal();
  await pca.clearCache();
}

// ---------- Public API ----------

export async function syncCalendar(providerId) {
  const result = providerId === "google" ? await syncGoogle() : await syncMicrosoft();
  return { ...result, syncedAt: new Date().toISOString() };
}

export async function disconnectCalendar(providerId) {
  if (providerId === "google") await disconnectGoogle();
  else await disconnectMicrosoft();
}
