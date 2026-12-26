import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { uploadUrl } from "../../utils/urls";
import "../../styles/customerDashboard.css";
import "../../styles/adminBookings.css";
import "../../styles/coordinator.css";

export default function CoordinatorLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="cd">
      <header className="cd-header">
        <Link to="/coordinator-dashboard" className="cd-brand">Hall<span>Mate</span></Link>
        <nav>
          <NavLink to="/coordinator-dashboard">Dashboard</NavLink>
          <NavLink to="/coordinator/events">My Events</NavLink>
          <NavLink to="/coordinator/schedule">Schedule</NavLink>
          <NavLink to="/coordinator/venues">Venue proposals</NavLink>
          <NavLink to="/coordinator/notifications">Notifications</NavLink>
        </nav>
        <details className="cd-user">
          <summary>
            {user.avatar_path && <img src={uploadUrl(user.avatar_path)} alt="" />}
            {user.name}
          </summary>
          <div>
            <Link to="/profile">Profile</Link>
            <button type="button" onClick={() => logout().catch((e) => window.alert(e.message))}>Log out</button>
          </div>
        </details>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}