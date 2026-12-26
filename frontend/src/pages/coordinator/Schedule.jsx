import { useState } from "react";
import Calendar from "../../components/coordinator/Calendar";
import { useEvents } from "../../hooks/useEvents";
import { setBookingStatus } from "../../api/bookings";
import { today, shortDate } from "../../utils/events";
import "../../styles/schedule.css";

const FILTERS = ["all", "confirmed", "pending", "completed"];

function stateOf(booking) {
  if (booking.status === "pending") return "pending";
  return booking.event_date < today() ? "completed" : "confirmed";
}

export default function Schedule() {
  const { events, setEvents, error, setError } = useEvents();
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState("");
  const [showAll, setShowAll] = useState(false);

  const filtered = (events || []).filter((b) => filter === "all" || stateOf(b) === filter);
  let list = filtered;
  if (selected) list = filtered.filter((b) => b.event_date === selected);
  else if (!showAll && filter !== "completed") list = filtered.filter((b) => b.event_date >= today()).slice(0, 3);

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
      <h1>Schedule</h1>
      <p className="cd-muted">View events and schedules.</p>
      {error && <p role="alert">{error}</p>}
      <div className="sc-layout">
        <section className="cd-card">
          <div className="sc-filters">
            {FILTERS.map((name) => (
              <button type="button" key={name} className={name === filter ? "active" : ""} onClick={() => setFilter(name)}>
                {name}
              </button>
            ))}
          </div>
          <Calendar month={month} events={filtered} selected={selected} onSelect={setSelected} stateOf={stateOf}
            onMonth={(step) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1))} />
        </section>

        <section className="cd-card">
          <div className="cd-title">
            <h2>{selected ? `Events on ${shortDate(selected)}` : "Upcoming Events"}</h2>
            <button type="button" className="sc-all"
              onClick={() => { setShowAll(selected ? true : !showAll); setSelected(""); }}>
              {showAll && !selected ? "Show less" : "View All →"}
            </button>
          </div>
          {events && list.length === 0 && <p className="cd-muted">No events to show.</p>}
          {list.map((b) => (
            <article key={b.id} className={`sc-event ${stateOf(b)}`}>
              <div className="cd-title">
                <h3>{b.event_type || "Event"}</h3>
                {b.status === "pending" ? (
                  <div className="sc-actions">
                    <button type="button" className="confirm" onClick={() => decide(b.id, "approved")}>Confirm</button>
                    <button type="button" className="reject"
                      onClick={() => window.confirm("Reject this request?") && decide(b.id, "rejected")}>Reject</button>
                  </div>
                ) : (
                  <span className={`cd-badge ${stateOf(b) === "confirmed" ? "approved" : "done"}`}>{stateOf(b)}</span>
                )}
              </div>
              <p className="cd-muted">{b.hall_name}, {b.guests} guests</p>
              <p className="cd-muted">{shortDate(b.event_date)}, {b.time_slot}</p>
            </article>
          ))}
        </section>
      </div>
    </>
  );
}
