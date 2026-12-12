
import { Link } from "react-router-dom";

function AuthCard({ children }) {
  return (
    <div className="auth-card">
      <div className="auth-header">
        <Link to="/" className="brand">
          <span className="brand-icon">⌂</span>

          <span>
            Hall<span className="brand-yellow">Mate</span>
          </span>
        </Link>
      </div>

      <div className="auth-content">
        {children}
      </div>
    </div>
  );
}

export default AuthCard;
