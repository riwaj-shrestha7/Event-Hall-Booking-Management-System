import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// A profile picture is required for everyone except the admin
export default function AvatarRoute() {
  const { user } = useAuth();
  if (user.role !== "admin" && !user.avatar_path) return <Navigate to="/profile" replace />;
  return <Outlet />;
}