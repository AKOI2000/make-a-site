import Link from "next/link";
import "./how-it-works.scss";

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="landing__section landing__section--paper landing__stack landing__stack--loose"
    >
      <div className="landing__stack">
        <span className="landing__eyebrow">Simple by design</span>
        <h2 className="landing__title">
          Three steps.
          <br />
          One meaningful gift.
        </h2>
      </div>

      <div className="landing__steps">
        <article className="landing__step">
          <span>01</span>
          <h3 className="landing__title landing__title--xs">
            Choose your starting point.
          </h3>
          <p>Begin with a thoughtfully designed gift website.</p>
        </article>

        <article className="landing__step">
          <span>02</span>
          <h3 className="landing__title landing__title--xs">Make it yours.</h3>
          <p>Add your photos, personal messages and favourite memories.</p>
        </article>

        <article className="landing__step">
          <span>03</span>
          <h3 className="landing__title landing__title--xs">
            Share something special.
          </h3>
          <p>Publish your website and send them a gift made just for them.</p>
        </article>
      </div>

      <Link href="/signin" className="landing__button">
        Start creating <span>↗</span>
      </Link>
    </section>
  );
}
