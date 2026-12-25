import { useCallback, useEffect, useState } from "react";
import CustomerHeader from "../components/layout/CustomerHeader";
import BookingDetails from "../components/bookings/BookingDetails";
import AvailableHalls from "../components/bookings/AvailableHalls";
import { getBookings, updateBooking, deleteBooking } from "../api/bookings";
import { getHalls } from "../api/halls";
import "../styles/customerDashboard.css";

export default function MyBookings() {
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      Promise.all([getBookings(), getHalls("?activeOnly=true")])
        .then(([bookings, halls]) => setData({ bookings, halls }))
        .catch((e) => setError(e.message)),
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

  const bookings = data?.bookings || [];
  const today = new Date().toLocaleDateString("en-CA");
  const booking =
    bookings.find((b) => b.id === selectedId) ||
    bookings.find((b) => b.event_date >= today) ||
    bookings.at(-1);

  return (
    <div className="cd">
      <CustomerHeader onError={setError} />
      <main>
        {error && <p role="alert">{error}</p>}
        {!data && !error && <p>Loading...</p>}
        {data && !booking && <AvailableHalls halls={data.halls} />}
        {booking && (
          <>
            {bookings.length > 1 && (
              <div className="mb-tabs">
                {bookings.map((b) => (
                  <button key={b.id} type="button" className={b.id === booking.id ? "active" : ""}
                    onClick={() => setSelectedId(b.id)}>
                    #BK-{b.id}, {b.event_date}
                  </button>
                ))}
              </div>
            )}
            <BookingDetails
              key={booking.id}
              booking={booking}
              hall={data.halls.find((h) => h.id === booking.hall_id)}
              onSave={(id, changes) => run(() => updateBooking(id, changes))}
              onCancel={(id) =>
                window.confirm("Cancel this booking?") && run(() => deleteBooking(id))
              }
            />
          </>
        )}
      </main>
    </div>
  );
}
