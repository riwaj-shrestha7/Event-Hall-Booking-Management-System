import { useCallback, useEffect, useState } from "react";
import { getVenues } from "../api/venues";

export function useVenues() {
  const [venues, setVenues] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => getVenues().then(setVenues).catch((e) => setError(e.message)), []);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action) {
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e.message);
    }
    await load();
  }

  return { venues, error, run };
}