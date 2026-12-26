import VenueCard from "./VenueCard";
import { useVenues } from "../../hooks/useVenues";
import { setVenueStatus } from "../../api/venues";
import "../../styles/venues.css";

export default function HallRequests({ onChange }) {
  const { venues, error, run } = useVenues();
  const pending = venues?.filter((venue) => venue.status === "pending");

  const decide = (id, status) =>
    run(async () => {
      await setVenueStatus(id, status);
      await onChange();
    });

  return (
    <>
      <h2>Hall requests from coordinators</h2>
      {error && <p role="alert">{error}</p>}
      {pending?.length === 0 && <p className="cd-muted">No requests are waiting.</p>}
      {pending?.map((venue) => (
        <VenueCard key={venue.id} venue={venue} showStatus>
          <p className="cd-muted">Sent by {venue.coordinator_name}</p>
          <div>
            <button type="button" className="vn-button" onClick={() => decide(venue.id, "approved")}>Accept</button>
            <button type="button" className="vn-button" onClick={() => decide(venue.id, "rejected")}>Reject</button>
          </div>
        </VenueCard>
      ))}
    </>
  );
}
