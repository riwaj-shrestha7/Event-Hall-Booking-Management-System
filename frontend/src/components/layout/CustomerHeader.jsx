import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { uploadUrl } from "../../utils/urls";

export default function CustomerHeader({ onError }) {
  const { user, logout } = useAuth();

  return (
      <header className="cd-header">
        <Link to="/dashboard" className="cd-brand">Hall<span>Mate</span></Link>
        <nav>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/my-bookings">My Bookings</NavLink>
          <NavLink to="/book-hall">Book Hall</NavLink>
          <NavLink to="/saved">Saved</NavLink>
          <NavLink to="/notifications">Notifications</NavLink>
        </nav>
        <details className="cd-user">
          <summary>
            {user.avatar_path && <img src={uploadUrl(user.avatar_path)} alt="" />}
            {user.name}
          </summary>
          <div>
            <Link to="/profile">Profile</Link>
            <button type="button" onClick={() => logout().catch((e) => onError(e.message))}>Log out</button>
          </div>
        </details>
      </header>
  );
}
