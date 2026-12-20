import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setMessage(data.message || data.error || "Login failed.");
        return;
      }

      const token = data.token || data.accessToken;
      const user = data.user;

      if (!token) {
        setMessage("Login succeeded but no token was returned.");
        return;
      }

      const role = String(user?.role || data.role || "").toLowerCase().trim();
      const destinationByRole = {
        admin: "/dashboard",
        technician: "/coordinator-dashboard",
        coordinator: "/coordinator-dashboard",
        customer: "/book-hall",
      };
      const destination = destinationByRole[role];

      if (!destination) {
        setMessage(
          role
            ? "Your account has an unrecognized role."
            : "User role was not returned by the server."
        );
        return;
      }

      localStorage.setItem("token", token);
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      navigate(destination, { replace: true });
    } catch {
      setMessage("Cannot reach the server. Is the backend running?");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page hallmate-login">
      <div className="login-decoration login-decoration-left" aria-hidden="true" />
      <div className="login-decoration login-decoration-right" aria-hidden="true" />
      <div className="login-hall" aria-hidden="true">
        <svg viewBox="0 0 220 170" fill="none">
          <g stroke="currentColor" strokeWidth="5">
            <path d="M10 55 L110 5 L210 55" />
            <path d="M25 57 H195 V135 H25 Z" />
            <path d="M42 58 V135 M78 58 V135 M142 58 V135 M178 58 V135" strokeWidth="7" />
            <path d="M78 135 V95 Q110 38 142 95 V135" />
            <path d="M10 140 H210" />
          </g>
        </svg>
      </div>
      <div className="login-people" aria-hidden="true">
        <svg viewBox="0 0 260 190" fill="currentColor">
          <path d="M37 18c-8 0-13 7-13 16l2 14c1 6 5 10 10 12l-2 12c-12 3-20 11-22 23L3 171h55l-8-76c-1-8-7-15-16-19l-2-14c6-3 9-9 9-16 0-18-2-28-14-28Z" />
          <path d="M96 45c-8 0-13 7-13 16l2 12c1 6 5 10 10 12l-2 11c-10 3-17 10-19 20l-7 55h53l-7-55c-2-10-9-17-19-20l-2-11c6-3 9-8 9-14 0-16-2-26-14-26Z" />
          <path d="M155 51c-8 0-13 7-13 16l2 11c1 6 5 10 10 12l-2 11c-10 3-17 10-19 20l-7 50h53l-7-50c-2-10-9-17-19-20l-2-11c6-3 9-8 9-14 0-15-2-25-14-25Z" />
          <path d="M209 91c-6 0-9 5-9 12l1 9c1 4 4 7 8 8l-1 8c-7 2-12 7-14 14l-5 37h39l-5-37c-2-7-7-12-14-14l-1-8c4-2 6-6 6-10 0-12-1-19-5-19Z" />
        </svg>
      </div>
      <div className="login-calendar" aria-hidden="true">
        <svg viewBox="0 0 100 100" fill="none">
          <g transform="rotate(-8 50 50)" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <rect x="17" y="18" width="62" height="57" rx="7" />
            <path d="M31 11 V27 M65 11 V27 M17 37 H79 M31 48 H39 M49 48 H57 M31 60 H39" />
            <circle cx="74" cy="73" r="17" fill="#10234c" />
            <path d="M74 63 V73 L81 77" />
          </g>
        </svg>
      </div>

      <main className="simple-login">
        <div className="simple-login-brand" aria-label="HallMate">
          <svg viewBox="0 0 50 50" fill="none" aria-hidden="true">
            <path d="M8 18 L25 8 L42 18 H8Z" stroke="currentColor" strokeWidth="3" />
            <path d="M12 20 V37 M20 20 V37 M30 20 V37 M38 20 V37" stroke="currentColor" strokeWidth="3" />
            <path d="M7 39 H43 M5 44 H45" stroke="currentColor" strokeWidth="3" />
          </svg>
          <div>
            <span>Hall<span>Mate</span></span>
            <p>Log in to book halls and manage events</p>
          </div>
        </div>

        <AuthCard>
          <h2 className="welcome-heading">Welcome back</h2>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <div className="login-input">
                <span className="login-input-icon" aria-hidden="true">
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path d="M2.5 4.5h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Zm7.5 5.2 6.2-3.7H3.8L10 9.7Z" />
                  </svg>
                </span>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  maxLength={255}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-wrapper">
                <span className="login-input-icon" aria-hidden="true">
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path d="M6 8V6a4 4 0 1 1 8 0v2h1a1 1 0 0 1 1 1v7H4V9a1 1 0 0 1 1-1h1Zm2 0h4V6a2 2 0 1 0-4 0v2Zm2 3a1.2 1.2 0 0 0-.6 2.24V15h1.2v-1.76A1.2 1.2 0 0 0 10 11Z" />
                  </svg>
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  maxLength={72}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    {showPassword ? (
                      <>
                        <path d="M2 10s2.8-5 8-5 8 5 8 5-2.8 5-8 5-8-5-8-5Z" />
                        <circle cx="10" cy="10" r="2.2" />
                      </>
                    ) : (
                      <>
                        <path d="m3 3 14 14M8.6 5.2A8.8 8.8 0 0 1 10 5c5.2 0 8 5 8 5a12 12 0 0 1-2.2 2.7M6 6.2C3.4 7.5 2 10 2 10s2.8 5 8 5c.8 0 1.5-.1 2.2-.3" />
                        <path d="M8.6 8.6a2 2 0 0 0 2.8 2.8" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
            </div>

            {message && (
              <p className="login-message" role="alert">{message}</p>
            )}

            <button type="submit" className="primary-button" disabled={submitting}>
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="auth-footer">
            New here? <Link to="/register">Create an account</Link>
          </div>
        </AuthCard>
      </main>
    </div>
  );
}

export default Login;
