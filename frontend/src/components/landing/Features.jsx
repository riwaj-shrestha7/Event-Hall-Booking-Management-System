import FeatureCard from "./FeatureCard";

const features = [
  { title: "Easy Booking", description: "Book your preferred event hall easily." },
  { title: "Hall Availability", description: "Check hall availability before booking." },
  { title: "Manage Events", description: "Keep your event booking details organized." },
];

function Features() {
  return (
    <section className="home-features">
      <h2>Why Choose HallMate?</h2>

      <div className="features-grid">
        {features.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </div>
    </section>
  );
}

export default Features;