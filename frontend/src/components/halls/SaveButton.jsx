import { useEffect, useState } from "react";
import { getSaved, saveHall, unsaveHall } from "../../api/saved";

export default function SaveButton({ hallId }) {
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getSaved()
      .then((halls) => setSaved(halls.some((hall) => hall.id === hallId)))
      .catch((e) => setError(e.message));
  }, [hallId]);

  async function toggle() {
    try {
      await (saved ? unsaveHall(hallId) : saveHall(hallId));
      setSaved(!saved);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <button type="button" className="cd-save" onClick={toggle}>
        {saved ? "★ Saved" : "☆ Save"}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
