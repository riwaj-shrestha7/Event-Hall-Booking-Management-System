import { useEffect, useState } from "react";
import { getHalls, uploadHallImage } from "../api/halls";
import { uploadUrl } from "../utils/urls";

export default function HallImages() {
  const [halls, setHalls] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getHalls().then(setHalls).catch((e) => setMessage(e.message));
  }, []);

  async function handleFile(id, input) {
    if (!input.files[0]) return;
    const formData = new FormData();
    formData.append("image", input.files[0]);
    try {
      const data = await uploadHallImage(id, formData);
      setHalls((list) => list.map((hall) => (hall.id === id ? data.hall : hall)));
      setMessage(data.message);
    } catch (e) {
      setMessage(e.message);
    }
    input.value = "";
  }

  return (
    <main className="page">
      <h1>Hall photos</h1>
      <p role="status">{message}</p>
      <div className="photo-grid">
        {halls.map((hall) => (
          <label key={hall.id}>
            {hall.image_path && <img src={uploadUrl(hall.image_path)} alt={hall.name} />}
            {hall.name}
            <input type="file" accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFile(hall.id, e.target)} />
          </label>
        ))}
      </div>
    </main>
  );
}