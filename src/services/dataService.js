// Single access point for app data. Swap these implementations for real API
// calls (e.g. FRED for rates, your internal API for portfolios) without
// touching the pages.
import {
  fedFundsHistory,
  fomcDecisions,
  keyIndicators,
  nextFomcMeeting,
  treasuryYieldCurve,
  upcomingEvents,
} from "../data/mockMarketData";
import { FUND_REVIEW_STATUSES, fundManagerReviews, fundManagers } from "../data/mockFundManagerData";
import { MEETING_CATEGORIES, MEETING_TYPES, sampleMeetingNotes } from "../data/mockMeetingNotes";
import { NEWS_FEEDS, NEWS_SOURCES, sampleNews } from "../data/mockNews";
import { clients, managers, portfolios, teams } from "../data/mockPortfolioData";
import { TAA_SCALE, TAA_SCALE_NOTES, taaViews } from "../data/mockTaaData";

const REVIEW_STORAGE_KEY = "investvizn.fundManagerReviews";

export async function getMarketOverview() {
  return {
    isSample: true,
    asOf: "2026-11-21",
    fedFundsHistory,
    fomcDecisions,
    nextFomcMeeting,
    treasuryYieldCurve,
    keyIndicators,
    upcomingEvents,
  };
}

export async function getPortfolioBook() {
  return { isSample: true, asOf: "2026-11-21", managers, teams, clients, portfolios, fundManagers };
}

export async function getTaaViews() {
  return { isSample: true, asOf: "2026-11-21", scale: TAA_SCALE, scaleNotes: TAA_SCALE_NOTES, views: taaViews };
}

export async function getNews() {
  return { isSample: true, feeds: NEWS_FEEDS, sources: NEWS_SOURCES, articles: sampleNews };
}

// Locally saved edits ({ [fundManagerId]: { status?, notes: [] } }) layered on top
// of the base reviews until a backend is available.
function readLocalReviewEdits() {
  try {
    return JSON.parse(localStorage.getItem(REVIEW_STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

function mergeReview(base, edits = {}) {
  return {
    ...base,
    status: edits.status ?? base.status,
    notes: [...(edits.notes ?? []), ...base.notes].toSorted((a, b) => b.date.localeCompare(a.date)),
  };
}

export async function getFundManagerReviews() {
  const edits = readLocalReviewEdits();
  const reviews = Object.fromEntries(
    Object.entries(fundManagerReviews).map(([id, review]) => [id, mergeReview(review, edits[id])]),
  );
  return { statuses: FUND_REVIEW_STATUSES, reviews };
}

export async function saveFundManagerReview(fundManagerId, { status, note }) {
  const edits = readLocalReviewEdits();
  const current = edits[fundManagerId] ?? { notes: [] };
  const next = {
    ...current,
    ...(status && { status }),
    notes: note ? [note, ...current.notes] : current.notes,
  };
  localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify({ ...edits, [fundManagerId]: next }));
  return mergeReview(fundManagerReviews[fundManagerId], next);
}

// Meeting notes: the full list is kept in localStorage once edited; until then
// the sample notes are shown.
const MEETING_NOTES_KEY = "investvizn.meetingNotes";

function readMeetingNotes() {
  try {
    return JSON.parse(localStorage.getItem(MEETING_NOTES_KEY)) ?? sampleMeetingNotes;
  } catch {
    return sampleMeetingNotes;
  }
}

function writeMeetingNotes(notes) {
  localStorage.setItem(MEETING_NOTES_KEY, JSON.stringify(notes));
  return notes;
}

export async function getMeetingNotes() {
  return {
    isSample: true,
    notes: readMeetingNotes(),
    types: MEETING_TYPES,
    categories: MEETING_CATEGORIES,
    clients,
    fundManagers,
    managers,
  };
}

// Creates the note when it has no id, otherwise replaces it. Returns the saved note and the full list.
export async function saveMeetingNote(note) {
  const saved = note.id ? note : { ...note, id: crypto.randomUUID() };
  const notes = readMeetingNotes();
  const next = notes.some((n) => n.id === saved.id) ? notes.map((n) => (n.id === saved.id ? saved : n)) : [saved, ...notes];
  return { note: saved, notes: writeMeetingNotes(next) };
}

export async function deleteMeetingNote(id) {
  return writeMeetingNotes(readMeetingNotes().filter((n) => n.id !== id));
}
