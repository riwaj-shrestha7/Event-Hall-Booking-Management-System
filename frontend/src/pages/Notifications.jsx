import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CustomerHeader from "../components/layout/CustomerHeader";
import { getBookings } from "../api/bookings";
import "../styles/customerDashboard.css";

const MESSAGES = {
  pending: "is waiting for admin approval",
  approved: "has been approved",
  rejected: "has been rejected",
};

export default function Notifications() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getBookings().then(setBookings).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="cd">
      <CustomerHeader onError={setError} />
      <main>
        <h1>Notifications</h1>
        {error && <p role="alert">{error}</p>}
        {bookings?.length === 0 && <p className="cd-muted">You have no notifications.</p>}
        {bookings?.map((booking) => (
          <Link key={booking.id} to="/my-bookings" className="cd-card cd-note">
            <span className={`cd-badge ${booking.status}`}>{booking.status}</span>
            <p>
              Booking #BK-{booking.id} for {booking.hall_name} on {booking.event_date}{" "}
              {MESSAGES[booking.status]}.
            </p>
          </Link>
        ))}
      </main>
    </div>
  );
}
