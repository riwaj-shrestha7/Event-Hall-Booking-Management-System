
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          Hall<span>Mate</span>
        </Link>

        <div className="navbar-links">
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      </nav>

      <section className="home-hero">
        <h1>Find the Perfect Hall for Your Events</h1>

        <p>
          Discover, compare and book event halls easily with HallMate.
          Make your special occasions memorable.
        </p>

        <div className="home-buttons">
          <Link to="/login" className="primary-button">
            Get Started
          </Link>

          <Link to="/register" className="register-button">
            Create Account
          </Link>
        </div>
      </section>

      <section className="home-features">
        <h2>Why Choose HallMate?</h2>

        <div className="features-grid">
          <div className="card">
            <h3>Easy Booking</h3>
            <p>Book your preferred event hall easily.</p>
          </div>

          <div className="card">
            <h3>Hall Availability</h3>
            <p>Check hall availability before booking.</p>
          </div>

          <div className="card">
            <h3>Manage Events</h3>
            <p>Keep your event booking details organized.</p>
          </div>
        </div>
      </section>

      <footer className="footer">
        © 2026 HallMate. All rights reserved.
      </footer>
    </div>
  );
}

export default Home;
