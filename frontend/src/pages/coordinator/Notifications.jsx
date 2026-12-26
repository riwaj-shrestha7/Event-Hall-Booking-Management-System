import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useEvents } from "../../hooks/useEvents";
import { setBookingStatus } from "../../api/bookings";
import { today, shortDate } from "../../utils/events";
import "../../styles/notifications.css";

const FILTERS = ["all", "unread", "bookings", "reminders"];

function buildNotes(events) {
  const soon = new Date();
  soon.setDate(soon.getDate() + 3);
  const limit = soon.toLocaleDateString("en-CA");
  const notes = [];

  events.filter((b) => b.event_date >= today()).forEach((b) => {
    const details = `${b.event_type || "Event"}, ${b.hall_name}, ${b.guests} guests, ${shortDate(b.event_date)}, ${b.time_slot}`;
    const base = { booking: b, details };
    if (b.status === "pending") {
      notes.push({ ...base, key: `request-${b.id}`, type: "bookings", title: "New booking request" });
    } else {
      notes.push({ ...base, key: `confirmed-${b.id}`, type: "bookings", title: "Booking confirmed" });
      if (b.event_date <= limit) {
        notes.push({ ...base, key: `reminder-${b.id}`, type: "reminders", title: "Upcoming event reminder" });
      }
    }
  });
  return notes;
}

// Read notifications are remembered in this browser, separately for each user
function loadRead(storageKey) {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

export default function Notifications() {
  const { user } = useAuth();
  const storageKey = `hallmate-read-${user.id}`;
  const { events, setEvents, error, setError } = useEvents();
  const [filter, setFilter] = useState("all");
  const [read, setRead] = useState(() => loadRead(storageKey));

  const notes = buildNotes(events || []);
  const unread = notes.filter((note) => !read.includes(note.key));
  const shown = filter === "all" ? notes : filter === "unread" ? unread : notes.filter((n) => n.type === filter);

  function markRead(keys) {
    const next = [...new Set([...read, ...keys])];
    setRead(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Storage is unavailable, so the state lasts until the page closes
    }
  }

  async function decide(id, status) {
    setError("");
    try {
      const updated = await setBookingStatus(id, status);
      setEvents((all) =>
        status === "rejected" ? all.filter((b) => b.id !== id) : all.map((b) => (b.id === id ? updated : b))
      );
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <div className="cd-title">
        <div>
          <h1>Notifications</h1>
          <p className="cd-muted">Stay updated on your bookings and events</p>
        </div>
        <button type="button" className="nt-mark" onClick={() => markRead(notes.map((n) => n.key))}>
          Mark all as read
        </button>
      </div>
      <div className="nt-filters">
        {FILTERS.map((name) => (
          <button type="button" key={name} className={name === filter ? "active" : ""} onClick={() => setFilter(name)}>
            {name}{name === "unread" && ` (${unread.length})`}
          </button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      {events && shown.length === 0 && <p className="cd-muted">No notifications here.</p>}
      {shown.map(({ key, title, details, type, booking }) => (
        <article key={key} className="cd-card nt-note">
          <i className={type === "reminders" ? "reminder" : booking.status} />
          <button type="button" className="nt-text" onClick={() => markRead([key])}>
            <strong>{title}</strong>
            <span>{details}</span>
            <small className="cd-muted">{read.includes(key) ? "Read" : "Unread"}</small>
          </button>
          {type === "bookings" && booking.status === "pending" && (
            <div className="nt-actions">
              <button type="button" className="confirm" onClick={() => decide(booking.id, "approved")}>Confirm</button>
              <button type="button" className="reject"
                onClick={() => window.confirm("Reject this request?") && decide(booking.id, "rejected")}>Reject</button>
            </div>
          )}
        </article>
      ))}
    </>
  );
}