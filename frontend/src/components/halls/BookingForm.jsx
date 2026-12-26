import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import HallVenue from "../venues/HallVenue";
import { createBooking } from "../../api/bookings";
import { getServices } from "../../api/services";

const money = (value) => `NPR ${Number(value).toLocaleString("en-IN")}`;
const to12 = (value) => {
  const [hour, minute] = value.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
};

export default function BookingForm({ hall }) {
  const navigate = useNavigate();
  const [guests, setGuests] = useState("");
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [available, setAvailable] = useState([]);

  useEffect(() => {
    getServices().then(setAvailable).catch((e) => setError(e.message));
  }, []);

  const lines = [["Hall rental", Number(hall.price_per_day)]];
  available.filter((service) => services.includes(service.code)).forEach((service) => {
    const price = Number(service.price);
    lines.push(service.per_guest
      ? [`${service.name} ${Number(guests)} x ${price}`, price * Number(guests)]
      : [service.name, price]);
  });
  const total = lines.reduce((sum, [, value]) => sum + value, 0);

  async function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    setSending(true);
    setError("");
    try {
      await createBooking({
        hall_id: hall.id,
        event_type: data.get("event_type"),
        event_date: data.get("event_date"),
        time_slot: `${to12(data.get("start"))} - ${to12(data.get("end"))}`,
        guests,
        services,
      });
      navigate("/my-bookings");
    } catch (e) {
      setError(e.message);
      setSending(false);
    }
  }

  const toggle = (key) =>
    setServices((list) => (list.includes(key) ? list.filter((item) => item !== key) : [...list, key]));

  return (
    <form className="cd-card bh-form" onSubmit={handleSubmit}>
      <h1>Book {hall.name}</h1>
      <p className="cd-muted">{hall.location}, up to {hall.capacity} guests, {money(hall.price_per_day)} per day</p>
      <HallVenue hallId={hall.id} />
      <div className="bh-fields">
        <label>Event type
          <select name="event_type">
            {["Wedding reception", "Birthday", "Corporate event", "Other"].map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
        <label>Date<input name="event_date" type="date" min={new Date().toLocaleDateString("en-CA")} required /></label>
        <label>Start time<input name="start" type="time" required /></label>
        <label>End time<input name="end" type="time" required /></label>
        <label>Guests
          <input type="number" min="1" max={hall.capacity} value={guests} onChange={(e) => setGuests(e.target.value)} required />
        </label>
      </div>

      <h2>Additional services</h2>
      {available.map((service) => (
        <label className="bh-service" key={service.id}>
          <input type="checkbox" checked={services.includes(service.code)} onChange={() => toggle(service.code)} />
          <span>{service.name}{service.per_guest && " (per plate)"}</span>
          <strong>{money(service.price)}</strong>
        </label>
      ))}

      <dl className="bh-bill">
        {lines.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{money(value)}</dd></div>)}
        <div className="mb-total"><dt>Total</dt><dd>{money(total)}</dd></div>
      </dl>

      {error && <p role="alert">{error}</p>}
      <div className="bh-actions">
        <button type="button" onClick={() => navigate("/book-hall")}>Cancel</button>
        <button className="bh-primary" disabled={sending}>Send booking request</button>
      </div>
    </form>
  );
}