import "./intro.scss";

export default function Intro() {
  return (
    <section className="landing__section landing__section--paper landing__stack">
      <span className="landing__eyebrow">Not just another gift</span>

      <h2 className="landing__title">
        Make it personal.
        <br />
        Make it <span>memorable.</span>
      </h2>

      <p className="landing__lead">
        The best gifts tell a story. Bring yours to life with a personalised
        website filled with the moments and words that matter.
      </p>
    </section>
  );
}
