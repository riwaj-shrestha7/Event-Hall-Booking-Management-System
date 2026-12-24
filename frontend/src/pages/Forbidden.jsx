import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { homeFor } from "../utils/roles";

export default function Forbidden() {
  const { user } = useAuth();
  return (
    <div className="auth-page">
      <p>
        You do not have permission to view this page. <Link to={homeFor(user?.role)}>Go back</Link>
      </p>
    </div>
  );
}