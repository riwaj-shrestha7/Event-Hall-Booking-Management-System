import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CustomerHeader from "../components/layout/CustomerHeader";
import { getSaved, unsaveHall } from "../api/saved";
import { hallPhoto } from "../utils/urls";
import "../styles/customerDashboard.css";

export default function Saved() {
  const [halls, setHalls] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getSaved().then(setHalls).catch((e) => setError(e.message));
  }, []);

  async function remove(id) {
    try {
      await unsaveHall(id);
      setHalls((list) => list.filter((hall) => hall.id !== id));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="cd">
      <CustomerHeader onError={setError} />
      <main>
        <h1>Saved halls</h1>
        {error && <p role="alert">{error}</p>}
        {halls?.length === 0 && (
          <p className="cd-muted">
            Nothing saved yet. Press Save on a hall on your <Link to="/dashboard">dashboard</Link>.
          </p>
        )}
        <div className="cd-halls">
          {halls?.map((hall) => (
            <article className="cd-card" key={hall.id}>
              <img src={hallPhoto(hall)} alt={hall.name} />
              <h3>{hall.name}</h3>
              <p className="cd-muted">{hall.location}, up to {hall.capacity} guests</p>
              <Link className="cd-button" to={`/book-hall?hall=${hall.id}`}>Book Now</Link>
              <button type="button" className="cd-save" onClick={() => remove(hall.id)}>Remove</button>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
