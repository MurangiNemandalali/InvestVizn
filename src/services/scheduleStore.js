// Client-side schedule store shared by the Schedule page and the global
// reminder centre. Events the user creates and events synced from Google /
// Microsoft are persisted in localStorage until a backend is available.
import { useSyncExternalStore } from "react";
import { buildSampleEvents } from "../data/mockScheduleData";

const KEYS = {
  events: "investvizn.schedule.events",
  synced: "investvizn.schedule.synced",
  prefs: "investvizn.schedule.prefs",
};

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function load() {
  return {
    localEvents: read(KEYS.events, []),
    // { google?: { account, syncedAt, events }, microsoft?: {...} }
    synced: read(KEYS.synced, {}),
    prefs: { showSamples: true, ...read(KEYS.prefs, {}) },
  };
}

let state = { ...load(), sampleEvents: buildSampleEvents(Date.now()) };
const listeners = new Set();

function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Keep multiple open tabs in sync.
window.addEventListener("storage", (event) => {
  if (Object.values(KEYS).includes(event.key)) setState(load());
});

export const scheduleStore = { subscribe, getState: () => state };

export function useSchedule() {
  return useSyncExternalStore(subscribe, scheduleStore.getState);
}

export function selectEvents(current) {
  return [
    ...(current.prefs.showSamples ? current.sampleEvents : []),
    ...current.localEvents,
    ...Object.values(current.synced).flatMap((provider) => provider.events),
  ].toSorted((a, b) => a.start.localeCompare(b.start));
}

export function addEvent(event) {
  const localEvents = [...state.localEvents, { ...event, id: crypto.randomUUID(), source: "local" }];
  localStorage.setItem(KEYS.events, JSON.stringify(localEvents));
  setState({ localEvents });
}

export function deleteEvent(id) {
  const localEvents = state.localEvents.filter((event) => event.id !== id);
  localStorage.setItem(KEYS.events, JSON.stringify(localEvents));
  setState({ localEvents });
}

export function setProviderSync(providerId, data) {
  const synced = { ...state.synced };
  if (data) synced[providerId] = data;
  else delete synced[providerId];
  localStorage.setItem(KEYS.synced, JSON.stringify(synced));
  setState({ synced });
}

export function setSchedulePref(key, value) {
  const prefs = { ...state.prefs, [key]: value };
  localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
  setState({ prefs });
}
