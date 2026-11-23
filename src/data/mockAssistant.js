// SAMPLE DATA ONLY: example conversations for the AI Assistant preview.
// The assistant is a UI mock and is not connected to a model.

export const ASSISTANT_NAME = "InvestVizn Assistant";

export const suggestedPrompts = [
  { icon: "🗂️", title: "Which portfolios does Priya Nair manage?", detail: "Portfolios, teams and AUM by PM" },
  { icon: "📋", title: "Which fund managers are on the watch list?", detail: "Fund Manager Reviews status" },
  { icon: "📝", title: "What action items are overdue?", detail: "From client and fund manager meeting notes" },
  { icon: "🧭", title: "Summarise the Global TAA positioning", detail: "Over- and underweights for the next 12 months" },
  { icon: "🏛️", title: "Prepare me for the Harbor State review", detail: "Client mandate, performance and open items" },
  { icon: "✈️", title: "What's on my schedule this week?", detail: "Meetings, flights and reminders" },
];

export const mockReply = (question) =>
  `This is a preview of the ${ASSISTANT_NAME}. It isn't connected to an AI model yet, so I can't answer “${question}” right now.\n\n` +
  "When it's switched on, I'll be able to answer questions about anything in InvestVizn:\n" +
  "- Clients, their portfolios and how they are split\n" +
  "- Portfolio managers, teams and assignments\n" +
  "- Fund manager reviews and decisions\n" +
  "- TAA views, meeting notes, news and your schedule";

export const sampleConversations = [
  {
    id: "conv-1",
    title: "Priya Nair's portfolios",
    updatedAt: "2026-11-22T09:15:00+02:00",
    messages: [
      { role: "user", content: "Which portfolios does Priya Nair manage?" },
      {
        role: "assistant",
        content:
          "Priya Nair is a **Portfolio Manager** on the **Global Equity** and **Alternatives** teams. She manages 3 portfolios:\n\n" +
          "- **Emerging Markets Opportunities** (Global Equity), co-managed with Sarah Mitchell\n" +
          "- **Dividend Income Equity** (Global Equity), Whitfield Family Office\n" +
          "- **Real Assets & Infrastructure** (Alternatives), co-managed with Ravi Patel\n\n" +
          "You can see them on Client Portfolios filtered by her name.",
        sources: [{ label: "Client Portfolios", to: "/portfolios?manager=m3" }],
      },
    ],
  },
  {
    id: "conv-2",
    title: "Fund manager watch list",
    updatedAt: "2026-11-21T16:40:00+02:00",
    messages: [
      { role: "user", content: "Which fund managers need attention right now?" },
      {
        role: "assistant",
        content:
          "Five fund managers are not on **Retain**:\n\n" +
          "- **Granite Municipal Advisors**: **Terminate**; next review Dec 10, 2026\n" +
          "- **Crescent Point Capital**: **Under Review**; operational due diligence passed with findings\n" +
          "- **Lotus Emerging Markets Partners**: **Watch List**; China research succession is the main concern\n" +
          "- **Sterling Credit Advisors** and **Evergreen Infrastructure Partners**: **Monitor**\n\n" +
          "Crescent Point has a review meeting on your schedule for Nov 24.",
        sources: [
          { label: "Fund Manager Reviews", to: "/managers" },
          { label: "Crescent Point", to: "/managers?manager=fm8" },
        ],
      },
    ],
  },
  {
    id: "conv-3",
    title: "Overdue meeting actions",
    updatedAt: "2026-11-20T11:05:00+02:00",
    messages: [
      { role: "user", content: "Do I have any overdue action items from meetings?" },
      {
        role: "assistant",
        content:
          "Yes. There are **3 overdue actions** across your meeting notes:\n\n" +
          "- **Harbor State Pension Fund**: share a 2027 private credit pacing plan (Laura Santos, due Nov 15)\n" +
          "- **Whitfield Family Office**: send the muni account transition timeline (Tom Weber, due Nov 20)\n" +
          "- **Lotus EM**: confirm the trade allocation fix with Lotus compliance (Priya Nair, due Nov 15)\n\n" +
          "The Action tracker on Meeting Notes shows owners and due dates.",
        sources: [{ label: "Meeting Notes", to: "/meetings" }],
      },
    ],
  },
];
