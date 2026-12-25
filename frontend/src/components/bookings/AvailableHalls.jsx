import { Link } from "react-router-dom";
import SaveButton from "../halls/SaveButton";
import { hallPhoto } from "../../utils/urls";

export default function AvailableHalls({ halls }) {
  return (
    <section className="cd-card">
      <h2>You have no bookings yet</h2>
      <p className="cd-muted">Choose one of the available halls to make your first booking.</p>
      {halls.length === 0 && <p>No halls are available right now.</p>}
      <div className="cd-halls">
        {halls.map((hall) => (
          <article key={hall.id}>
            <img src={hallPhoto(hall)} alt={hall.name} />
            <h3>{hall.name}</h3>
            <p className="cd-muted">{hall.location}, up to {hall.capacity} guests</p>
            <p>NPR {Number(hall.price_per_day).toLocaleString("en-IN")} per day</p>
            <Link className="cd-button" to={`/book-hall?hall=${hall.id}`}>Book Now</Link>
            <SaveButton hallId={hall.id} />
          </article>
        ))}
      </div>
    </section>
  );
}
