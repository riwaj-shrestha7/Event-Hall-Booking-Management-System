export default function HallForm({ hall, onSave, onDelete, onClose }) {
  function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.target));
    onSave({
      ...values,
      capacity: Number(values.capacity),
      price_per_day: Number(values.price_per_day),
      is_active: values.is_active === "true",
    });
  }

  return (
    <form className="ab-form" onSubmit={handleSubmit}>
      <label>Name<input name="name" defaultValue={hall.name} required /></label>
      <label>Location<input name="location" defaultValue={hall.location} required /></label>
      <label>Capacity<input name="capacity" type="number" min="1" defaultValue={hall.capacity} required /></label>
      <label>Price per day<input name="price_per_day" type="number" min="0" step="0.01" defaultValue={hall.price_per_day} required /></label>
      <label>Description<input name="description" defaultValue={hall.description || ""} /></label>
      {hall.id && (
        <label>Status
          <select name="is_active" defaultValue={String(hall.is_active)}>
            <option value="true">Active</option>
            <option value="false">Maintenance</option>
          </select>
        </label>
      )}
      <div>
        <button>Save hall</button>
        <button type="button" onClick={onClose}>Close</button>
        {hall.id && <button type="button" className="ab-reject" onClick={onDelete}>Delete</button>}
      </div>
    </form>
  );
}
