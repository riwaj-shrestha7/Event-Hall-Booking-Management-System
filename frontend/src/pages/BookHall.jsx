import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CustomerHeader from "../components/layout/CustomerHeader";
import BookingForm from "../components/halls/BookingForm";
import SaveButton from "../components/halls/SaveButton";
import { getHalls } from "../api/halls";
import { hallPhoto } from "../utils/urls";
import "../styles/customerDashboard.css";
import "../styles/bookHall.css";

const EMPTY = { text: "", location: "", capacity: "", price: "" };

export default function BookHall() {
  const [params] = useSearchParams();
  const [halls, setHalls] = useState(null);
  const [filters, setFilters] = useState(EMPTY);
  const [error, setError] = useState("");

  useEffect(() => {
    getHalls("?activeOnly=true").then(setHalls).catch((e) => setError(e.message));
  }, []);

  const selected = halls?.find((hall) => String(hall.id) === params.get("hall"));
  const text = filters.text.trim().toLowerCase();
  const shown = halls?.filter(
    (hall) =>
      `${hall.name} ${hall.location}`.toLowerCase().includes(text) &&
      (!filters.location || hall.location === filters.location) &&
      (!filters.capacity || hall.capacity >= Number(filters.capacity)) &&
      (!filters.price || Number(hall.price_per_day) <= Number(filters.price))
  );
  const set = (key) => (event) => setFilters({ ...filters, [key]: event.target.value });

  return (
    <div className="cd">
      <CustomerHeader onError={setError} />
      <main>
        {error && <p role="alert">{error}</p>}
        {!halls && !error && <p>Loading...</p>}
        {selected ? (
          <BookingForm key={selected.id} hall={selected} />
        ) : (
          <>
            <h1>Find Your Perfect Event Hall</h1>
            <p className="cd-muted">Search and book the best halls for your special events.</p>
            <div className="bh-filters">
              <input aria-label="Search" placeholder="Search by hall name, location..." value={filters.text} onChange={set("text")} />
              <select aria-label="Location" value={filters.location} onChange={set("location")}>
                <option value="">All locations</option>
                {[...new Set(halls?.map((hall) => hall.location))].map((name) => <option key={name}>{name}</option>)}
              </select>
              <select aria-label="Capacity" value={filters.capacity} onChange={set("capacity")}>
                <option value="">Any capacity</option>
                {[50, 100, 200, 400].map((n) => <option key={n} value={n}>{n}+ guests</option>)}
              </select>
              <select aria-label="Price" value={filters.price} onChange={set("price")}>
                <option value="">Any price</option>
                {[25000, 50000, 100000, 300000].map((n) => <option key={n} value={n}>Up to NPR {n.toLocaleString("en-IN")}</option>)}
              </select>
            </div>
            {shown?.length === 0 && <p>No halls match your search.</p>}
            <div className="bh-grid">
              {shown?.map((hall) => (
                <article className="cd-card" key={hall.id}>
                  <img src={hallPhoto(hall)} alt={hall.name} />
                  <h3>{hall.name}</h3>
                  <p className="cd-muted">{hall.location}, {hall.capacity} guests</p>
                  <p>NPR {Number(hall.price_per_day).toLocaleString("en-IN")} per day</p>
                  <Link className="cd-button cd-solid" to={`/book-hall?hall=${hall.id}`}>Book Now</Link>
                  <SaveButton hallId={hall.id} />
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
