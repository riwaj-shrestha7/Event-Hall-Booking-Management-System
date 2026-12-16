import { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const hallPhotos = [
  "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=85",
];

function readUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function CustomerBooking({ view = "book", embedded = false }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(readUser);
  const [halls, setHalls] = useState([]);
  const [selectedHallId, setSelectedHallId] = useState(
    () => localStorage.getItem("hallmate-selected-hall") || ""
  );
  const [loadingHalls, setLoadingHalls] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  });
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedTime, setSelectedTime] = useState("4:00 PM – 8:00 PM");
  const [guests, setGuests] = useState(150);
  const [bookingMessage, setBookingMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    async function loadCustomerPage() {
      try {
        const [userResponse, hallsResponse] = await Promise.all([
          fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("/api/halls?activeOnly=true"),
        ]);

        if (userResponse.status === 401 || userResponse.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }
        if (!userResponse.ok) throw new Error("Unable to verify your account.");
        if (!hallsResponse.ok) throw new Error("Could not load available halls.");

        const userData = await userResponse.json();
        const hallData = await hallsResponse.json();
        const currentUser = userData.user || userData;

        if (currentUser.role !== "customer") {
          navigate(
            currentUser.role === "admin"
              ? "/dashboard"
              : "/coordinator-dashboard",
            { replace: true }
          );
          return;
        }

        const availableHalls = Array.isArray(hallData) ? hallData : [];
        setUser(currentUser);
        setHalls(availableHalls);
        setSelectedHallId(
          (current) =>
            current ||
            localStorage.getItem("hallmate-selected-hall") ||
            String(availableHalls[0]?.id || "")
        );
      } catch (loadError) {
        setError(loadError.message || "Could not load the booking page.");
      } finally {
        setLoadingHalls(false);
      }
    }

    loadCustomerPage();
  }, [navigate]);

  const selectedHall = halls.find((hall) => String(hall.id) === selectedHallId);
  const price = Number(selectedHall?.price ?? selectedHall?.price_per_day ?? 0);
  const maxGuests = Number(selectedHall?.capacity || 500);
  const userName = user?.name || "Customer";

  const calendarDays = useMemo(() => {
    const firstWeekday = calendarMonth.getDay();
    const daysInMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + 1,
      0
    ).getDate();
    const cells = Array.from({ length: firstWeekday }, () => null);
    for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
    while (cells.length < 35) cells.push(null);
    return cells;
  }, [calendarMonth]);

  function dateValue(day) {
    return `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  function isPastDate(day) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(`${dateValue(day)}T00:00:00`) < today;
  }

  function changeMonth(amount) {
    setCalendarMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + amount, 1)
    );
  }

  function handleConfirmBooking() {
    setBookingMessage("");
    setError("");

    if (!selectedHall) {
      setError("Choose a hall before continuing.");
      return;
    }
    if (!selectedDate || new Date(`${selectedDate}T00:00:00`) < new Date(new Date().setHours(0, 0, 0, 0))) {
      setError("Choose a date that is today or later.");
      return;
    }

    setBookingMessage(
      "Booking preview only. Online booking is not connected yet, so nothing was saved."
    );
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  const formattedDate = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Select a date";

  return (
    <div className={`customer-booking${embedded ? " customer-booking-embedded" : ""}`}>
      <style>{`
        .customer-booking {
          --customer-bg: #0c1429;
          --customer-panel: #141f3b;
          --customer-panel-light: #192648;
          --customer-border: #202f52;
          --customer-muted: #9cadd1;
          min-height: 100vh;
          display: flex;
          background: var(--customer-bg);
          color: #f6f7fc;
          font-family: Arial, Helvetica, sans-serif;
        }
        .customer-booking-embedded {
          min-height: 0;
          display: block;
          background: transparent;
        }
        .customer-booking-embedded .customer-sidebar,
        .customer-booking-embedded .customer-topbar {
          display: none;
        }
        .customer-booking-embedded .customer-content {
          max-width: none;
          padding: 0;
        }
        .customer-sidebar {
          width: 166px;
          flex: 0 0 166px;
          min-height: 100vh;
          padding: 16px 10px;
          background: #101a35;
          border-right: 1px solid var(--customer-border);
        }
        .customer-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 3px 4px 20px;
          color: #fff;
          font-size: 19px;
          font-weight: 700;
          text-decoration: none;
        }
        .customer-logo-icon {
          width: 30px;
          height: 30px;
          display: grid;
          place-items: center;
          border-radius: 7px;
          background: #faa719;
          color: #132044;
        }
        .customer-logo span:last-child span { color: #faa719; }
        .customer-nav {
          display: grid;
          gap: 7px;
          margin-top: 16px;
        }
        .customer-nav a, .customer-nav-item, .customer-logout {
          display: flex;
          align-items: center;
          gap: 11px;
          min-height: 37px;
          padding: 0 11px;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: #afbddc;
          font: inherit;
          font-size: 13px;
          text-align: left;
          text-decoration: none;
          cursor: pointer;
        }
        .customer-nav-item {
          color: #7889aa;
          cursor: not-allowed;
          opacity: .6;
        }
        .customer-nav a.active, .customer-nav a:hover, .customer-logout:hover {
          background: #faa719;
          color: #111a31;
          font-weight: 700;
        }
        .customer-nav-icon { width: 17px; font-size: 16px; text-align: center; }
        .customer-logout { width: 100%; margin-top: 16px; }
        .customer-sidebar-promo {
          margin-top: 60px;
          color: #7587b2;
          font-size: 12px;
          line-height: 1.5;
          text-align: center;
        }
        .customer-main { min-width: 0; flex: 1; }
        .customer-topbar {
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 13px;
          padding: 0 24px;
          border-bottom: 1px solid var(--customer-border);
          background: #101a35;
          color: var(--customer-muted);
          font-size: 13px;
        }
        .customer-notification {
          position: relative;
          color: #dce4f7;
          font-size: 20px;
        }
        .customer-notification::after {
          content: "2";
          position: absolute;
          top: -7px;
          right: -8px;
          width: 15px;
          height: 15px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #ed3d51;
          color: #fff;
          font-size: 10px;
        }
        .customer-avatar {
          width: 30px;
          height: 30px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #faa719;
          color: #111a31;
          font-weight: 700;
        }
        .customer-content { max-width: 1320px; margin: 0 auto; padding: 18px; }
        .customer-page-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }
        .customer-page-title h1 { margin: 0 0 3px; font-size: 25px; }
        .customer-page-title p { margin: 0; color: var(--customer-muted); font-size: 13px; }
        .customer-tag {
          padding: 8px 12px;
          border: 1px solid var(--customer-border);
          border-radius: 20px;
          color: #d8e0f3;
          font-size: 12px;
        }
        .customer-hall-banner {
          display: grid;
          grid-template-columns: minmax(180px, 225px) minmax(220px, 1fr) minmax(160px, 205px);
          align-items: center;
          gap: 18px;
          padding: 10px;
          border: 1px solid var(--customer-border);
          border-radius: 14px;
          background: var(--customer-panel);
        }
        .customer-hall-banner img {
          width: 100%;
          height: 126px;
          border-radius: 10px;
          object-fit: cover;
        }
        .customer-hall-info h2 { margin: 0 0 7px; font-size: 19px; }
        .customer-hall-info p { margin: 0 0 8px; color: var(--customer-muted); font-size: 12px; }
        .customer-hall-rating { color: #ffba37 !important; }
        .customer-perks { display: flex; flex-wrap: wrap; gap: 6px; }
        .customer-perks span {
          padding: 6px 8px;
          border-radius: 16px;
          background: var(--customer-panel-light);
          color: #dce4f7;
          font-size: 10px;
        }
        .customer-hall-price {
          padding-left: 16px;
          border-left: 1px solid #29385e;
          text-align: center;
        }
        .customer-hall-price strong { display: block; margin-bottom: 12px; font-size: 18px; }
        .customer-hall-price strong span { color: #ffae1a; }
        .customer-outline-button, .customer-confirm-button {
          border: 1px solid #34466f;
          border-radius: 9px;
          padding: 10px 13px;
          background: #182543;
          color: #f4f6fb;
          font-size: 12px;
          cursor: pointer;
        }
        .customer-confirm-button {
          width: 100%;
          border-color: #faa719;
          background: #faa719;
          color: #111a31;
          font-size: 13px;
          font-weight: 700;
        }
        .customer-booking-grid {
          display: grid;
          grid-template-columns: minmax(225px, 1fr) minmax(250px, 1fr) minmax(230px, .92fr);
          align-items: stretch;
          gap: 10px;
          margin-top: 12px;
        }
        .customer-panel {
          min-width: 0;
          padding: 13px;
          border: 1px solid var(--customer-border);
          border-radius: 13px;
          background: var(--customer-panel);
        }
        .customer-panel-title {
          display: flex;
          align-items: center;
          gap: 9px;
          margin: 0 0 12px;
          font-size: 14px;
        }
        .customer-step {
          width: 21px;
          height: 21px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #faa719;
          color: #111a31;
          font-size: 12px;
          font-weight: 700;
        }
        .customer-month {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 7px;
          color: #e4e9f5;
          font-size: 12px;
          font-weight: 700;
        }
        .customer-month button {
          border: 0;
          background: transparent;
          color: #aab9d8;
          font-size: 19px;
          cursor: pointer;
        }
        .customer-calendar {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
          text-align: center;
        }
        .customer-weekday { padding: 5px 0; color: #aab9d8; font-size: 10px; }
        .customer-day {
          min-height: 27px;
          border: 0;
          border-radius: 50%;
          background: transparent;
          color: #dbe3f4;
          font-size: 11px;
          cursor: pointer;
        }
        .customer-day:hover:not(:disabled), .customer-day.selected {
          background: #faa719;
          color: #111a31;
          font-weight: 700;
        }
        .customer-day:disabled { color: #566483; cursor: not-allowed; }
        .customer-time-slots { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
        .customer-time-slot {
          min-height: 34px;
          border: 1px solid #28375c;
          border-radius: 8px;
          background: #182543;
          color: #dce4f7;
          font-size: 10px;
          cursor: pointer;
        }
        .customer-time-slot.selected {
          border-color: #faa719;
          box-shadow: 0 0 0 1px #faa719;
          color: #fff;
        }
        .customer-guests {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 14px;
          padding-top: 12px;
          border-top: 1px solid #28375c;
          font-size: 12px;
        }
        .customer-guests-control { display: flex; align-items: center; gap: 8px; }
        .customer-guests-control button {
          width: 28px;
          height: 28px;
          border: 1px solid #34466f;
          border-radius: 8px;
          background: #1a284a;
          color: #fff;
          cursor: pointer;
        }
        .customer-guests-control strong {
          min-width: 43px;
          padding: 6px;
          border-radius: 7px;
          background: #101a35;
          text-align: center;
        }
        .customer-guest-max { color: var(--customer-muted); font-size: 10px; }
        .customer-summary-card { margin-bottom: 10px; }
        .customer-summary-hall { display: flex; align-items: center; gap: 9px; margin-bottom: 12px; }
        .customer-summary-hall img { width: 70px; height: 52px; border-radius: 7px; object-fit: cover; }
        .customer-summary-hall strong { display: block; margin-bottom: 4px; font-size: 12px; }
        .customer-summary-hall span { color: var(--customer-muted); font-size: 10px; }
        .customer-summary-line {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          padding: 5px 0;
          color: #c3cee4;
          font-size: 11px;
        }
        .customer-summary-total {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin: 8px 0 11px;
          padding-top: 9px;
          border-top: 1px solid #2b3a5f;
          font-size: 13px;
          font-weight: 700;
        }
        .customer-summary-total strong { color: #ffae1a; font-size: 17px; }
        .customer-benefits { margin-top: 12px; }
        .customer-benefits-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
        .customer-benefits-grid span {
          padding: 10px 6px;
          border-radius: 9px;
          background: var(--customer-panel-light);
          color: #d6def0;
          font-size: 11px;
          text-align: center;
        }
        .customer-alert {
          margin: 10px 0;
          padding: 10px 12px;
          border-radius: 8px;
          background: #164538;
          color: #bbf7d0;
          font-size: 12px;
        }
        .customer-error {
          margin: 10px 0;
          padding: 10px 12px;
          border-radius: 8px;
          background: #4a202d;
          color: #fecaca;
          font-size: 12px;
        }
        .customer-hall-list { display: grid; gap: 10px; margin-top: 12px; }
        .customer-hall-card, .customer-booking-card {
          display: grid;
          grid-template-columns: 160px minmax(0, 1fr) auto;
          align-items: center;
          gap: 14px;
          padding: 10px;
          border: 1px solid var(--customer-border);
          border-radius: 12px;
          background: var(--customer-panel);
        }
        .customer-hall-card img { width: 160px; height: 95px; border-radius: 8px; object-fit: cover; }
        .customer-hall-card h2, .customer-booking-card h2 { margin: 0 0 6px; font-size: 16px; }
        .customer-hall-card p, .customer-booking-card p { margin: 3px 0; color: var(--customer-muted); font-size: 12px; }
        .customer-list-price { font-weight: 700; white-space: nowrap; }
        .customer-list-price span { color: #ffae1a; }
        .customer-status { color: #fbbf24 !important; font-weight: 700; }
        .customer-loading { padding: 50px; color: var(--customer-muted); text-align: center; }
        @media (max-width: 1050px) {
          .customer-booking-grid { grid-template-columns: 1fr 1fr; }
          .customer-summary-panel { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
          .customer-summary-panel > .customer-panel-title { grid-column: 1 / -1; }
        }
        @media (max-width: 740px) {
          .customer-sidebar { width: 62px; flex-basis: 62px; padding: 12px 6px; }
          .customer-logo { justify-content: center; padding: 4px 0 15px; }
          .customer-logo > span:last-child, .customer-nav a span:last-child, .customer-nav-item span:last-child, .customer-logout span:last-child, .customer-sidebar-promo { display: none; }
          .customer-nav a, .customer-logout { justify-content: center; padding: 0; }
          .customer-booking-grid { grid-template-columns: 1fr; }
          .customer-summary-panel { grid-column: auto; display: block; }
          .customer-hall-banner { grid-template-columns: 150px minmax(0, 1fr); }
          .customer-hall-banner > img { height: 105px; }
          .customer-hall-price { grid-column: 1 / -1; padding: 10px 0 0; border-top: 1px solid #29385e; border-left: 0; }
          .customer-hall-price strong { display: inline-block; margin: 0 12px 0 0; }
        }
        @media (max-width: 480px) {
          .customer-content { padding: 12px; }
          .customer-topbar { height: 50px; padding: 0 12px; }
          .customer-page-title h1 { font-size: 21px; }
          .customer-tag { display: none; }
          .customer-hall-banner { grid-template-columns: 1fr; }
          .customer-hall-banner > img { height: 155px; }
          .customer-hall-price { text-align: left; }
          .customer-benefits-grid { grid-template-columns: 1fr 1fr; }
          .customer-hall-card { grid-template-columns: 95px minmax(0, 1fr); }
          .customer-hall-card img { width: 95px; height: 72px; }
          .customer-hall-card .customer-outline-button { grid-column: 1 / -1; }
          .customer-list-price { font-size: 12px; }
        }
      `}</style>

      <aside className="customer-sidebar">
        <NavLink className="customer-logo" to="/book-hall">
          <span className="customer-logo-icon">⌂</span>
          <span>Hall<span>Mate</span></span>
        </NavLink>
        <nav className="customer-nav" aria-label="Customer navigation">
          <NavLink to="/book-hall" className={view === "book" ? "active" : ""}>
            <span className="customer-nav-icon">⌂</span><span>Home</span>
          </NavLink>
          <NavLink to="/halls" className={view === "halls" ? "active" : ""}>
            <span className="customer-nav-icon">▦</span><span>Halls</span>
          </NavLink>
          <NavLink to="/book-hall" className={view === "book" ? "active" : ""}>
            <span className="customer-nav-icon">▣</span><span>Book Hall</span>
          </NavLink>
          <span className="customer-nav-item" aria-disabled="true">
            <span className="customer-nav-icon">▤</span><span>My Bookings</span>
          </span>
          <NavLink to="/dashboard">
            <span className="customer-nav-icon">▦</span><span>Dashboard</span>
          </NavLink>
          <span className="customer-nav-item" aria-disabled="true">
            <span className="customer-nav-icon">♙</span><span>Profile</span>
          </span>
        </nav>
        <button className="customer-logout" type="button" onClick={handleLogout}>
          <span className="customer-nav-icon">⇥</span><span>Logout</span>
        </button>
        <div className="customer-sidebar-promo">Book Your Perfect<br />Event Hall</div>
      </aside>

      <main className="customer-main">
        <header className="customer-topbar">
          <span className="customer-notification" aria-label="Notifications">♧</span>
          <span className="customer-avatar">
            {(userName.match(/\b\w/g) || ["C"]).slice(0, 2).join("").toUpperCase()}
          </span>
          <span>{userName}</span>
        </header>

        <div className="customer-content">
          {view === "halls" ? (
            <>
              <div className="customer-page-title">
                <div><h1>Available halls</h1><p>Choose the right venue for your event.</p></div>
              </div>
              {error && <div className="customer-error" role="alert">{error}</div>}
              {loadingHalls ? <p className="customer-loading">Loading halls...</p> : (
                <div className="customer-hall-list">
                  {halls.map((hall, index) => (
                    <article className="customer-hall-card" key={hall.id}>
                      <img src={hallPhotos[index % hallPhotos.length]} alt={`${hall.name} venue`} />
                      <div>
                        <h2>{hall.name}</h2>
                        <p>{hall.location} · up to {Number(hall.capacity).toLocaleString()} guests</p>
                        <p>{hall.description}</p>
                      </div>
                      <div className="customer-list-price">
                        NPR <span>{Number(hall.price ?? hall.price_per_day).toLocaleString("en-IN")}</span> / day
                        <button className="customer-outline-button" type="button" onClick={() => {
                          localStorage.setItem("hallmate-selected-hall", String(hall.id));
                          setSelectedHallId(String(hall.id));
                          navigate("/book-hall");
                        }}>Book this hall</button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="customer-page-title">
                <div><h1>Book a Hall</h1><p>Choose your hall, date and time to book your event.</p></div>
                <span className="customer-tag">Make your special moments unforgettable ✨</span>
              </div>

              {error && <div className="customer-error" role="alert">{error}</div>}
              {bookingMessage && <div className="customer-alert" role="status">{bookingMessage}</div>}

              {loadingHalls ? (
                <div className="customer-panel customer-loading">Loading available halls...</div>
              ) : (
                <>
                  {selectedHall ? (
                    <section className="customer-hall-banner">
                      <img
                        src={hallPhotos[Math.max(0, halls.findIndex((hall) => String(hall.id) === selectedHallId)) % hallPhotos.length]}
                        alt={`${selectedHall.name} venue`}
                      />
                      <div className="customer-hall-info">
                        <h2>{selectedHall.name}</h2>
                        <p>⌖ {selectedHall.location}</p>
                        <p className="customer-hall-rating">★ 4.8 (120 reviews)</p>
                        <div className="customer-perks">
                          <span>♧ Up to {Number(selectedHall.capacity).toLocaleString()} guests</span>
                          <span>♨ AC Hall</span><span>P Parking</span><span>⌁ Free WiFi</span>
                        </div>
                      </div>
                      <div className="customer-hall-price">
                        <strong>NPR <span>{price.toLocaleString("en-IN")}</span> / day</strong>
                        <button className="customer-outline-button" type="button" onClick={() => navigate("/halls")}>
                          View all halls →
                        </button>
                      </div>
                    </section>
                  ) : (
                    <div className="customer-panel customer-loading">No halls are available right now.</div>
                  )}

                  <div className="customer-booking-grid">
                    <section className="customer-panel">
                      <h2 className="customer-panel-title"><span className="customer-step">1</span>Select date</h2>
                      <div className="customer-month">
                        <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">‹</button>
                        <span>{calendarMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
                        <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">›</button>
                      </div>
                      <div className="customer-calendar">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                          <span className="customer-weekday" key={day}>{day}</span>
                        ))}
                        {calendarDays.map((day, index) => (
                          day ? (
                            <button
                              className={`customer-day${selectedDate === dateValue(day) ? " selected" : ""}`}
                              type="button"
                              key={dateValue(day)}
                              disabled={isPastDate(day)}
                              onClick={() => {
                                setSelectedDate(dateValue(day));
                                setBookingMessage("");
                              }}
                            >
                              {day}
                            </button>
                          ) : <span key={`empty-${index}`} />
                        ))}
                      </div>
                    </section>

                    <section className="customer-panel">
                      <h2 className="customer-panel-title"><span className="customer-step">2</span>Select time</h2>
                      <div className="customer-time-slots">
                        {["8:00 AM – 12:00 PM", "12:00 PM – 4:00 PM", "4:00 PM – 8:00 PM", "8:00 PM – 12:00 AM"].map((time) => (
                          <button
                            key={time}
                            type="button"
                            className={`customer-time-slot${selectedTime === time ? " selected" : ""}`}
                            onClick={() => setSelectedTime(time)}
                          >
                            {time}{selectedTime === time ? "  ✓" : ""}
                          </button>
                        ))}
                      </div>
                      <div className="customer-guests">
                        <strong>♧ Number of guests</strong>
                        <div className="customer-guests-control">
                          <button type="button" onClick={() => setGuests((current) => Math.max(1, current - 10))} aria-label="Decrease guest count">−</button>
                          <strong>{guests}</strong>
                          <button type="button" onClick={() => setGuests((current) => Math.min(maxGuests, current + 10))} aria-label="Increase guest count">+</button>
                        </div>
                        <span className="customer-guest-max">(Max: {maxGuests})</span>
                      </div>
                    </section>

                    <section className="customer-panel customer-summary-panel">
                      <h2 className="customer-panel-title">▣ Booking summary</h2>
                      {selectedHall && (
                        <div className="customer-summary-hall">
                          <img
                            src={hallPhotos[Math.max(0, halls.findIndex((hall) => String(hall.id) === selectedHallId)) % hallPhotos.length]}
                            alt=""
                          />
                          <div><strong>{selectedHall.name}</strong><span>⌖ {selectedHall.location}</span></div>
                        </div>
                      )}
                      <div className="customer-summary-line"><span>▦ Date</span><strong>{formattedDate}</strong></div>
                      <div className="customer-summary-line"><span>◷ Time</span><strong>{selectedTime}</strong></div>
                      <div className="customer-summary-line"><span>♧ Guests</span><strong>{guests}</strong></div>
                      <div className="customer-summary-total"><span>Total price</span><strong>NPR {price.toLocaleString("en-IN")}</strong></div>
                      <button className="customer-confirm-button" type="button" onClick={handleConfirmBooking}>
                        ▣ Confirm booking
                      </button>
                    </section>
                  </div>

                  <section className="customer-panel customer-benefits">
                    <h2 className="customer-panel-title">★ Why choose HallMate?</h2>
                    <div className="customer-benefits-grid">
                      <span>✓ Trusted &amp; Secure</span><span>☏ 24/7 Support</span>
                      <span>⚡ Easy Booking</span><span>♥ Unforgettable Events</span>
                    </div>
                  </section>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default CustomerBooking;
