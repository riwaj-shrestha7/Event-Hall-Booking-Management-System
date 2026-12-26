import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import "../../styles/customerDashboard.css";

export default function AdminHeader() {
  const { user, logout } = useAuth();

  return (
    <div className="cd cd-bare">
      <header className="cd-header">
        <Link to="/dashboard" className="cd-brand">Hall<span>Mate</span></Link>
        <nav>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/admin/bookings">Bookings</NavLink>
          <NavLink to="/hall-management">Hall &amp; Services</NavLink>
          <NavLink to="/admin/venues">Proposals</NavLink>
          <NavLink to="/admin/payments">Payment</NavLink>
          <NavLink to="/admin/notifications">Notifications</NavLink>
        </nav>
        <details className="cd-user">
          <summary>{user.name}</summary>
          <div>
            <Link to="/profile">Profile</Link>
            <Link to="/admin/hall-images">Hall photos</Link>
            <button type="button" onClick={() => logout().catch((e) => window.alert(e.message))}>Log out</button>
          </div>
        </details>
      </header>
    </div>
  );
}