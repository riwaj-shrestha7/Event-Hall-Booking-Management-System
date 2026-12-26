const FIELDS = [
  ["about", "About the venue"],
  ["food", "Canteen food menu"],
  ["decoration", "Decoration"],
  ["lighting", "Lighting"],
];
const NUMBERS = [
  ["max_people", "How many people"],
  ["price_per_plate", "Food price per plate"],
  ["decoration_price", "Decoration price"],
  ["lighting_price", "Lighting price"],
];

export default function VenueForm({ halls, sending, onSubmit }) {
  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    const photos = form.getAll("photos").filter((file) => file.size > 0);
    form.delete("photos");
    onSubmit(Object.fromEntries(form), photos, event.target);
  }

  return (
    <form className="ab-form" onSubmit={handleSubmit}>
      <label>Hall
        <select name="hall_id" required>
          {halls.map((hall) => <option key={hall.id} value={hall.id}>{hall.name}</option>)}
        </select>
      </label>
      {FIELDS.map(([name, label]) => <label key={name}>{label}<input name={name} maxLength="1000" required /></label>)}
      {NUMBERS.map(([name, label]) => <label key={name}>{label}<input name={name} type="number" min="0" required /></label>)}
      <label>Hall photos (up to 4, max 5 MB each)
        <input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
      </label>
      <div><button disabled={sending}>Send to admin</button></div>
    </form>
  );
}