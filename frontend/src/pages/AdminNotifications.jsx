import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminHeader from "../components/layout/AdminHeader";
import CoordinatorRequests from "../components/coordinator/CoordinatorRequests";
import { getBookings } from "../api/bookings";
import "../styles/customerDashboard.css";

export default function AdminNotifications() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getBookings().then(setBookings).catch((e) => setError(e.message));
  }, []);

  const list = bookings?.filter((booking) => booking.status === "pending");

  return (
    <>
      <AdminHeader />
      <div className="cd">
        <main>
          <h1>Notifications</h1>
          {error && <p role="alert">{error}</p>}
          <CoordinatorRequests />
          <p className="cd-muted">Booking requests waiting for review.</p>
          {list?.length === 0 && <p className="cd-muted">No new booking requests.</p>}
          {list?.map((booking) => (
            <Link key={booking.id} to="/admin/bookings" className="cd-card cd-note">
              <span className="cd-badge">pending</span>
              <p>{booking.customer_name} requested {booking.hall_name} on {booking.event_date}.</p>
            </Link>
          ))}
        </main>
      </div>
    </>
  );
}
