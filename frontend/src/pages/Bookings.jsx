import { useCallback, useEffect, useState } from "react";
import BookingRow from "../components/bookings/BookingRow";
import { useAuth } from "../hooks/useAuth";
import * as bookingApi from "../api/bookings";

export default function Bookings() {
  const isAdmin = useAuth().user.role === "admin";
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () => bookingApi.getBookings().then(setBookings).catch((e) => setError(e.message)),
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
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  return (
    <main className="page">
      <h1>{isAdmin ? "All bookings" : "My bookings"}</h1>
      <p role="alert">{error}</p>
      {bookings?.length === 0 && <p>No bookings yet.</p>}
      <ul>
        {bookings?.map((booking) => (
          <BookingRow
            key={booking.id}
            booking={booking}
            isAdmin={isAdmin}
            onSave={(id, data) => run(() => bookingApi.updateBooking(id, data))}
            onStatus={(id, status) => run(() => bookingApi.setBookingStatus(id, status))}
            onDelete={(id) =>
              window.confirm("Delete this booking?") && run(() => bookingApi.deleteBooking(id))
            }
          />
        ))}
      </ul>
    </main>
  );
}