import { useEvents } from "../../hooks/useEvents";
import { today, shortDate } from "../../utils/events";

export default function Schedule() {
  const { events, error } = useEvents();
  const upcoming = events?.filter((b) => b.event_date >= today()) || [];
  const dates = [...new Set(upcoming.map((b) => b.event_date))];

  return (
    <>
      <h1>Schedule</h1>
      {error && <p role="alert">{error}</p>}
      {events && dates.length === 0 && <p>Nothing is scheduled.</p>}
      {dates.map((date) => (
        <section className="cd-card co-gap" key={date}>
          <h2>{shortDate(date)}</h2>
          {upcoming.filter((b) => b.event_date === date).map((b) => (
            <p key={b.id}>{b.time_slot}: {b.event_type || "Event"} at {b.hall_name} ({b.status})</p>
          ))}
        </section>
      ))}
    </>
  );
}
