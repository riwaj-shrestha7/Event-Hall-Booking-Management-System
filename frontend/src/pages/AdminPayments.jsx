import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminHeader from "../components/layout/AdminHeader";
import { getBookings } from "../api/bookings";
import "../styles/customerDashboard.css";

export default function AdminPayments() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getBookings().then(setBookings).catch((e) => setError(e.message));
  }, []);

  const list = bookings?.filter((booking) => booking.status === "approved");
  const total = list?.reduce((sum, booking) => sum + Number(booking.total || 0), 0) || 0;
  const money = (value) => `NPR ${Number(value || 0).toLocaleString("en-IN")}`;

  return (
    <>
      <AdminHeader />
      <div className="cd">
        <main>
          <h1>Payment</h1>
          {error && <p role="alert">{error}</p>}
          <p className="cd-muted">Amounts due for approved bookings: {money(total)}</p>
          {list?.length === 0 && <p className="cd-muted">No approved bookings yet.</p>}
          {list?.map((booking) => (
            <Link key={booking.id} to="/admin/bookings" className="cd-card cd-note">
              <strong>#BK-{booking.id}, {booking.customer_name}</strong>
              <span>{booking.hall_name}, {booking.event_date}</span>
              <strong>{money(booking.total)}</strong>
            </Link>
          ))}
        </main>
      </div>
    </>
  );
}
