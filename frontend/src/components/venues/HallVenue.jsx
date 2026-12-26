import VenueCard from "./VenueCard";
import { useVenues } from "../../hooks/useVenues";
import "../../styles/venues.css";

// The latest accepted proposal for one hall, shown to customers
export default function HallVenue({ hallId }) {
  const { venues } = useVenues();
  const venue = venues?.find((item) => item.hall_id === hallId);
  return venue ? <VenueCard venue={venue} /> : null;
}