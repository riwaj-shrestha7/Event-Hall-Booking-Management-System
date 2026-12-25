import { useCallback, useEffect, useState } from "react";
import AdminHeader from "../components/layout/AdminHeader";
import HallForm from "../components/halls/HallForm";
import ServiceForm from "../components/halls/ServiceForm";
import * as hallApi from "../api/halls";
import * as serviceApi from "../api/services";
import "../styles/customerDashboard.css";
import "../styles/adminBookings.css";

const money = (value) => `NPR ${Number(value).toLocaleString("en-IN")}`;

export default function HallManagement() {
  const [data, setData] = useState({ halls: [], services: [] });
  const [hall, setHall] = useState(null);
  const [service, setService] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      Promise.all([hallApi.getHalls(), serviceApi.getServices()])
        .then(([halls, services]) => setData({ halls, services }))
        .catch((e) => setError(e.message)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  async function run(action) {
    setError("");
    try {
      await action();
      await load();
      setHall(null);
      setService(null);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <AdminHeader />
      <div className="cd">
        <main>
          <section className="cd-card">
            <div className="cd-title">
              <h1>Halls and services</h1>
              <button type="button" className="ab-add" onClick={() => setHall({})}>Add hall</button>
            </div>
            {error && <p role="alert">{error}</p>}
            {hall && (
              <HallForm
                key={hall.id || "new"}
                hall={hall}
                onClose={() => setHall(null)}
                onSave={(values) => run(() => hall.id ? hallApi.updateHall(hall.id, values) : hallApi.createHall(values))}
                onDelete={() => window.confirm("Delete this hall and its bookings?") && run(() => hallApi.deleteHall(hall.id))}
              />
            )}
            <div className="ab-scroll">
              <table className="ab-table">
                <thead><tr><th>Hall</th><th>Capacity</th><th>Price per day</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {data.halls.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.capacity}</td>
                      <td>{money(item.price_per_day)}</td>
                      <td>
                        <span className={`cd-badge ${item.is_active ? "approved" : ""}`}>
                          {item.is_active ? "Active" : "Maintenance"}
                        </span>
                      </td>
                      <td><button type="button" onClick={() => setHall(item)}>Edit</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="cd-title">
              <h2>Additional services</h2>
              <button type="button" className="ab-outline" onClick={() => setService({})}>Add service</button>
            </div>
            {service && (
              <ServiceForm
                key={service.id || "new"}
                service={service}
                onClose={() => setService(null)}
                onSave={(values) => run(() => service.id ? serviceApi.updateService(service.id, values) : serviceApi.createService(values))}
                onDelete={() => window.confirm("Delete this service?") && run(() => serviceApi.deleteService(service.id))}
              />
            )}
            <div className="ab-scroll">
              <table className="ab-table">
                <thead><tr><th>Service</th><th>Category</th><th>Price</th><th></th></tr></thead>
                <tbody>
                  {data.services.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.category}</td>
                      <td>{money(item.price)}{item.per_guest && " / plate"}</td>
                      <td><button type="button" onClick={() => setService(item)}>Edit</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
