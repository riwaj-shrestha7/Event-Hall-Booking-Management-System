import { useEffect, useState } from "react";
import { getBookings } from "../api/bookings";

// All bookings that are not rejected, ordered by date
export function useEvents() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getBookings()
      .then((list) => setEvents(list.filter((booking) => booking.status !== "rejected")))
      .catch((e) => setError(e.message));
  }, []);

  return { events, setEvents, error, setError };
}
