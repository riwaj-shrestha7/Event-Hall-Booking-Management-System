import { useState } from "react";
import { hallPhoto } from "../../utils/urls";

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function BookingDetails({ booking, hall, onSave, onCancel }) {
  const [editing, setEditing] = useState(false);
  const today = new Date().toLocaleDateString("en-CA");
  const approved = booking.status === "approved";
  const rejected = booking.status === "rejected";
  const past = booking.event_date < today;
  const price = `NPR ${Number(booking.total ?? hall?.price_per_day ?? 0).toLocaleString("en-IN")}`;

  const steps = [
    ["Booking request submitted", `Sent ${formatDate(booking.created_at)}`, true],
    rejected
      ? ["Rejected by admin", "Edit the booking to send it again", false]
      : [approved ? "Approved by admin" : "Waiting for approval", approved ? "Your date is confirmed" : "Admin will review it", approved],
    [booking.setup_done ? "Setup ready" : "Venue setup", booking.setup_done ? "The coordinator has prepared the hall" : "Coordinator prepares the hall", booking.setup_done],
    ["Event day", formatDate(`${booking.event_date}T00:00:00`), approved && booking.event_date <= today],
    ["Event completed", "After the event day", approved && past],
  ];

  async function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    if (await onSave(booking.id, data)) setEditing(false);
  }

  return (
    <>
      <div className="cd-title">
        <div>
          <h1>Booking #BK-{booking.id}</h1>
          <p className="cd-muted">{booking.hall_name}, {formatDate(`${booking.event_date}T00:00:00`)}</p>
        </div>
        <span className={`cd-badge ${booking.status}`}>{booking.status}</span>
      </div>

      <section className="cd-card mb-overview">
        <ol className="mb-steps">
          {steps.map(([title, text, done], index) => (
            <li key={title} className={done ? "done" : ""}>
              <span>{done ? "✓" : index + 1}</span>
              <div>
                <strong>{title}</strong>
                <p className="cd-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <img src={hallPhoto(hall)} alt={booking.hall_name} />
      </section>

      <dl className="cd-card mb-summary">
        <div><dt>Hall</dt><dd>{booking.hall_name}</dd></div>
        <div><dt>Event details</dt><dd>{booking.event_type && `${booking.event_type}, `}{booking.guests} guests, {booking.time_slot}</dd></div>
        <div className="mb-total"><dt>Total amount</dt><dd>{price}</dd></div>
      </dl>

      {editing ? (
        <form className="cd-card mb-form" onSubmit={handleSubmit}>
          <label>Date<input name="event_date" type="date" min={today} defaultValue={booking.event_date} required /></label>
          <label>Time<input name="time_slot" defaultValue={booking.time_slot} required /></label>
          <label>Guests<input name="guests" type="number" min="1" max={hall?.capacity} defaultValue={booking.guests} required /></label>
          <button>Save changes</button>
          <button type="button" onClick={() => setEditing(false)}>Close</button>
        </form>
      ) : (
        !past && (
          <div className="mb-actions">
            <button type="button" onClick={() => onCancel(booking.id)}>Cancel booking</button>
            <button type="button" className="mb-primary" onClick={() => setEditing(true)}>Edit booking</button>
          </div>
        )
      )}
    </>
  );
}