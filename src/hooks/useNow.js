import { useSyncExternalStore } from "react";

// Shared ticking clock (30s) so countdowns and reminders stay current without
// impure Date.now() calls during render.
let now = Date.now();
let timer = null;
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  now = Date.now();
  timer ??= setInterval(() => {
    now = Date.now();
    listeners.forEach((l) => l());
  }, 30_000);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      clearInterval(timer);
      timer = null;
    }
  };
}

export default function useNow() {
  return useSyncExternalStore(subscribe, () => now);
}
