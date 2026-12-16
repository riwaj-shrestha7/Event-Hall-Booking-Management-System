import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const API_URL = "/api/halls";
const SERVICES_STORAGE_KEY = "hallmate-services";
const hallImages = [
  "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=480&q=80",
  "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=480&q=80",
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=480&q=80",
  "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=480&q=80",
  "https://images.unsplash.com/photo-1519225421980-888cb2d3f0ba?auto=format&fit=crop&w=480&q=80",
];

const exampleServices = [
  { id: "catering", name: "Catering (per plate)", price: 900 },
  { id: "stage-decoration", name: "Stage decoration", price: 15000 },
  { id: "sound-lighting", name: "Sound and lighting", price: 8000 },
];

const emptyForm = {
  name: "",
  location: "",
  capacity: "",
  price: "",
  description: "",
};

async function fetchHalls() {
  const response = await fetch(API_URL);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Could not load halls.");
  }

  return Array.isArray(data) ? data : [];
}

function loadSavedServices() {
  try {
    const savedServices = localStorage.getItem(SERVICES_STORAGE_KEY);
    if (!savedServices) return exampleServices;

    const parsedServices = JSON.parse(savedServices);
    if (
      !Array.isArray(parsedServices) ||
      parsedServices.some(
        (service) =>
          typeof service.id !== "string" ||
          typeof service.name !== "string" ||
          !Number.isFinite(Number(service.price)) ||
          Number(service.price) <= 0
      )
    ) {
      throw new Error("Saved services have an invalid format.");
    }

    return parsedServices;
  } catch (err) {
    console.error("Could not load saved service packages.", err);
    return exampleServices;
  }
}

function HallManagement() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [services, setServices] = useState(loadSavedServices);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState({ name: "", price: "" });
  const [serviceError, setServiceError] = useState("");
  const [serviceMessage, setServiceMessage] = useState("");

  async function loadHalls() {
    try {
      setHalls(await fetchHalls());
      setError("");
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    async function loadInitialHalls() {
      try {
        const response = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }
        if (!response.ok) {
          throw new Error("Unable to verify your account.");
        }

        const data = await response.json();
        const currentUser = data.user || data;
        if (currentUser.role !== "admin") {
          navigate(
            currentUser.role === "customer"
              ? "/book-hall"
              : "/coordinator-dashboard",
            { replace: true }
          );
          return;
        }

        setHalls(await fetchHalls());
      } catch (err) {
        setError(err.message || "Could not connect to the server.");
      } finally {
        setLoading(false);
      }
    }

    loadInitialHalls();
  }, [token, navigate]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function openAddForm() {
    setMessage("");
    setError("");
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (
      !form.name.trim() ||
      !form.location.trim() ||
      !form.capacity ||
      !form.price
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (Number(form.capacity) <= 0 || Number(form.price) <= 0) {
      setError("Capacity and price must be greater than zero.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...form,
            capacity: Number(form.capacity),
            price_per_day: Number(form.price),
          }),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed.");
      }

      setMessage(data.message || "Operation completed successfully.");
      resetForm();
      await loadHalls();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(hall) {
    setEditingId(hall.id);
    setForm({
      name: hall.name || "",
      location: hall.location || "",
      capacity: String(hall.capacity ?? ""),
      price: String(hall.price ?? hall.price_per_day ?? ""),
      description: hall.description || "",
    });
    setMessage("");
    setError("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this hall?")) return;

    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete this hall.");
      }

      if (editingId === id) resetForm();
      setMessage(data.message || "Hall deleted successfully.");
      await loadHalls();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  function handleServiceEdit(service) {
    setEditingServiceId(service.id);
    setServiceForm({
      name: service.name,
      price: String(service.price),
    });
    setServiceError("");
    setServiceMessage("");
  }

  function handleServiceCancel() {
    setEditingServiceId(null);
    setServiceError("");
  }

  function handleServiceSave(event) {
    event.preventDefault();
    setServiceError("");
    setServiceMessage("");

    const name = serviceForm.name.trim();
    const price = Number(serviceForm.price);
    if (!name || !Number.isFinite(price) || price <= 0) {
      setServiceError("Enter a service name and a price greater than zero.");
      return;
    }

    const updatedServices = services.map((service) =>
      service.id === editingServiceId ? { ...service, name, price } : service
    );

    try {
      localStorage.setItem(
        SERVICES_STORAGE_KEY,
        JSON.stringify(updatedServices)
      );
    } catch (err) {
      setServiceError(`Could not save this service: ${err.message}`);
      return;
    }

    setServices(updatedServices);
    setEditingServiceId(null);
    setServiceMessage("Service updated and saved in this browser.");
  }

  const formatPrice = (price) =>
    `NPR ${Number(price).toLocaleString("en-IN")}`;

  return (
    <div className="halls-page">
      <style>{`
        .halls-page {
          --hall-bg: #0e172b;
          --hall-panel: #151f38;
          --hall-panel-hover: #192541;
          --hall-border: #202d49;
          --hall-muted: #9aaaca;
          min-height: 100vh;
          background: var(--hall-bg);
          color: #f3f5fc;
          font-family: Arial, Helvetica, sans-serif;
        }
        .halls-header {
          min-height: 60px;
          padding: 0 4%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          background: #17223d;
          border-bottom: 1px solid var(--hall-border);
        }
        .halls-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: #f3f5fc;
          font-size: 17px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
        }
        .halls-brand-icon {
          width: 30px;
          height: 30px;
          display: grid;
          place-items: center;
          border-radius: 8px;
          background: #faa719;
          color: #101a30;
          font-size: 20px;
        }
        .halls-brand-accent { color: #faa719; }
        .halls-nav {
          align-self: stretch;
          display: flex;
          align-items: center;
          gap: 24px;
          color: var(--hall-muted);
          font-size: 13px;
          white-space: nowrap;
        }
        .halls-nav a {
          height: 100%;
          display: inline-flex;
          align-items: center;
          color: inherit;
          text-decoration: none;
          position: relative;
        }
        .halls-nav a:hover, .halls-nav a.active { color: #f3f5fc; }
        .halls-nav a.active::after {
          content: "";
          position: absolute;
          right: 0;
          bottom: 12px;
          left: 0;
          height: 2px;
          background: #faa719;
        }
        .halls-nav-placeholder { color: var(--hall-muted); }
        .halls-avatar {
          width: 30px;
          height: 30px;
          flex: 0 0 30px;
          border: 0;
          border-radius: 50%;
          background: #faa719;
          color: #101a30;
          font-weight: 700;
          cursor: pointer;
        }
        .halls-content {
          max-width: 1180px;
          margin: 0 auto;
          padding: 26px 28px 42px;
        }
        .halls-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          margin-bottom: 18px;
        }
        .halls-heading h1 {
          margin: 0 0 5px;
          font-size: 24px;
        }
        .halls-heading p {
          margin: 0;
          color: var(--hall-muted);
          font-size: 14px;
        }
        .halls-add-button, .halls-submit {
          border: 0;
          border-radius: 9px;
          padding: 11px 17px;
          background: #faa719;
          color: #101a30;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }
        .halls-add-button:hover, .halls-submit:hover { background: #ffc04a; }
        .halls-message, .halls-error {
          margin: 0 0 13px;
          padding: 11px 14px;
          border-radius: 9px;
          font-size: 14px;
        }
        .halls-message { background: #0d3d37; color: #a7f3d0; }
        .halls-error { background: #4a202d; color: #fecaca; }
        .halls-form-card {
          margin: 0 0 18px;
          padding: 20px;
          border: 1px solid var(--hall-border);
          border-radius: 14px;
          background: var(--hall-panel);
        }
        .halls-form-card h2 {
          margin: 0 0 16px;
          font-size: 17px;
        }
        .halls-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }
        .halls-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          color: #d7deee;
          font-size: 13px;
          font-weight: 600;
        }
        .halls-field.full { grid-column: 1 / -1; }
        .halls-field input, .halls-field textarea {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #2a3857;
          border-radius: 8px;
          padding: 10px 11px;
          outline: none;
          background: #101a30;
          color: #f3f5fc;
          font: inherit;
        }
        .halls-field input:focus, .halls-field textarea:focus {
          border-color: #faa719;
        }
        .halls-field textarea { resize: vertical; }
        .halls-form-actions {
          display: flex;
          gap: 9px;
          margin-top: 15px;
        }
        .halls-cancel-button, .halls-edit-button, .halls-delete-button {
          border: 1px solid #2a3857;
          border-radius: 8px;
          background: #1a2643;
          color: #e8ecf5;
          cursor: pointer;
        }
        .halls-cancel-button, .halls-submit { padding: 10px 16px; }
        .halls-section-title {
          margin: 18px 0 10px;
          font-size: 16px;
        }
        .halls-list {
          display: grid;
          gap: 10px;
        }
        .halls-row {
          min-height: 78px;
          display: grid;
          grid-template-columns: 110px minmax(180px, 1fr) auto auto auto;
          align-items: center;
          gap: 18px;
          padding: 10px;
          border: 1px solid var(--hall-border);
          border-radius: 13px;
          background: var(--hall-panel);
          transition: background 150ms ease, border-color 150ms ease;
        }
        .halls-row:hover {
          background: var(--hall-panel-hover);
          border-color: #2e3e60;
        }
        .halls-photo {
          width: 110px;
          height: 62px;
          overflow: hidden;
          border-radius: 8px;
          background: linear-gradient(135deg, #263d75, #9262b6 55%, #e79a56);
        }
        .halls-photo img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }
        .halls-details { min-width: 0; }
        .halls-name {
          overflow: hidden;
          margin: 0 0 5px;
          color: #f5f6fb;
          font-size: 15px;
          font-weight: 700;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .halls-meta {
          overflow: hidden;
          margin: 0;
          color: var(--hall-muted);
          font-size: 13px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .halls-status {
          padding: 5px 11px;
          border-radius: 8px;
          background: #064e3b;
          color: #a7f3d0;
          font-size: 12px;
          font-weight: 700;
        }
        .halls-status.inactive {
          background: #54212c;
          color: #fca5a5;
        }
        .halls-price {
          color: #f1f3f9;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
        }
        .halls-row-actions { display: flex; gap: 6px; }
        .halls-edit-button, .halls-delete-button {
          padding: 8px 12px;
          font-size: 13px;
        }
        .halls-edit-button:hover, .halls-cancel-button:hover {
          border-color: #52658c;
          background: #223253;
        }
        .halls-delete-button {
          border-color: #54212c;
          color: #fca5a5;
        }
        .halls-delete-button:hover { background: #54212c; }
        .halls-services { display: grid; gap: 9px; }
        .halls-service-row {
          min-height: 46px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 0 15px;
          border: 1px solid var(--hall-border);
          border-radius: 11px;
          background: var(--hall-panel);
          color: #d9e0ef;
          font-size: 14px;
        }
        .halls-service-editor {
          width: 100%;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(100px, 150px) auto;
          align-items: center;
          gap: 10px;
        }
        .halls-service-editor input {
          min-width: 0;
          box-sizing: border-box;
          border: 1px solid #2a3857;
          border-radius: 7px;
          padding: 8px 10px;
          outline: none;
          background: #101a30;
          color: #f3f5fc;
          font: inherit;
        }
        .halls-service-editor input:focus { border-color: #faa719; }
        .halls-service-actions { display: flex; gap: 6px; }
        .halls-service-save, .halls-service-cancel {
          border: 1px solid #2a3857;
          border-radius: 7px;
          padding: 7px 10px;
          background: #1a2643;
          color: #e8ecf5;
          cursor: pointer;
          font: inherit;
        }
        .halls-service-save {
          border-color: #faa719;
          background: #faa719;
          color: #101a30;
          font-weight: 700;
        }
        .halls-service-error { color: #fca5a5; font-size: 13px; }
        .halls-service-message { color: #a7f3d0; font-size: 13px; }
        .halls-page .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
        .halls-service-price {
          color: #f1f3f9;
          font-weight: 700;
          white-space: nowrap;
        }
        .halls-empty { color: var(--hall-muted); }
        @media (max-width: 760px) {
          .halls-header { padding: 0 18px; gap: 12px; }
          .halls-nav { gap: 14px; overflow-x: auto; font-size: 12px; }
          .halls-nav-placeholder:nth-of-type(2),
          .halls-nav-placeholder:nth-of-type(3) { display: none; }
          .halls-content { padding: 22px 18px 32px; }
          .halls-row {
            grid-template-columns: 84px minmax(100px, 1fr) auto;
            gap: 10px;
          }
          .halls-photo { width: 84px; height: 58px; }
          .halls-status { grid-column: 2; justify-self: start; }
          .halls-price { grid-column: 3; grid-row: 2; }
          .halls-row-actions { grid-column: 3; grid-row: 1; }
        }
        @media (max-width: 480px) {
          .halls-header { flex-wrap: wrap; padding-top: 10px; }
          .halls-nav {
            order: 3;
            width: 100%;
            height: 36px;
            justify-content: space-between;
          }
          .halls-nav a.active::after { bottom: 0; }
          .halls-heading { align-items: flex-start; }
          .halls-heading h1 { font-size: 21px; }
          .halls-heading p { max-width: 235px; line-height: 1.4; }
          .halls-add-button { padding: 10px 12px; white-space: nowrap; }
          .halls-row {
            grid-template-columns: 68px minmax(0, 1fr) auto;
            gap: 8px;
            padding: 8px;
          }
          .halls-photo { width: 68px; height: 54px; }
          .halls-name { font-size: 13px; }
          .halls-meta { font-size: 11px; }
          .halls-status { font-size: 10px; padding: 4px 7px; }
          .halls-price { font-size: 11px; }
          .halls-edit-button { padding: 6px 8px; font-size: 11px; }
          .halls-form-grid { grid-template-columns: 1fr; }
          .halls-field.full { grid-column: auto; }
          .halls-service-editor { grid-template-columns: 1fr 100px; }
          .halls-service-actions { grid-column: 1 / -1; justify-content: flex-end; }
        }
      `}</style>

      <header className="halls-header">
        <NavLink className="halls-brand" to="/dashboard" aria-label="HallMate dashboard">
          <span className="halls-brand-icon" aria-hidden="true">⌂</span>
          <span>Hall<span className="halls-brand-accent">Mate</span></span>
        </NavLink>

        <nav className="halls-nav" aria-label="Admin navigation">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <span className="halls-nav-placeholder">Requests</span>
          <NavLink to="/hall-management" className="active">Halls</NavLink>
          <span className="halls-nav-placeholder">Technicians</span>
          <span className="halls-nav-placeholder">Reports</span>
        </nav>

        <button
          className="halls-avatar"
          type="button"
          onClick={handleLogout}
          aria-label="Log out"
          title="Log out"
        >
          AD
        </button>
      </header>

      <main className="halls-content">
        <div className="halls-heading">
          <div>
            <h1>Halls and services</h1>
            <p>Add, edit or deactivate halls and priced services.</p>
          </div>
          <button className="halls-add-button" type="button" onClick={openAddForm}>
            + Add hall
          </button>
        </div>

        {message && <div className="halls-message" role="status">{message}</div>}
        {error && <div className="halls-error" role="alert">{error}</div>}

        {showForm && (
          <section className="halls-form-card">
            <h2>{editingId ? "Edit hall" : "Add a hall"}</h2>
            <form onSubmit={handleSubmit}>
              <div className="halls-form-grid">
                <label className="halls-field">
                  Hall name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Sunrise Wedding Hall"
                    required
                  />
                </label>
                <label className="halls-field">
                  Location *
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Kathmandu"
                    required
                  />
                </label>
                <label className="halls-field">
                  Capacity *
                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    placeholder="Number of guests"
                    min="1"
                    required
                  />
                </label>
                <label className="halls-field">
                  Price per day (NPR) *
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="e.g. 50000"
                    min="1"
                    required
                  />
                </label>
                <label className="halls-field full">
                  Description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the hall..."
                    rows="3"
                  />
                </label>
              </div>
              <div className="halls-form-actions">
                <button className="halls-submit" type="submit" disabled={submitting}>
                  {submitting ? "Please wait..." : editingId ? "Update hall" : "Add hall"}
                </button>
                <button
                  className="halls-cancel-button"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section aria-labelledby="available-halls-title">
          <h2 className="halls-section-title" id="available-halls-title">
            Available halls
          </h2>
          {loading ? (
            <p className="halls-empty">Loading halls...</p>
          ) : halls.length === 0 ? (
            <p className="halls-empty">No halls found. Add your first hall above.</p>
          ) : (
            <div className="halls-list">
              {halls.map((hall, index) => {
                const active = hall.is_active !== false;
                const price = hall.price ?? hall.price_per_day;

                return (
                  <article className="halls-row" key={hall.id}>
                    <div className="halls-photo">
                      <img
                        src={hallImages[index % hallImages.length]}
                        alt={`${hall.name} venue`}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                    <div className="halls-details">
                      <h3 className="halls-name">{hall.name}</h3>
                      <p className="halls-meta">
                        {hall.location} · up to {Number(hall.capacity).toLocaleString()} guests
                      </p>
                    </div>
                    <span className={`halls-status${active ? "" : " inactive"}`}>
                      {active ? "Active" : "Inactive"}
                    </span>
                    <span className="halls-price">{formatPrice(price)} / day</span>
                    <div className="halls-row-actions">
                      <button
                        className="halls-edit-button"
                        type="button"
                        onClick={() => handleEdit(hall)}
                      >
                        Edit
                      </button>
                      <button
                        className="halls-delete-button"
                        type="button"
                        onClick={() => handleDelete(hall.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section aria-labelledby="halls-services-title">
          <h2 className="halls-section-title" id="halls-services-title">
            Services and packages
          </h2>
          {serviceError && (
            <p className="halls-service-error" role="alert">{serviceError}</p>
          )}
          {serviceMessage && (
            <p className="halls-service-message" role="status">{serviceMessage}</p>
          )}
          <div className="halls-services">
            {services.map((service) => (
              <div className="halls-service-row" key={service.id}>
                {editingServiceId === service.id ? (
                  <form
                    className="halls-service-editor"
                    onSubmit={handleServiceSave}
                  >
                    <label className="sr-only" htmlFor={`service-name-${service.id}`}>
                      Service name
                    </label>
                    <input
                      id={`service-name-${service.id}`}
                      value={serviceForm.name}
                      onChange={(event) =>
                        setServiceForm((previous) => ({
                          ...previous,
                          name: event.target.value,
                        }))
                      }
                      required
                    />
                    <label className="sr-only" htmlFor={`service-price-${service.id}`}>
                      Service price in NPR
                    </label>
                    <input
                      id={`service-price-${service.id}`}
                      type="number"
                      min="1"
                      step="1"
                      value={serviceForm.price}
                      onChange={(event) =>
                        setServiceForm((previous) => ({
                          ...previous,
                          price: event.target.value,
                        }))
                      }
                      required
                    />
                    <div className="halls-service-actions">
                      <button className="halls-service-save" type="submit">
                        Save
                      </button>
                      <button
                        className="halls-service-cancel"
                        type="button"
                        onClick={handleServiceCancel}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <span>{service.name}</span>
                    <span className="halls-service-price">
                      {formatPrice(service.price)}
                    </span>
                    <button
                      className="halls-edit-button"
                      type="button"
                      onClick={() => handleServiceEdit(service)}
                      aria-label={`Edit ${service.name}`}
                    >
                      Edit
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default HallManagement;
