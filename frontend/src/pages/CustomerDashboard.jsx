import { useEffect, useState } from "react";
import SaveButton from "../components/halls/SaveButton";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getHalls } from "../api/halls";
import { getBookings } from "../api/bookings";
import { hallPhoto } from "../utils/urls";
import CustomerHeader from "../components/layout/CustomerHeader";
import "../styles/customerDashboard.css";


export default function CustomerDashboard() {
  const { user } = useAuth();
  const [halls, setHalls] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getHalls("?activeOnly=true"), getBookings()])
      .then(([hallList, bookingList]) => {
        setHalls(hallList);
        setBookings(bookingList);
      })
      .catch((e) => setError(e.message));
  }, []);

  const today = new Date().toLocaleDateString("en-CA");
  const upcoming = bookings.filter((b) => b.event_date >= today && b.status !== "rejected");
  const next = upcoming[0];
  const total = bookings
    .filter((b) => b.status === "approved")
    .reduce((sum, b) => sum + Number(halls.find((h) => h.id === b.hall_id)?.price_per_day || 0), 0);
  const stats = [
    ["My Bookings", bookings.length],
    ["Upcoming Events", upcoming.length],
    ["Approved Total", `NPR ${total.toLocaleString("en-IN")}`],
  ];

  return (
    <div className="cd">
      <CustomerHeader onError={setError} />

      <main>
        <h1>Welcome back, {user.name.split(" ")[0]}!</h1>
        <p className="cd-muted">Find and book the perfect hall for your special events.</p>
        {error && <p role="alert">{error}</p>}

        <div className="cd-stats">
          {stats.map(([label, value]) => (
            <div className="cd-card" key={label}>
              <strong>{value}</strong>
              <span className="cd-muted">{label}</span>
            </div>
          ))}
        </div>

        <div className="cd-columns">
          <div>
            <section className="cd-card">
              <div className="cd-title">
                <h2>Available Halls</h2>
                <Link to="/halls">View All →</Link>
              </div>
              {halls.length === 0 && <p className="cd-muted">No halls to show yet.</p>}
              <div className="cd-halls">
                {halls.slice(0, 3).map((hall) => (
                  <article key={hall.id}>
                    <img src={hallPhoto(hall)} alt={hall.name} />
                    <h3>{hall.name}</h3>
                    <p className="cd-muted">{hall.location}</p>
                    <p className="cd-muted">Up to {hall.capacity} guests</p>
                    <Link className="cd-button" to={`/book-hall?hall=${hall.id}`}>Book Now</Link>
                    <SaveButton hallId={hall.id} />
                  </article>
                ))}
              </div>
            </section>
            <section className="cd-card cd-banner">
              <div>
                <h2>Plan Your Next Event with HallMate</h2>
                <p className="cd-muted">Book your dream hall easily and hassle-free.</p>
              </div>
              <Link className="cd-button cd-solid" to="/book-hall">Book Now →</Link>
            </section>
          </div>

          <aside>
            <section className="cd-card">
              <div className="cd-title">
                <h2>Your Booking Status</h2>
                {next && <span className={`cd-badge ${next.status}`}>{next.status}</span>}
              </div>
              {next ? (
                <>
                  <div className="cd-next">
                    <img src={hallPhoto(halls.find((h) => h.id === next.hall_id))} alt="" />
                    <div>
                      <h3>{next.hall_name}</h3>
                      <p className="cd-muted">{next.event_date}</p>
                      <p className="cd-muted">{next.time_slot}</p>
                    </div>
                  </div>
                  <Link className="cd-button" to="/my-bookings">View Details →</Link>
                </>
              ) : (
                <p className="cd-muted">You have no upcoming booking.</p>
              )}
            </section>
            <section className="cd-card">
              <h2>Quick Info</h2>
              <h3>Need Help?</h3>
              <p className="cd-muted">Contact the hall administrator.</p>
              <h3>Cancel a booking</h3>
              <p className="cd-muted">Delete it from My Bookings.</p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}