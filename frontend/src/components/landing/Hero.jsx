import { Link } from "react-router-dom";

function Hero() {
  return (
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
  );
}

export default Hero;