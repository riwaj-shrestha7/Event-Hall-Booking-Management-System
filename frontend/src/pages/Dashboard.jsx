
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

function Dashboard() {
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
        setUser(data.user || data);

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

  const userRole = user?.role || "Not available";

  const createdAt = user?.created_at || user?.createdAt;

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
              isActive
                ? "sidebar-link active"
                : "sidebar-link"
            }
          >
            <span className="sidebar-icon">⌂</span>
            Dashboard
          </NavLink>

          <NavLink
            to="/my-bookings"
            className="sidebar-link"
          >
            <span className="sidebar-icon">▦</span>
            My Bookings
          </NavLink>

          <NavLink
            to="/profile"
            className="sidebar-link"
          >
            <span className="sidebar-icon">♙</span>
            Profile
          </NavLink>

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
            HALLMATE / DASHBOARD
          </p>

          <div className="topbar-user">

            <div className="user-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <span>{userName}</span>

          </div>

        </header>

        <section className="dashboard-content">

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

        </section>

      </main>

    </div>
  );
}

export default Dashboard;
