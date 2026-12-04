# InvestVizn

Portfolio manager workspace built with React + Vite.

- **Market Overview** (`/`): Fed Funds target range & history, FOMC outlook, Treasury yield curve, economic calendar and key indicators.
- **News** (`/news`): two feeds, **General news** (BBC, AP, Reuters, News24) and **Market news** (Bloomberg, Reuters, FT, CNBC, WSJ, Business Day), with a top story, source filter, search and trending topics. *Mock:* the headlines in `src/data/mockNews.js` are invented samples, not real articles, and "Visit …" links go to each publisher's home page. A real feed (RSS through a server-side proxy, or a news API) would plug into `getNews()` in `src/services/dataService.js`.
- **Client Portfolios** (`/portfolios`): filter client portfolios by portfolio manager, team or search; see which teams own which portfolios. Filters are stored in the URL (e.g. `/portfolios?manager=m3`).
- **Team Management** (`/team`): add portfolio managers and teams, set team leads and members, and assign portfolios to each PM; flags PMs with no team and portfolios with no PM. *Mock:* edits only live in page state. They reset on reload and don't change the other pages.
- **Clients** (`/clients`): per-client mandate and constraints, AUM, performance vs. return target, asset allocation vs. target (drift), split by portfolio and region, and each portfolio's set-up (allocation, returns vs. benchmark, managers, fees, liquidity, top holdings). Adjust each portfolio's current and target allocations to model a temporary scenario; each column must total 100%. Client allocation and drift are recalculated by portfolio AUM. Scenarios do not change returns, holdings, regional exposure or other pages, and are lost when leaving or reloading the page.
- **Fund Manager Reviews** (`/managers`): scorecard for every external fund manager (asset manager / sub-advisor) hired to run client money. It shows assets invested, performance vs benchmark (YTD/1Y/3Y/5Y), information ratio, tracking error, drawdown, fees, which client portfolios use the manager, key people and operational due diligence. It also records a keep-or-replace decision (Retain / Monitor / Watch List / Under Review / Terminate) and review notes. Decisions and notes added in the UI are saved in browser `localStorage` until a backend is connected. Sample data lives in `src/data/mockFundManagerData.js`.
- **Fund Manager Allocations** (`/mandates`): see the external managers and amounts assigned to each portfolio, filter the book, and model adding, changing or removing assignments. Unassigned amounts are not assumed to be managed in-house; assignments above portfolio AUM are allowed but flagged. Edits are temporary scenarios on this page only: they are lost when leaving or reloading and do not update Clients or Fund Manager Reviews.
- **Tactical Allocation** (`/taa`): the house TAA sheets (SA Multi-Asset and Global). It shows each asset class on a −2 to +2 over/underweight grid: shaded cell = current positioning, double box = 0–6 month view, red Δ = 6–12 month view. Alongside are the 10-year forecast history, a colour-shaded 1Y forecast column and the inflation assumption. Update the views each month in `src/data/mockTaaData.js`.
- **Meeting Notes** (`/meetings`): notes from meetings with **clients** or **fund managers**. Each note has a meeting type, attendees, summary, discussion points, decisions and action items (owner, due date, done/overdue). You can filter by meeting type, client or fund manager, and search. Open action items across all meetings are tracked in one list. A follow-up meeting can be added straight to the Schedule. Clients, Fund Manager Reviews and Schedule meetings link here, and a note can be started from a Schedule meeting. Notes are saved in browser `localStorage` until a backend is connected.
- **Schedule** (`/schedule`): month calendar, day agenda and upcoming flights. Add meetings (optionally linked to a client) and flights (airline, flight number, route, confirmation, seat) with custom reminders. Reminders appear as in-app alerts on every page and as desktop notifications once allowed; flights default to 24 h (check-in), 3 h (leave for the airport) and 1 h (boarding) reminders. Every event can be added to Google Calendar / Outlook with one click or exported as `.ics`.
- **Chart & Table Builder** (`/builder`): edit data and heading colours, import a CSV or an image of a table, or start with an illustrative investment template. Imports show a preview before replacing the current table. Screenshot OCR runs locally in the browser with English data bundled with the app; use a clear, cropped, aligned table and check all extracted values and column alignment before use. Choose line, area or bar charts with multiple value series, allocation pie/donut charts, or a numeric risk/return scatter plot; select the appropriate columns and download the chart as a PNG. Chart values accept numbers, currency symbols and percentages (enter percentages in percentage points, e.g. `5%` or `5`, not `0.05`). Pie/donut charts omit zero and negative values. Download the table as a UTF-8 CSV that can be opened in Excel; CSV does not preserve heading colours. Edits remain in page state only, so export before leaving or reloading. To protect spreadsheet users, cells that could be interpreted as formulas are prefixed with an apostrophe in the CSV.
- **AI Assistant** (`/assistant`): chat-style assistant (conversation list, suggested prompts, message thread with source links, composer). *Mock:* it isn't connected to a model; any question gets a canned "preview" reply after a short typing indicator. The example conversations in `src/data/mockAssistant.js` show the intended answers.
- **Quick Links** (`/links`): one place to reach every InvestVizn page (plus shortcuts such as "Write a meeting note" or "Global TAA") and curated external sites for portfolio managers, grouped as central banks & rates, economic data, markets & news, funds/indices/filings, regulation, and calendar & travel. Search and filter by category, pin favourites with ★, and add your own links (saved in browser `localStorage`). The page list lives in `src/navigation.js` and is shared with the top navigation bar; external links are in `src/data/quickLinks.js`.

All data currently comes from sample files in `src/data/`. To connect real sources, change only `src/services/dataService.js` (keep the returned shapes and set `isSample: false`).

### Connecting Google Calendar and Microsoft Outlook

The Schedule page can import events (read-only, past 7 to next 90 days) from Google Calendar and Microsoft 365 / Outlook.com. Copy `.env.example` to `.env.local`, then:

- **Google**: in Google Cloud Console enable the *Google Calendar API*, create an OAuth client ID of type *Web application* with your app URL (e.g. `http://localhost:5173`) as an authorized JavaScript origin, and set `VITE_GOOGLE_CLIENT_ID`.
- **Microsoft**: in the Microsoft Entra admin center create an app registration (personal + work accounts), add a *Single-page application* redirect URI `<your app URL>/redirect.html`, grant the delegated Microsoft Graph permission `Calendars.Read`, and set `VITE_MICROSOFT_CLIENT_ID`.

Restart `npm run dev` after editing `.env.local`. Notes:
- Events you create, synced events and reminder state are stored in browser `localStorage`.
- In-app and desktop reminders only fire while InvestVizn is open in a browser tab. For alerts when the app is closed, add events to Google/Outlook, which then send their own phone and desktop notifications.
- Flights in synced calendars are detected from titles such as "Flight BA 178 JFK → LHR".
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


