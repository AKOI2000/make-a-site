import Image from "next/image";
import "./features.scss";

const features = [
  {
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85",
    alt: "Friends sharing an outdoor moment",
    title: "Gather the memories",
    description: "Bring the favourite photos and little moments into one place.",
    className: "landing__feature-card--memories",
  },
  {
    image: "https://images.unsplash.com/photo-1625038032311-738cbc486a72?auto=format&fit=crop&w=1000&q=85",
    alt: "A handwritten message on paper",
    title: "Say what matters",
    description: "Add a message they can keep and come back to whenever they need it.",
    className: "landing__feature-card--words",
  },
  {
    image: "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1200&q=85",
    alt: "Friends celebrating together",
    title: "Give them a place",
    description: "Share a personal website that feels like it was made just for them.",
    className: "landing__feature-card--gift",
  },
];

export default function Features() {
  return (
    <section id="features" className="landing__section landing__features">
      <div className="landing__features-heading">
        <div>
          <span className="landing__eyebrow">A little bit of everything</span>
          <h2 className="landing__title">Make it <span>theirs.</span></h2>
        </div>
        <p className="landing__lead">
          All the pieces of a meaningful gift, gathered into one thoughtful place.
        </p>
      </div>
      <div className="landing__feature-grid">
        {features.map((feature) => (
          <article className={"landing__feature-card " + feature.className} key={feature.title}>
            <div className="landing__feature-visual">
              <Image
                src={feature.image}
                alt={feature.alt}
                fill
                unoptimized
                sizes="(max-width: 608px) 90vw, (max-width: 880px) 44vw, 30vw"
              />
            </div>
            <div className="landing__feature-copy">
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
