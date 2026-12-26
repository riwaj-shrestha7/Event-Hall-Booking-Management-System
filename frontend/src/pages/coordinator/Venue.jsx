import { useState } from "react";
import VenueForm from "../../components/venues/VenueForm";
import VenueCard from "../../components/venues/VenueCard";
import { useVenues } from "../../hooks/useVenues";
import { createVenue, addVenuePhoto, deleteVenue } from "../../api/venues";
import "../../styles/venues.css";

export default function Venue() {
  const { venues, error, run } = useVenues();
  const [sending, setSending] = useState(false);

  async function handleSubmit(values, photos, form) {
    setSending(true);
    await run(async () => {
      if (photos.length > 4) throw new Error("Choose no more than 4 photos");
      const venue = await createVenue(values);
      for (const photo of photos) {
        const data = new FormData();
        data.append("image", photo);
        await addVenuePhoto(venue.id, data);
      }
      form.reset();
    });
    setSending(false);
  }

  return (
    <>
      <h1>Venue proposals</h1>
      <p className="cd-muted">Send a new hall to the admin. It appears for customers once accepted.</p>
      {error && <p role="alert">{error}</p>}
      <VenueForm sending={sending} onSubmit={handleSubmit} />
      {venues?.map((venue) => (
        <VenueCard key={venue.id} venue={venue} showStatus>
          <button type="button" className="vn-button"
            onClick={() => window.confirm("Delete this proposal?") && run(() => deleteVenue(venue.id))}>
            Delete
          </button>
        </VenueCard>
      ))}
    </>
  );
}
