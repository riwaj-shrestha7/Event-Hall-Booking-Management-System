import { useEffect, useState } from "react";
import { getHalls } from "../../api/halls";
import { uploadUrl } from "../../utils/urls";

export default function HallGallery() {
  const [halls, setHalls] = useState([]);

  useEffect(() => {
    getHalls("?activeOnly=true")
      .then((data) => setHalls(data.filter((hall) => hall.image_path)))
      .catch(() => setHalls([]));
  }, []);

  if (halls.length === 0) return null;

  return (
    <section className="page">
      <h2>Halls you can book</h2>
      <div className="photo-grid">
        {halls.map((hall) => (
          <figure key={hall.id}>
            <img src={uploadUrl(hall.image_path)} alt={hall.name} />
            <figcaption>{hall.name}, {hall.location}, up to {hall.capacity} guests</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}