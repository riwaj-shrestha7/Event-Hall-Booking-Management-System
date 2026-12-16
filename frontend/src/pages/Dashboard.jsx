import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import CustomerBooking from "./CustomerBooking";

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

function AdminDashboard({ user, onLogout }) {
  const date = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const initials = (user?.name || "Admin")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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

      <header className="admin-header">
        <a className="admin-brand" href="/dashboard" aria-label="HallMate dashboard">
          <span className="admin-brand-icon" aria-hidden="true">⌂</span>
          <span>Hall<span className="admin-brand-accent">Mate</span></span>
        </a>
        <nav className="admin-navigation" aria-label="Admin navigation">
          <a className="admin-navigation-active" href="/dashboard" aria-current="page">Dashboard</a>
          <span>Requests</span>
          <NavLink to="/hall-management">Halls</NavLink>
          <span>Technicians</span>
          <span>Reports</span>
        </nav>
        <button
          className="admin-avatar"
          type="button"
          onClick={onLogout}
          aria-label={`Log out ${user?.name || "admin"}`}
          title="Log out"
        >
          {initials}
        </button>
      </header>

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

function Dashboard({ initialView = "dashboard" }) {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_BASE_URL = import.meta.env.VITE_API_URL || "";

  // Fetch authenticated user information
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load user information.");
        }

        const data = await response.json();
        const currentUser = data.user || data;

        if (currentUser.role === "technician") {
          navigate("/coordinator-dashboard", { replace: true });
          return;
        }

        setUser(currentUser);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  // Format account creation date
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // Format account creation time
  const formatTime = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
        <style>{`
          .dashboard-loading {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 15px;
            background: #0b1429;
            color: #fff;
            font-family: Arial, sans-serif;
          }
          .loading-spinner {
            width: 40px;
            height: 40px;
            border: 4px solid #263957;
            border-top-color: #f5bd43;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  const userName =
    user?.name ||
    user?.fullName ||
    user?.username ||
    user?.email ||
    "User";

  const userRole =
    user?.role === "student"
      ? "Customer"
      : user?.role === "teacher" || user?.role === "technician"
        ? "Coordinator"
        : user?.role || "Not available";

  const createdAt = user?.created_at || user?.createdAt;

  if (user?.role?.toLowerCase() === "admin") {
    return <AdminDashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <div className="dashboard-page">

      <style>{`

        * {
          box-sizing: border-box;
        }

        .dashboard-page {
          --gold: #f5bd43;
          --navy: #0b1429;
          --blue: #347ff0;
          min-height: 100vh;
          display: flex;
          background:
            radial-gradient(circle at 85% 10%, #1b2c50, transparent 27%),
            radial-gradient(circle at 5% 90%, #17294a, transparent 25%),
            var(--navy);
          color: white;
          font-family: Arial, Helvetica, sans-serif;
        }

        /* SIDEBAR */

        .dashboard-sidebar {
          width: 250px;
          min-width: 250px;
          min-height: 100vh;
          padding: 28px 18px;
          display: flex;
          flex-direction: column;
          background: #091327;
          border-right: 1px solid #263957;
        }

        .dashboard-logo {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 5px 8px 30px;
          border-bottom: 1px solid #263957;
        }

        .logo-icon {
          width: 43px;
          height: 43px;
          border-radius: 12px;
          background: var(--gold);
          color: #101a30;
          display: grid;
          place-items: center;
          font-size: 27px;
        }

        .dashboard-logo h2 {
          font-size: 23px;
          margin: 0;
        }

        .dashboard-logo h2 span {
          color: var(--gold);
        }

        .sidebar-menu {
          padding-top: 30px;
        }

        .sidebar-label {
          color: #7587a8;
          font-size: 11px;
          letter-spacing: 1.5px;
          font-weight: bold;
          padding-left: 13px;
          margin-bottom: 17px;
        }

        .sidebar-link {
          width: 100%;
          min-height: 48px;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 14px;
          margin-bottom: 9px;
          color: #bdc9df;
          text-decoration: none;
          font-size: 14px;
          border: 1px solid transparent;
          border-radius: 12px;
          background: transparent;
          cursor: pointer;
          transition: 0.25s;
        }

        .sidebar-link:hover {
          background: #172a4b;
          color: white;
        }

        .sidebar-link-disabled {
          cursor: not-allowed;
          opacity: .55;
        }

        .sidebar-link-disabled:hover {
          background: transparent;
          color: #bdc9df;
        }

        .sidebar-link.active {
          background: linear-gradient(110deg, #1e5ec0, #173c7c);
          border-color: #367ce4;
          color: white;
        }

        .sidebar-icon {
          width: 23px;
          text-align: center;
          font-size: 21px;
          color: #8fb6ff;
        }

        .sidebar-bottom {
          margin-top: auto;
          padding-top: 25px;
          border-top: 1px solid #263957;
        }

        .logout-button {
          font-family: inherit;
          text-align: left;
        }

        .logout-button:hover {
          background: rgba(255, 90, 90, 0.12);
          color: #ff9b9b;
        }

        /* MAIN CONTENT */

        .dashboard-main {
          flex: 1;
          min-width: 0;
        }

        .dashboard-topbar {
          min-height: 80px;
          padding: 15px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #263957;
          background: rgba(13, 25, 48, 0.55);
        }

        .topbar-subtitle {
          font-size: 12px;
          color: #91a9d1;
          letter-spacing: 1.3px;
        }

        .topbar-user {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 14px;
          font-weight: 600;
        }

        .user-avatar {
          width: 39px;
          height: 39px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--gold);
          color: #101a30;
          font-size: 17px;
          font-weight: bold;
        }

        .dashboard-content {
          max-width: 1450px;
          margin: auto;
          padding: 35px 40px;
        }

        /* WELCOME SECTION */

        .dashboard-welcome {
          min-height: 205px;
          padding: 35px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          border: 1px solid #304a75;
          border-radius: 20px;
          background:
            radial-gradient(circle at 85% 40%, rgba(52,127,240,.2), transparent 35%),
            linear-gradient(120deg, #172b4d, #101e38);
          box-shadow: 0 10px 30px rgba(0,0,0,.18);
        }

        .welcome-small {
          color: var(--gold);
          font-size: 11px;
          letter-spacing: 1.8px;
          font-weight: bold;
        }

        .dashboard-welcome h1 {
          font-size: 32px;
          margin: 12px 0;
        }

        .welcome-description {
          color: #bdcce5;
          font-size: 14px;
          line-height: 1.7;
          max-width: 570px;
        }

        .book-hall-cta {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin-top: 20px;
          padding: 12px 18px;
          border: 1px solid #f5bd43;
          border-radius: 9px;
          background: #f5bd43;
          color: #101a30;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          transition: background .2s, transform .2s;
        }

        .book-hall-cta:hover {
          background: #ffd064;
          transform: translateY(-1px);
        }

        .welcome-decoration {
          width: 120px;
          color: rgba(245,189,67,.55);
          font-size: 100px;
          text-align: center;
        }

        /* SECTION HEADING */

        .section-heading {
          margin: 38px 0 20px;
        }

        .section-heading h2,
        .account-section h2 {
          font-size: 21px;
          margin: 0 0 7px;
        }

        .section-heading p,
        .account-section p {
          color: #aabbd6;
          font-size: 13px;
        }

        /* INFORMATION CARDS */

        .information-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .information-card {
          min-height: 145px;
          display: flex;
          align-items: center;
          gap: 19px;
          padding: 25px;
          border: 1px solid #2a4166;
          border-radius: 17px;
          background: linear-gradient(145deg, #182947, #111e36);
          box-shadow: 0 7px 20px rgba(0,0,0,.18);
          transition: .25s;
        }

        .information-card:hover {
          transform: translateY(-4px);
          border-color: #547bb7;
        }

        .information-icon {
          width: 58px;
          height: 58px;
          min-width: 58px;
          border-radius: 15px;
          display: grid;
          place-items: center;
          font-size: 27px;
        }

        .orange-icon {
          color: #f5bd43;
          background: rgba(245,189,67,.14);
        }

        .blue-icon {
          color: #65a4ff;
          background: rgba(52,127,240,.16);
        }

        .purple-icon {
          color: #b69bff;
          background: rgba(155,115,255,.15);
        }

        .green-icon {
          color: #49d8b2;
          background: rgba(50,204,161,.13);
        }

        .information-details {
          min-width: 0;
        }

        .information-details p {
          font-size: 13px;
          color: #aebfdb;
          margin: 0 0 8px;
        }

        .information-details h3 {
          font-size: 18px;
          color: white;
          margin: 0 0 8px;
          overflow-wrap: anywhere;
        }

        .information-details span {
          font-size: 11px;
          color: #8297b9;
        }

        /* ACCOUNT DETAILS */

        .account-section {
          margin-top: 35px;
          padding: 27px;
          border: 1px solid #2a4166;
          border-radius: 18px;
          background: linear-gradient(145deg, #172743, #111e36);
          box-shadow: 0 8px 22px rgba(0,0,0,.15);
        }

        .account-section h2 {
          margin-bottom: 8px;
        }

        .account-details {
          display: flex;
          flex-direction: column;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 17px 5px;
          border-bottom: 1px solid #293c5a;
          font-size: 14px;
        }

        .detail-row:last-child {
          border-bottom: none;
        }

        .detail-row span {
          color: #aabbd6;
        }

        .detail-row strong {
          color: white;
          text-align: right;
          overflow-wrap: anywhere;
        }

        /* FOOTER */

        .dashboard-footer {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          margin-top: 35px;
          padding: 20px 0;
          border-top: 1px solid #263957;
          color: #8295b5;
          font-size: 12px;
        }

        .dashboard-footer p {
          margin: 0;
        }

        .dashboard-error {
          margin-bottom: 20px;
          padding: 14px;
          color: #ffb5b5;
          background: rgba(255,70,70,.1);
          border: 1px solid rgba(255,100,100,.35);
          border-radius: 10px;
          font-size: 14px;
        }

        /* RESPONSIVE DESIGN */

        @media (max-width: 1000px) {
          .dashboard-sidebar {
            width: 210px;
            min-width: 210px;
          }

          .dashboard-content {
            padding: 30px 25px;
          }

          .dashboard-topbar {
            padding: 15px 25px;
          }
        }

        @media (max-width: 650px) {
          .dashboard-page {
            flex-direction: column;
          }

          .dashboard-sidebar {
            width: 100%;
            min-width: 0;
            min-height: auto;
            padding: 12px 15px;
            border-right: none;
            border-bottom: 1px solid #263957;
          }

          .dashboard-logo {
            padding: 5px 5px 12px;
            border-bottom: none;
          }

          .dashboard-logo h2 {
            font-size: 20px;
          }

          .sidebar-menu {
            display: flex;
            align-items: center;
            gap: 5px;
            padding-top: 8px;
            overflow-x: auto;
          }

          .sidebar-label {
            display: none;
          }

          .sidebar-link {
            width: auto;
            min-width: max-content;
            min-height: 42px;
            margin: 0;
            padding: 9px 12px;
            font-size: 12px;
            gap: 7px;
          }

          .sidebar-bottom {
            display: none;
          }

          .dashboard-topbar {
            min-height: 60px;
            padding: 12px 18px;
          }

          .dashboard-content {
            padding: 22px 15px;
          }

          .dashboard-welcome {
            min-height: 165px;
            padding: 25px 22px;
          }

          .dashboard-welcome h1 {
            font-size: 24px;
          }

          .welcome-description {
            font-size: 12px;
          }

          .welcome-decoration {
            display: none;
          }

          .information-grid {
            grid-template-columns: 1fr;
            gap: 13px;
          }

          .information-card {
            min-height: 115px;
            padding: 18px;
          }

          .information-icon {
            width: 49px;
            height: 49px;
            min-width: 49px;
          }

          .account-section {
            padding: 20px 16px;
          }

          .detail-row {
            align-items: flex-start;
            font-size: 12px;
          }

          .dashboard-footer {
            flex-direction: column;
          }
        }

      `}</style>

      {/* SIDEBAR */}

      <aside className="dashboard-sidebar">

        <div className="dashboard-logo">
          <div className="logo-icon">⌂</div>
          <h2>Hall<span>Mate</span></h2>
        </div>

        <div className="sidebar-menu">

          <p className="sidebar-label">MENU</p>

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive && initialView === "dashboard"
                ? "sidebar-link active"
                : "sidebar-link"
            }
          >
            <span className="sidebar-icon">⌂</span>
            Dashboard
          </NavLink>

          <NavLink
            to="/book-hall"
            className={({ isActive }) =>
              isActive && initialView === "booking"
                ? "sidebar-link active"
                : "sidebar-link"
            }
          >
            <span className="sidebar-icon">▣</span>
            Book Hall
          </NavLink>

          <span className="sidebar-link sidebar-link-disabled" aria-disabled="true">
            <span className="sidebar-icon">▦</span>
            My Bookings
          </span>

          <span className="sidebar-link sidebar-link-disabled" aria-disabled="true">
            <span className="sidebar-icon">♙</span>
            Profile
          </span>

        </div>

        <div className="sidebar-bottom">

          <button
            className="sidebar-link logout-button"
            onClick={handleLogout}
          >
            <span className="sidebar-icon">⇥</span>
            Logout
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="dashboard-main">

        <header className="dashboard-topbar">

          <p className="topbar-subtitle">
            HALLMATE / {initialView === "booking" ? "BOOK A HALL" : "DASHBOARD"}
          </p>

          <div className="topbar-user">

            <div className="user-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <span>{userName}</span>

          </div>

        </header>

        <section className="dashboard-content">

          {initialView === "booking" ? (
            <CustomerBooking embedded />
          ) : (
            <>
          {/* WELCOME */}

          <div className="dashboard-welcome">

            <div>

              <p className="welcome-small">
                YOUR PERSONAL SPACE
              </p>

              <h1>Welcome to HallMate</h1>

              <p className="welcome-description">
                Hello, {userName}! Welcome to your event
                hall dashboard. Manage your account and
                keep everything organized.
              </p>

              <NavLink className="book-hall-cta" to="/book-hall">
                Book Hall <span aria-hidden="true">→</span>
              </NavLink>

            </div>

            <div className="welcome-decoration">
              ⌂
            </div>

          </div>

          {/* ACCOUNT OVERVIEW */}

          <div className="section-heading">

            <h2>Account Overview</h2>

            <p>
              Here is your account information.
            </p>

          </div>

          {error && (
            <div className="dashboard-error">
              {error}
            </div>
          )}

          {/* FOUR INFORMATION CARDS */}

          <div className="information-grid">

            <div className="information-card">

              <div className="information-icon orange-icon">
                ♙
              </div>

              <div className="information-details">

                <p>User Name</p>

                <h3>{userName}</h3>

                <span>Your account name</span>

              </div>

            </div>

            <div className="information-card">

              <div className="information-icon blue-icon">
                ◈
              </div>

              <div className="information-details">

                <p>User Role</p>

                <h3>{userRole}</h3>

                <span>Your account role</span>

              </div>

            </div>

            <div className="information-card">

              <div className="information-icon purple-icon">
                ▦
              </div>

              <div className="information-details">

                <p>Account Creation Date</p>

                <h3>{formatDate(createdAt)}</h3>

                <span>Registration date</span>

              </div>

            </div>

            <div className="information-card">

              <div className="information-icon green-icon">
                ◷
              </div>

              <div className="information-details">

                <p>Account Creation Time</p>

                <h3>{formatTime(createdAt)}</h3>

                <span>Registration time</span>

              </div>

            </div>

          </div>

          {/* ACCOUNT DETAILS */}

          <section className="account-section">

            <h2>Account Details</h2>

            <p>Your registered account information.</p>

            <div className="account-details">

              <div className="detail-row">
                <span>Full Name</span>
                <strong>{userName}</strong>
              </div>

              <div className="detail-row">
                <span>Email Address</span>
                <strong>{user?.email || "Not available"}</strong>
              </div>

              <div className="detail-row">
                <span>Account Role</span>
                <strong>{userRole}</strong>
              </div>

              <div className="detail-row">
                <span>Member Since</span>
                <strong>{formatDate(createdAt)}</strong>
              </div>

            </div>

          </section>

          {/* FOOTER */}

          <footer className="dashboard-footer">

            <p>
              © {new Date().getFullYear()} HallMate.
              All rights reserved.
            </p>

            <span>
              Making event hall booking easier.
            </span>

          </footer>
            </>
          )}

        </section>

      </main>

    </div>
  );
}

export default Dashboard;
