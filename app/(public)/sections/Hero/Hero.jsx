import Link from "next/link";
import Image from "next/image";
import "./hero.scss";

export default function Hero() {
  return (
    <section className="landing__section landing__split landing__hero">
      <div className="landing__stack">
        <span className="landing__eyebrow">A gift that feels personal</span>
        <h1 className="landing__title landing__title--xl">
          Some people
          <br />
          deserve <span>more.</span>
        </h1>
        <p className="landing__lead">
          Turn your memories, photos and heartfelt words into a website made for
          someone special.
        </p>
        <div className="landing__hero-actions">
          <Link href="/signin" className="landing__button">
            Create your gift <span>↗</span>
          </Link>
          <Link href="#how-it-works" className="landing__text-link">
            Discover how it works
          </Link>
        </div>
        <span className="landing__hero-note">
          Your story. Your memories. Your gift.
        </span>
      </div>
      <div className="landing__hero-visual">
        <div className="landing__image landing__image--main">
          <Image
            src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85"
            alt="Friends sharing a relaxed moment outdoors"
            fill
            unoptimized
            priority
            sizes="(max-width: 900px) 90vw, 42vw"
          />
        </div>
        <div className="landing__image landing__image--small">
          <Image
            src="https://images.unsplash.com/photo-1625038032311-738cbc486a72?auto=format&fit=crop&w=800&q=85"
            alt="A handwritten note being written by hand"
            fill
            unoptimized
            sizes="(max-width: 900px) 38vw, 16vw"
          />
        </div>
      </div>
    </section>
  );
}
