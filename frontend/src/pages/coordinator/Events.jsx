import { useSearchParams } from "react-router-dom";
import EventCard from "../../components/coordinator/EventCard";
import { useEvents } from "../../hooks/useEvents";
import { completeSetup } from "../../api/bookings";
import { today } from "../../utils/events";

export default function Events() {
  const { events, setEvents, error, setError } = useEvents();
  const [params] = useSearchParams();
  const upcoming = events?.filter((b) => b.event_date >= today());

  async function handleDone(id) {
    try {
      const updated = await completeSetup(id);
      setEvents((list) => list.map((b) => (b.id === id ? updated : b)));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <h1>My events</h1>
      <p className="cd-muted">Upcoming events and booking details.</p>
      {error && <p role="alert">{error}</p>}
      {upcoming?.length === 0 && <p>No upcoming events.</p>}
      {upcoming?.map((booking) => (
        <EventCard key={booking.id} booking={booking} onDone={handleDone}
          initiallyOpen={params.get("booking") === String(booking.id)} />
      ))}
    </>
  );
}
