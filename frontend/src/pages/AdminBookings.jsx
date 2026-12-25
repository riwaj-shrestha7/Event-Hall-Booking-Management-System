import { Fragment, useCallback, useEffect, useState } from "react";
import AdminHeader from "../components/layout/AdminHeader";
import { getBookings, setBookingStatus, deleteBooking } from "../api/bookings";
import "../styles/customerDashboard.css";
import "../styles/adminBookings.css";

// "11:00 AM - 4:00 PM" -> start and end in minutes
function minutes(slot) {
  const times = [...slot.matchAll(/(\d{1,2}):(\d{2}) (AM|PM)/g)].map(
    ([, hour, minute, half]) => ((hour % 12) + (half === "PM" ? 12 : 0)) * 60 + Number(minute)
  );
  return times.length === 2 ? times : null;
}

function overlaps(a, b) {
  const first = minutes(a.time_slot);
  const second = minutes(b.time_slot);
  return a.id !== b.id && a.hall_id === b.hall_id && a.event_date === b.event_date &&
    Boolean(first && second && first[0] < second[1] && second[0] < first[1]);
}

const shortDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function AdminBookings() {
  const [bookings, setBookings] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () => getBookings().then(setBookings).catch((e) => setError(e.message)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  async function run(action) {
    setError("");
    try {
      await action();
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  const waiting = bookings?.filter((b) => b.status === "pending").length || 0;

  return (
    <>
      <AdminHeader />
      <div className="cd">
      <main>
        <section className="cd-card">
          <h1>Bookings</h1>
          <p className="cd-muted">{waiting} requests are waiting for review.</p>
          {error && <p role="alert">{error}</p>}
          {bookings?.length === 0 && <p>No bookings yet.</p>}
          <div className="ab-scroll">
            <table className="ab-table">
              <thead>
                <tr><th>Customer</th><th>Hall</th><th>Date</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {bookings?.map((booking) => {
                  const conflict = booking.status === "pending" &&
                    bookings.some((other) => other.status !== "rejected" && overlaps(booking, other));
                  const status = conflict ? "conflict" : booking.status;
                  const open = openId === booking.id;
                  return (
                    <Fragment key={booking.id}>
                      <tr>
                        <td>
                          <strong>{booking.customer_name}</strong>
                          <p className="cd-muted">{booking.event_type || "Event"}, {booking.guests} guests</p>
                        </td>
                        <td>{booking.hall_name}</td>
                        <td>{shortDate(booking.event_date)}</td>
                        <td><span className={`cd-badge ${status}`}>{status}</span></td>
                        <td className="ab-actions">
                          <button type="button" className="ab-reject" disabled={booking.status === "rejected"}
                            onClick={() => run(() => setBookingStatus(booking.id, "rejected"))}>✕ Reject</button>
                          <button type="button" className="ab-approve" disabled={booking.status === "approved"}
                            onClick={() => run(() => setBookingStatus(booking.id, "approved"))}>✓ Approve</button>
                          <button type="button" aria-expanded={open}
                            onClick={() => setOpenId(open ? null : booking.id)}>ⓘ Details</button>
                        </td>
                      </tr>
                      {open && (
                        <tr>
                          <td colSpan="5">
                            <p>Booking #BK-{booking.id}: {booking.event_date}, {booking.time_slot}</p>
                            <p>Services: {booking.services?.join(", ") || "None"}</p>
                            <p>Total: {booking.total ? `NPR ${Number(booking.total).toLocaleString("en-IN")}` : "Not recorded"}</p>
                            <button type="button" className="ab-reject"
                              onClick={() => window.confirm("Delete this booking?") && run(() => deleteBooking(booking.id))}>
                              Delete booking
                            </button>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      </div>
    </>
  );
}
