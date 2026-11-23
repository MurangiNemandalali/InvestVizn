import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { scheduleStore, selectEvents } from "../services/scheduleStore";
import { dayKey, dueReminders, EVENT_TYPES, reminderMessage } from "../utils/schedule";
import styles from "./ReminderCenter.module.css";

const FIRED_KEY = "investvizn.schedule.firedReminders";
const CHECK_INTERVAL = 30_000;
const KEEP_FIRED_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_TOASTS = 5;

function readFired() {
  try {
    return JSON.parse(localStorage.getItem(FIRED_KEY)) ?? {};
  } catch {
    return {};
  }
}

const eventLink = (event) => `/schedule?date=${dayKey(event.start)}&event=${encodeURIComponent(event.id)}`;

// Watches every calendar event and raises in-app toasts plus browser
// notifications (when permitted) as reminder thresholds are reached. Only runs
// while InvestVizn is open in a tab; synced calendars keep their own native alerts.
function ReminderCenter() {
  const [toasts, setToasts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const check = () => {
      const now = Date.now();
      const fired = readFired();
      const fresh = dueReminders(selectEvents(scheduleStore.getState()), now).filter((r) => !fired[r.key]);
      if (!fresh.length) return;

      const created = fresh.map((reminder) => {
        reminder.crossedKeys.forEach((key) => (fired[key] = now));
        const { event, minutes } = reminder;
        const title = `${EVENT_TYPES[event.type]?.icon ?? "📌"} ${event.title}`;
        const message = reminderMessage(event, minutes, now);
        if ("Notification" in window && Notification.permission === "granted") {
          const notification = new Notification(title, { body: message, tag: reminder.key });
          notification.onclick = () => {
            window.focus();
            navigate(eventLink(event));
          };
        }
        return { id: reminder.key, event, title, message };
      });

      for (const [key, firedAt] of Object.entries(fired)) {
        if (now - firedAt > KEEP_FIRED_MS) delete fired[key];
      }
      localStorage.setItem(FIRED_KEY, JSON.stringify(fired));
      setToasts((current) => [...created, ...current].slice(0, MAX_TOASTS));
    };

    const initial = setTimeout(check, 1000);
    const interval = setInterval(check, CHECK_INTERVAL);
    const unsubscribe = scheduleStore.subscribe(check);
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
      unsubscribe();
    };
  }, [navigate]);

  const dismiss = (id) => setToasts((current) => current.filter((toast) => toast.id !== id));

  if (!toasts.length) return null;

  return (
    <div className={styles.stack} role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`${styles.toast} ${toast.event.type === "flight" ? styles.flight : ""}`}>
          <div className={styles.body}>
            <strong>{toast.title}</strong>
            <span>{toast.message}</span>
            <Link to={eventLink(toast.event)} onClick={() => dismiss(toast.id)}>
              View in schedule →
            </Link>
          </div>
          <button type="button" className={styles.close} onClick={() => dismiss(toast.id)} aria-label="Dismiss reminder">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export default ReminderCenter;
