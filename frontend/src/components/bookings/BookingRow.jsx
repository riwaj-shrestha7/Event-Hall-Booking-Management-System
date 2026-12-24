import { useState } from "react";

export default function BookingRow({ booking, isAdmin, onSave, onStatus, onDelete }) {
  const [editing, setEditing] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    if (await onSave(booking.id, data)) setEditing(false);
  }

  return (
    <li className="booking-row">
      <div>
        <h2>{booking.hall_name}</h2>
        <p>
          {booking.event_date}, {booking.time_slot}, {booking.guests} guests
          {isAdmin && `, booked by ${booking.customer_name}`}
        </p>
        <p>Status: {booking.status}</p>
      </div>
      {editing ? (
        <form onSubmit={handleSubmit}>
          <input name="event_date" type="date" defaultValue={booking.event_date} required />
          <input name="time_slot" defaultValue={booking.time_slot} required />
          <input name="guests" type="number" min="1" defaultValue={booking.guests} required />
          <button>Save</button>
          <button type="button" onClick={() => setEditing(false)}>Close</button>
        </form>
      ) : (
        <div className="row-actions">
          {isAdmin ? (
            <>
              <button type="button" onClick={() => onStatus(booking.id, "approved")}>Approve</button>
              <button type="button" onClick={() => onStatus(booking.id, "rejected")}>Reject</button>
            </>
          ) : (
            <button type="button" onClick={() => setEditing(true)}>Edit</button>
          )}
          <button type="button" onClick={() => onDelete(booking.id)}>Delete</button>
        </div>
      )}
    </li>
  );
}