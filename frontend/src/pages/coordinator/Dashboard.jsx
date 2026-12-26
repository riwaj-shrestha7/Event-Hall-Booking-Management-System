import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useEvents } from "../../hooks/useEvents";
import { getHalls } from "../../api/halls";
import { today, shortDate } from "../../utils/events";

const lakh = (value) => (value / 100000).toFixed(1);

export default function Dashboard() {
  const { events, error } = useEvents();
  const [hallCount, setHallCount] = useState(0);

  useEffect(() => {
    getHalls("?activeOnly=true").then((halls) => setHallCount(halls.length)).catch(() => setHallCount(0));
  }, []);

  const list = events || [];
  const approved = list.filter((b) => b.status === "approved");
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = date.toLocaleDateString("en-CA").slice(0, 7);
    const amount = approved
      .filter((b) => b.event_date.startsWith(key))
      .reduce((sum, b) => sum + Number(b.total || 0), 0);
    return { key, label: date.toLocaleDateString("en-GB", { month: "short" }), amount };
  });
  const current = months[5];
  const max = Math.max(...months.map((m) => m.amount), 1);
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const booked = new Set(
    approved.filter((b) => b.event_date.startsWith(current.key)).map((b) => `${b.hall_id}-${b.event_date}`)
  ).size;
  const stats = [
    [`Revenue (${current.label})`, `NPR ${lakh(current.amount)} lakh`],
    ["Bookings", list.length],
    ["Pending", list.filter((b) => b.status === "pending").length],
    ["Occupancy", `${hallCount ? Math.min(100, Math.round((booked / (hallCount * days)) * 100)) : 0}%`],
  ];
  const upcoming = list.filter((b) => b.event_date >= today()).slice(0, 5);

  return (
    <>
      <div className="cd-title">
        <h1>Dashboard</h1>
        <Link className="cd-button cd-solid" to="/coordinator/venues">Add hall photos and venue details</Link>
      </div>
      <p className="cd-muted">
        {now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="cd-stats">
        {stats.map(([label, value]) => (
          <div className="cd-card" key={label}>
            <span className="cd-muted">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <section className="cd-card">
        <div className="cd-title"><h2>Monthly revenue</h2><span className="cd-muted">NPR lakh</span></div>
        <div className="co-chart">
          {months.map((month, index) => (
            <div key={month.key}>
              <span>{lakh(month.amount)}</span>
              <i className={index === 5 ? "now" : ""} style={{ height: `${(month.amount / max) * 110 + 2}px` }} />
              <span>{month.label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="cd-card co-gap">
        <h2>Upcoming events</h2>
        {upcoming.length === 0 && <p className="cd-muted">No upcoming events.</p>}
        <div className="ab-scroll">
          <table className="ab-table">
            <thead><tr><th>#</th><th>Event</th><th>Hall</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {upcoming.map((b) => (
                <tr key={b.id}>
                  <td>BK-{b.id}</td>
                  <td>{b.event_type || "Event"}</td>
                  <td>{b.hall_name}</td>
                  <td>{shortDate(b.event_date)}</td>
                  <td><span className={`cd-badge ${b.status}`}>{b.status === "approved" ? "confirmed" : "pending"}</span></td>
                  <td><Link to={`/coordinator/events?booking=${b.id}`}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}