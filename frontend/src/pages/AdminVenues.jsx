import AdminHeader from "../components/layout/AdminHeader";
import VenueCard from "../components/venues/VenueCard";
import { useVenues } from "../hooks/useVenues";
import { setVenueStatus, deleteVenue } from "../api/venues";
import "../styles/customerDashboard.css";
import "../styles/venues.css";

export default function AdminVenues() {
  const { venues, error, run } = useVenues();

  return (
    <>
      <AdminHeader />
      <div className="cd">
        <main>
          <h1>Venue proposals</h1>
          {error && <p role="alert">{error}</p>}
          {venues?.length === 0 && <p className="cd-muted">No proposals yet.</p>}
          {venues?.map((venue) => (
            <VenueCard key={venue.id} venue={venue} showStatus>
              <p className="cd-muted">Sent by {venue.coordinator_name}</p>
              <button type="button" className="vn-button" onClick={() => run(() => setVenueStatus(venue.id, "approved"))}>Accept</button>
              <button type="button" className="vn-button" onClick={() => run(() => setVenueStatus(venue.id, "rejected"))}>Reject</button>
              <button type="button" className="vn-button"
                onClick={() => window.confirm("Delete this proposal?") && run(() => deleteVenue(venue.id))}>Delete</button>
            </VenueCard>
          ))}
        </main>
      </div>
    </>
  );
}