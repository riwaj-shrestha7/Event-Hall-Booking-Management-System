import { useEffect, useState } from "react";
import { getPendingCoordinators, approveCoordinator, rejectCoordinator } from "../../api/coordinators";
import "../../styles/venues.css";

export default function CoordinatorRequests() {
  const [people, setPeople] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getPendingCoordinators().then(setPeople).catch((e) => setError(e.message));
  }, []);

  async function decide(id, action) {
    try {
      await action(id);
      setPeople((list) => list.filter((person) => person.id !== id));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      {error && <p role="alert">{error}</p>}
      {people.map((person) => (
        <div key={person.id} className="cd-card cd-note">
          <p>{person.name} ({person.email}) wants to join as a coordinator.</p>
          <div>
            <button type="button" className="vn-button" onClick={() => decide(person.id, approveCoordinator)}>Approve</button>
            <button type="button" className="vn-button" onClick={() => decide(person.id, rejectCoordinator)}>Reject</button>
          </div>
        </div>
      ))}
    </>
  );
}
