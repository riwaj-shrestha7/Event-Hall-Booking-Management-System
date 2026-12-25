import AdminHeader from "../components/layout/AdminHeader";

const monthlyRevenue = [
  { month: "Apr", amount: 7.4 },
  { month: "May", amount: 9.2 },
  { month: "Jun", amount: 6.8 },
  { month: "Jul", amount: 8.5 },
  { month: "Aug", amount: 11.3 },
  { month: "Sep", amount: 12.5 },
];

const todayEvents = [
  { name: "Wedding reception", hall: "Annapurna Grand Hall", time: "11:00 AM – 4:00 PM", technician: "Suman K." },
  { name: "Corporate dinner", hall: "Skyline Terrace", time: "6:00 PM – 10:00 PM", technician: "Binod T." },
];

export default function Dashboard() {
  const date = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="admin-dashboard">
      <style>{`
        .admin-dashboard {
          --admin-bg: #101a30;
          --admin-panel: #151f38;
          --admin-border: #202d49;
          --admin-muted: #91a4c7;
          min-height: 100vh;
          padding: 5px 26px 26px;
          background: var(--admin-bg);
          color: #f3f5fc;
          font-family: Arial, Helvetica, sans-serif;
        }
        .admin-header {
          min-height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          border-bottom: 1px solid var(--admin-border);
        }
        .admin-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: #f3f5fc;
          font-size: 16px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
        }
        .admin-brand-icon {
          width: 27px;
          height: 27px;
          display: grid;
          place-items: center;
          border-radius: 8px;
          background: #faa719;
          color: #101a30;
          font-size: 20px;
        }
        .admin-brand-accent { color: #faa719; }
        .admin-navigation {
          align-self: stretch;
          display: flex;
          align-items: center;
          gap: 22px;
          color: var(--admin-muted);
          font-size: 14px;
          white-space: nowrap;
        }
        .admin-navigation a {
          height: 100%;
          display: inline-flex;
          align-items: center;
          color: inherit;
          text-decoration: none;
        }
        .admin-navigation .admin-navigation-active {
          position: relative;
          color: #f3f5fc;
        }
        .admin-navigation-active::after {
          position: absolute;
          right: 0;
          bottom: 17px;
          left: 0;
          height: 2px;
          background: #faa719;
          content: "";
        }
        .admin-avatar {
          width: 29px;
          height: 29px;
          flex: 0 0 29px;
          display: grid;
          place-items: center;
          border: 0;
          border-radius: 50%;
          background: #faa719;
          color: #101a30;
          font-size: 12px;
          font-weight: 700;
        }
        .admin-content {
          max-width: 1050px;
          margin: 0 auto;
          padding-top: 25px;
        }
        .admin-page-heading { margin-bottom: 15px; }
        .admin-page-heading h1 {
          margin: 0 0 5px;
          font-size: 22px;
        }
        .admin-page-heading p,
        .admin-stat p,
        .admin-panel-heading span,
        .revenue-month,
        .revenue-amount,
        .admin-event p { color: var(--admin-muted); }
        .admin-page-heading p { font-size: 14px; }
        .admin-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 13px;
          margin-bottom: 17px;
        }
        .admin-stat {
          min-height: 75px;
          padding: 16px;
          border: 1px solid var(--admin-border);
          border-radius: 13px;
          background: var(--admin-panel);
        }
        .admin-stat p {
          margin: 0 0 6px;
          font-size: 13px;
        }
        .admin-stat strong { font-size: 19px; }
        .admin-stat .stat-revenue,
        .admin-stat .stat-pending { color: #faa719; }
        .admin-stat .stat-occupancy { color: #2ed5a3; }
        .revenue-panel {
          padding: 17px;
          border: 1px solid var(--admin-border);
          border-radius: 13px;
          background: var(--admin-panel);
        }
        .admin-panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 17px;
        }
        .admin-panel-heading h2,
        .today-events > h2 {
          margin: 0;
          font-size: 15px;
        }
        .admin-panel-heading span { font-size: 12px; }
        .revenue-chart {
          height: 157px;
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 20px;
          padding: 2px 6px 0;
        }
        .revenue-column {
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .revenue-amount {
          height: 19px;
          font-size: 12px;
        }
        .revenue-bar {
          width: min(60px, 72%);
          min-height: 2px;
          margin-top: auto;
          border-radius: 6px 6px 0 0;
          background: #6b89df;
        }
        .revenue-bar-current { background: #faa719; }
        .revenue-month {
          padding-top: 8px;
          font-size: 12px;
        }
        .today-events { margin-top: 19px; }
        .today-events > h2 { margin-bottom: 15px; }
        .event-list {
          display: grid;
          gap: 16px;
        }
        .admin-event {
          min-height: 69px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          padding: 14px 15px;
          border: 1px solid var(--admin-border);
          border-radius: 13px;
          background: var(--admin-panel);
        }
        .admin-event h3 {
          margin: 0 0 5px;
          font-size: 14px;
          font-weight: 600;
        }
        .admin-event p {
          margin: 0;
          font-size: 12px;
        }
        .event-technician {
          padding: 5px 10px;
          border-radius: 7px;
          background: #202e58;
          color: #83a5ff;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }
        @media (max-width: 700px) {
          .admin-dashboard { padding: 5px 16px 20px; }
          .admin-header {
            flex-wrap: wrap;
            gap: 10px;
            padding: 12px 0;
          }
          .admin-navigation {
            order: 1;
            width: 100%;
            height: 36px;
            justify-content: space-between;
            gap: 14px;
            overflow-x: auto;
            font-size: 12px;
          }
          .admin-navigation-active::after { bottom: 0; }
          .admin-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .revenue-chart { gap: 8px; }
          .admin-event { align-items: flex-start; }
        }
        @media (max-width: 380px) {
          .event-technician {
            max-width: 105px;
            white-space: normal;
          }
        }
      `}</style>

      <AdminHeader />

      <section className="admin-content" aria-labelledby="admin-title">
        <div className="admin-page-heading">
          <h1 id="admin-title">Dashboard</h1>
          <p>{date}</p>
        </div>
        <div className="admin-stats" aria-label="Booking overview">
          <article className="admin-stat">
            <p>Revenue (Sep)</p>
            <strong className="stat-revenue">NPR 12.5 lakh</strong>
          </article>
          <article className="admin-stat">
            <p>Bookings</p>
            <strong>38</strong>
          </article>
          <article className="admin-stat">
            <p>Pending</p>
            <strong className="stat-pending">6</strong>
          </article>
          <article className="admin-stat">
            <p>Occupancy</p>
            <strong className="stat-occupancy">72%</strong>
          </article>
        </div>
        <section className="revenue-panel" aria-labelledby="revenue-heading">
          <div className="admin-panel-heading">
            <h2 id="revenue-heading">Monthly revenue</h2>
            <span>NPR lakh</span>
          </div>
          <div className="revenue-chart" role="img" aria-label="Monthly revenue from April to September">
            {monthlyRevenue.map(({ month, amount }) => (
              <div className="revenue-column" key={month}>
                <span className="revenue-amount">{amount}</span>
                <div
                  className={`revenue-bar${month === "Sep" ? " revenue-bar-current" : ""}`}
                  style={{ height: `${(amount / 12.5) * 100}%` }}
                />
                <span className="revenue-month">{month}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="today-events" aria-labelledby="events-heading">
          <h2 id="events-heading">Today’s events</h2>
          <div className="event-list">
            {todayEvents.map((event) => (
              <article className="admin-event" key={event.name}>
                <div>
                  <h3>{event.name} · {event.hall}</h3>
                  <p>{event.time}</p>
                </div>
                <span className="event-technician">Tech: {event.technician}</span>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
