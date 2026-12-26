import { Link } from "react-router-dom";
import { useEvents } from "../../hooks/useEvents";
import { today, shortDate } from "../../utils/events";

export default function Notifications() {
  const { events, error } = useEvents();
  const waiting = events?.filter((b) => b.status === "approved" && !b.setup_done && b.event_date >= today());

  return (
    <>
      <h1>Notifications</h1>
      {error && <p role="alert">{error}</p>}
      {waiting?.length === 0 && <p>No setup is waiting.</p>}
      {waiting?.map((b) => (
        <Link key={b.id} to={`/coordinator/events?booking=${b.id}`} className="cd-card cd-note">
          <span className="cd-badge">Setup pending</span>
          <p>{b.event_type || "Event"} at {b.hall_name} on {shortDate(b.event_date)} needs setup.</p>
        </Link>
      ))}
    </>
  );
}
