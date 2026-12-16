import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";

const loginRoles = [
  { label: "Customer", value: "customer" },
  { label: "Admin", value: "admin" },
  { label: "Coordinator", value: "technician" },
];

function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setMessage(data.message || data.error || "Login failed.");
        return;
      }

      const token = data.token || data.accessToken;

      if (!token) {
        setMessage("Login succeeded but no token was returned.");
        return;
      }

      localStorage.setItem("token", token);

      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      navigate(
        role === "admin"
          ? "/dashboard"
          : role === "technician"
            ? "/coordinator-dashboard"
            : "/book-hall",
        { replace: true }
      );
    } catch {
      setMessage("Cannot reach the server. Is the backend running?");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page hallmate-login">

      <div className="login-circle login-circle-left"></div>
      <div className="login-circle login-circle-right"></div>

      {/* Decorative hall */}
      <div className="hall-decoration">
        <svg viewBox="0 0 220 170" fill="none">
          <path d="M10 65 L110 12 L210 65" stroke="#344777" strokeWidth="5"/>
          <path d="M25 67 H195 V145 H25 Z" stroke="#344777" strokeWidth="5"/>
          <path d="M42 68 V145 M78 68 V145 M142 68 V145 M178 68 V145"
            stroke="#344777" strokeWidth="7"/>
          <path d="M78 145 V105 Q110 48 142 105 V145"
            stroke="#344777" strokeWidth="5"/>
          <path d="M10 150 H210" stroke="#344777" strokeWidth="5"/>
        </svg>
      </div>

      {/* Decorative calendar */}
      <div className="calendar-decoration">
        <svg viewBox="0 0 100 100" fill="none">
          <g transform="rotate(-10 50 50)">
            <rect x="15" y="20" width="65" height="60" rx="7"
              stroke="#455985" strokeWidth="4"/>
            <path d="M30 10 V30 M65 10 V30 M15 40 H80"
              stroke="#455985" strokeWidth="4"/>
            <path d="M30 52 H40 M50 52 H60 M30 65 H40"
              stroke="#455985" strokeWidth="4"/>
          </g>
          <circle cx="77" cy="76" r="16" fill="#0b1735"
            stroke="#455985" strokeWidth="3"/>
          <path d="M77 67 V77 L84 81"
            stroke="#455985" strokeWidth="3"/>
        </svg>
      </div>

      <div className="login-main">

        {/* Main HallMate logo */}
        <div className="login-brand">
          <svg viewBox="0 0 50 50" fill="none">
            <path d="M8 18 L25 8 L42 18 H8Z"
              stroke="#F5BD43" strokeWidth="3"/>
            <path d="M12 20 V37 M20 20 V37 M30 20 V37 M38 20 V37"
              stroke="#F5BD43" strokeWidth="3"/>
            <path d="M7 39 H43 M5 44 H45"
              stroke="#F5BD43" strokeWidth="3"/>
          </svg>

          <h1>Hall<span>Mate</span></h1>
          <p>Log in to book halls and manage events</p>
        </div>

        {/* Existing shared AuthCard component */}
        <AuthCard>
          <h2 className="welcome-heading">Welcome back</h2>

          <div className="role-selector">
            {loginRoles.map((item) => (
              <button
                type="button"
                key={item.value}
                className={role === item.value ? "role active" : "role"}
                onClick={() => setRole(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin}>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={255}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                maxLength={72}
                autoComplete="current-password"
                required
              />
            </div>

            {message && (
              <p className="login-message">{message}</p>
            )}

            <button
              type="submit"
              className="primary-button"
              disabled={submitting}
            >
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="auth-footer">
            New here? <Link to="/register">Create an account</Link>
          </div>
        </AuthCard>

      </div>
    </div>
  );
}

export default Login;