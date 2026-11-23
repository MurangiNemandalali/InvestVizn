// SAMPLE DATA ONLY: meeting notes with clients and external fund managers.
// `counterpartyId` points at a client (c*) when type is "client" and at a fund
// manager (fm*) when type is "fundManager".

export const MEETING_TYPES = {
  client: { label: "Client", plural: "Client meetings", icon: "🏛️" },
  fundManager: { label: "Fund manager", plural: "Fund manager meetings", icon: "📋" },
};

export const MEETING_CATEGORIES = {
  client: ["Quarterly review", "Annual review", "Investment committee", "Check-in", "Onboarding", "Other"],
  fundManager: ["Performance review", "Due diligence", "On-site visit", "Fee negotiation", "Update call", "Other"],
};

export const sampleMeetingNotes = [
  {
    id: "mn-harbor-q3",
    type: "client",
    counterpartyId: "c1",
    category: "Quarterly review",
    title: "Q3 2026 portfolio review",
    date: "2026-10-14",
    location: "Harbor State offices, Sacramento",
    attendees: "Sarah Mitchell, Laura Santos, Ravi Patel; Harbor State: CIO Mark Delaney, Board chair Ana Ruiz",
    summary: "Overall plan is ahead of its benchmark YTD. The client is concerned about Private Credit Fund II performance and the two watch-list loans.",
    discussion:
      "Reviewed Q3 performance: Global Growth +140 bp, Core Plus +30 bp, Private Credit Fund II -70 bp YTD vs Cliffwater.\nClient asked how we are overseeing Crescent Point and whether to commit to their next fund.\nDiscussed the liquidity needed for monthly benefit payments (~$40M); no change needed.",
    decisions: ["No new commitment to Crescent Point Fund V until our December IC decision", "Keep the current strategic allocation"],
    actionItems: [
      { id: "a1", text: "Send Crescent Point watch-list memo to the client CIO", owner: "Ravi Patel", due: "2026-10-31", done: true },
      { id: "a2", text: "Present the Crescent Point review outcome to the board", owner: "Laura Santos", due: "2026-12-20", done: false },
      { id: "a3", text: "Share a pacing plan for private credit commitments for 2027", owner: "Laura Santos", due: "2026-11-15", done: false },
    ],
    followUp: "2026-12-20",
  },
  {
    id: "mn-whitfield-checkin",
    type: "client",
    counterpartyId: "c4",
    category: "Check-in",
    title: "Liquidity and tax planning check-in",
    date: "2026-11-05",
    location: "Video call",
    attendees: "Grace Kim, Tom Weber; Whitfield: Eleanor Whitfield, family CFO",
    summary: "Family expects a $6M withdrawal in January. They are worried about the municipal manager change.",
    discussion:
      "Explained the Granite Municipal Advisors termination and the transition plan.\nFamily wants to keep the in-state (NY) muni preference with the new manager.\nYear-end tax-loss harvesting opportunities on Dividend Income Equity are limited.",
    decisions: ["Raise $6M of cash from the muni sleeve by mid-January"],
    actionItems: [
      { id: "a1", text: "Send transition timeline for the muni account", owner: "Tom Weber", due: "2026-11-20", done: false },
      { id: "a2", text: "Confirm the withdrawal date and amount in writing", owner: "Grace Kim", due: "2026-12-05", done: false },
    ],
    followUp: "2026-12-08",
  },
  {
    id: "mn-northbridge-ic",
    type: "client",
    counterpartyId: "c2",
    category: "Investment committee",
    title: "Endowment investment committee",
    date: "2026-09-24",
    location: "Northbridge campus",
    attendees: "David Chen, Michael Brennan; Northbridge IC (6 members)",
    summary: "Committee pleased with US Large Cap and the 60/40. They asked to look at raising the infrastructure allocation.",
    discussion: "Committee approved the 2027 spending rule (4.5%).\nAsked for analysis of increasing Real Assets & Infrastructure from 15% to 20%.",
    decisions: ["Approved 4.5% spending rule for FY2027"],
    actionItems: [
      { id: "a1", text: "Model the impact of a 20% real assets target", owner: "Michael Brennan", due: "2026-11-30", done: false },
    ],
    followUp: "2027-01-20",
  },
  {
    id: "mn-crescent-review",
    type: "fundManager",
    counterpartyId: "fm8",
    category: "Performance review",
    title: "Crescent Point — watch-list loans and valuation",
    date: "2026-10-01",
    location: "Crescent Point, New York",
    attendees: "Laura Santos, Ravi Patel; Crescent Point: Victor Shah, Rachel Kim",
    summary: "Manager explained the two watch-list borrowers. They resisted using an independent valuer for Level 3 marks.",
    discussion:
      "Healthcare services borrower: covenant reset agreed, sponsor injecting equity.\nLogistics borrower: refinancing risk in 2027; recovery estimate 70–80%.\nValuation: marks are set internally; the auditor only reviews them at year-end.",
    decisions: ["Formal review to be opened at the November IC"],
    actionItems: [
      { id: "a1", text: "Request third-party valuations for the two watch-list loans", owner: "Ravi Patel", due: "2026-10-15", done: true },
      { id: "a2", text: "Get Fund V terms and the key-person clause", owner: "Laura Santos", due: "2026-11-30", done: false },
    ],
    followUp: "2026-12-15",
  },
  {
    id: "mn-lotus-update",
    type: "fundManager",
    counterpartyId: "fm3",
    category: "Update call",
    title: "Lotus EM — China research succession",
    date: "2026-08-19",
    location: "Video call",
    attendees: "Priya Nair, Sarah Mitchell; Lotus: Arjun Mehta",
    summary: "Head of China research has left; the CIO is covering it while they hire a replacement.",
    discussion: "Search under way with two internal candidates and one external.\nTrade allocation finding from the February operational review: fix expected in Q4.",
    decisions: [],
    actionItems: [
      { id: "a1", text: "Get the written succession plan for China coverage", owner: "Priya Nair", due: "2026-09-30", done: true },
      { id: "a2", text: "Confirm the trade allocation fix with Lotus compliance", owner: "Priya Nair", due: "2026-11-15", done: false },
    ],
    followUp: "2027-01-31",
  },
  {
    id: "mn-northstar-onsite",
    type: "fundManager",
    counterpartyId: "fm1",
    category: "On-site visit",
    title: "Northstar on-site due diligence",
    date: "2026-05-14",
    location: "Northstar, Boston",
    attendees: "Sarah Mitchell, David Chen; Northstar: Catherine Hale, Marcus Webb, COO",
    summary: "Team and process unchanged since we hired them. Asked how much more money the strategy can take.",
    discussion: "Met the research team (14 analysts). No departures in 2 years.\nRisk team walked through the sector and single-stock limits.\nFirm will not close the strategy to new money yet.",
    decisions: [],
    actionItems: [
      { id: "a1", text: "Ask for a written capacity limit for the strategy", owner: "Sarah Mitchell", due: "2026-06-30", done: true },
    ],
    followUp: "",
  },
];
