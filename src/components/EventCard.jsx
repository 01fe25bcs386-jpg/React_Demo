export default function EventCard({ name, category, venue }) {
  return (
    <article className="card event-card">
      <div className="event-card-top">
        <span className="badge">{category}</span>
      </div>
      <h3>{name}</h3>
      <p className="venue">Venue: {venue}</p>
    </article>
  );
}
