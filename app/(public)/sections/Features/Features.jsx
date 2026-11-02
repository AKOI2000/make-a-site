import Image from "next/image";
import "./features.scss";

const photos = {
  memories: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85",
  words: "https://images.unsplash.com/photo-1625038032311-738cbc486a72?auto=format&fit=crop&w=1400&q=85",
  gift: "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1400&q=85",
};

export default function Features() {
  return (
    <section className="landing__section landing__features">
      <article className="landing__split landing__feature">
        <div className="landing__feature-visual">
          <Image src={photos.memories} alt="Friends spending time together outdoors" fill unoptimized sizes="(max-width: 900px) 90vw, 42vw" />
        </div>
        <div className="landing__stack landing__feature-copy">
          <span className="landing__eyebrow">The memories</span>
          <h3 className="landing__title landing__title--sm">Every photo has a story.</h3>
          <p className="landing__lead">Bring your favourite moments together in one beautiful place.</p>
        </div>
      </article>

      <article className="landing__split landing__feature landing__feature--reverse">
        <div className="landing__feature-visual">
          <Image src={photos.words} alt="A personal handwritten message on paper" fill unoptimized sizes="(max-width: 900px) 90vw, 42vw" />
        </div>
        <div className="landing__stack landing__feature-copy">
          <span className="landing__eyebrow">The words</span>
          <h3 className="landing__title landing__title--sm">Say what matters.</h3>
          <p className="landing__lead">Create a space for your wishes, your feelings and everything you want them to remember.</p>
        </div>
      </article>

      <article className="landing__split landing__feature">
        <div className="landing__feature-visual">
          <Image src={photos.gift} alt="Friends celebrating together" fill unoptimized sizes="(max-width: 900px) 90vw, 42vw" />
        </div>
        <div className="landing__stack landing__feature-copy">
          <span className="landing__eyebrow">The experience</span>
          <h3 className="landing__title landing__title--sm">A gift they can revisit.</h3>
          <p className="landing__lead">Share their personal website and give them something to return to long after the occasion.</p>
        </div>
      </article>
    </section>
  );
}
