
import { Link } from "react-router-dom";

function TermsAndConditions() {
  return (
    <div className="terms-page">

      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          Hall<span>Mate</span>
        </Link>

        <div className="navbar-links">
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      </nav>

      <div className="terms-container">
        <h1>Terms and Conditions</h1>

        <p>Last updated: December 2026</p>

        <h2>1. Introduction</h2>
        <p>
          Welcome to HallMate. By accessing or using our platform,
          you agree to follow these terms and conditions.
        </p>

        <h2>2. User Accounts</h2>
        <p>
          Users must provide accurate information when creating
          an account and keep their login details secure.
        </p>

        <h2>3. Hall Booking</h2>
        <p>
          Users should check hall availability and provide correct
          booking details before submitting a reservation.
        </p>

        <h2>4. Payments</h2>
        <p>
          Users must follow the payment conditions communicated
          during the booking process.
        </p>

        <h2>5. Cancellation</h2>
        <p>
          Booking cancellation and refund conditions will depend
          on the applicable hall booking policy.
        </p>

        <h2>6. User Responsibilities</h2>
        <p>
          Users must provide genuine information and use HallMate
          responsibly.
        </p>

        <h2>7. Changes to Terms</h2>
        <p>
          HallMate may update these terms when necessary.
          Users should review this page for changes.
        </p>

        <h2>8. Contact</h2>
        <p>
          For questions about these terms, please contact the
          HallMate support team.
        </p>

        <Link to="/" className="primary-button terms-back">
          Back to Home
        </Link>
      </div>

      <footer className="footer">
        © 2026 HallMate. All rights reserved.
      </footer>

    </div>
  );
}

export default TermsAndConditions;
