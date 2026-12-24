import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { homeFor } from "../../utils/roles";
import { uploadUrl } from "../../utils/urls";

export default function TopBar() {
  const { user } = useAuth();
  return (
    <>
      <nav className="top-bar">
        <NavLink to={homeFor(user.role)}>Home</NavLink>
        {user.role === "customer" && <NavLink to="/my-bookings">My bookings</NavLink>}
        {user.role === "admin" && <NavLink to="/admin/bookings">Bookings</NavLink>}
        {user.role === "admin" && <NavLink to="/admin/hall-images">Hall photos</NavLink>}
        <NavLink to="/profile" className="top-bar-profile">
          {user.avatar_path && <img src={uploadUrl(user.avatar_path)} alt="" />}
          {user.name}
        </NavLink>
      </nav>
      <Outlet />
    </>
  );
}