import { useState } from "react";
import { Link } from "react-router-dom";
import { shortDate, eventStatus } from "../../utils/events";

export default function EventCard({ booking, initiallyOpen, onDone }) {
  const [open, setOpen] = useState(initiallyOpen);
  const [status, tone] = eventStatus(booking);

  return (
    <article className="cd-card co-gap">
      <div className="cd-title">
        <h2>{booking.event_type || "Event"}, {booking.guests} guests</h2>
        <span className={`cd-badge ${tone}`}>{status}</span>
      </div>
      <p className="cd-muted">
        {booking.hall_name}, {shortDate(booking.event_date)}, {booking.time_slot}, Booking #BK-{booking.id},
        Customer: {booking.customer_name}
      </p>
      <div className="co-row">
        {booking.services?.map((service) => <span className="co-chip" key={service}>{service}</span>)}
      </div>
      <div className="co-row">
        {booking.status === "approved" && !booking.setup_done && (
          <button type="button" className="co-primary" onClick={() => onDone(booking.id)}>Mark setup done</button>
        )}
        {booking.status === "approved" ? (
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>View booking</button>
        ) : (
          <Link to="/coordinator/schedule">View schedule</Link>
        )}
      </div>
      {open && (
        <p>
          Date: {booking.event_date}. Total: {booking.total ? `NPR ${Number(booking.total).toLocaleString("en-IN")}` : "not recorded"}.
        </p>
      )}
    </article>
  );
}
