export default function ServiceForm({ service, onSave, onDelete, onClose }) {
  function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.target));
    onSave({ ...values, price: Number(values.price), per_guest: values.per_guest === "on" });
  }

  return (
    <form className="ab-form" onSubmit={handleSubmit}>
      <label>Service<input name="name" defaultValue={service.name} required /></label>
      <label>Category<input name="category" defaultValue={service.category} required /></label>
      <label>Price<input name="price" type="number" min="0" step="0.01" defaultValue={service.price} required /></label>
      <label>Charged per plate<input name="per_guest" type="checkbox" defaultChecked={service.per_guest} /></label>
      <div>
        <button>Save service</button>
        <button type="button" onClick={onClose}>Close</button>
        {service.id && <button type="button" className="ab-reject" onClick={onDelete}>Delete</button>}
      </div>
    </form>
  );
}
