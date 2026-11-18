import Link from "next/link";
import Image from "next/image";
import "./hero.scss";
import { FaArrowRight } from "react-icons/fa";

export default function Hero() {
  return (
    <section className="landing__hero">
      <div className="landing__hero-inner">
        <div className="landing__hero-text-box">
          <h1>Your memories. <br /> A little piece of forever.</h1>

          <div className="landing__hero-text-box-desc">
            <p>
              Bring together photographs, personal letters, birthday wishes and
              memories in one beautifully designed experience. Create it,
              publish it and give them a link to something truly personal.
            </p>

            <Link href="/signin" className="landing__hero-cta">
             Build a site
              <span>
                <FaArrowRight />
              </span>
            </Link>
          </div>
        </div>
      </div>

      <div className="landing__hero-visual" aria-hidden="true">
        <Image
          src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=2200&q=90"
          alt="birthday post"
          width={1600}
          height={600}
          // fill
          // unoptimized
          priority
          sizes="100vw"
        />
      </div>

      {/* <Image
        src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=2200&q=90"
        alt=""
        fill
        unoptimized
        priority
        sizes="100vw"
      /> */}

      {/* <div className="landing__hero-content">
        <span className="landing__hero-kicker">A more personal kind of gift</span>
        <h1 className="landing__title landing__title--xl">
          Their story.
          <br />
          <span>Your gift.</span>
        </h1>
        <p className="landing__hero-copy">
          Bring your favourite photos, memories and words together in a website made just for them.
        </p>
        <Link href="/signin" className="landing__hero-cta">
          Create their gift <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <div className="landing__hero-caption" aria-hidden="true">
        <span>Made for the people who matter</span>
        <span>Photos · Words · Memories</span>
      </div> */}
    </section>
  );
}
