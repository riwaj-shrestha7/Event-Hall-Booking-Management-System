import { uploadUrl } from "../../utils/urls";

const money = (value) => `NPR ${Number(value).toLocaleString("en-IN")}`;

export default function VenueCard({ venue, showStatus, children }) {
  return (
    <article className="cd-card vn-card">
      <div className="cd-title">
        <h2>{venue.hall_name}</h2>
        {showStatus && <span className={`cd-badge ${venue.status}`}>{venue.status}</span>}
      </div>
      <div className="vn-photos">
        {venue.images.map((image) => <img key={image} src={uploadUrl(image)} alt={venue.hall_name} />)}
      </div>
      <p>{venue.about}</p>
      <p>Up to {venue.max_people} people</p>
      <p>Food: {venue.food} ({money(venue.price_per_plate)} per plate)</p>
      <p>Decoration: {venue.decoration} ({money(venue.decoration_price)})</p>
      <p>Lighting: {venue.lighting} ({money(venue.lighting_price)})</p>
      {children}
    </article>
  );
}