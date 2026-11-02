import Link from "next/link";
import "./closing.scss";

export default function Closing() {
  return (
    <section className="landing__section landing__section--tint landing__stack">
      <span className="landing__eyebrow">For the people who matter</span>

      <h2 className="landing__title">
        Give them something
        <br />
        that feels like <span>you.</span>
      </h2>

      <p className="landing__lead">
        Some moments deserve their own little corner of the internet.
      </p>

      <Link href="/signin" className="landing__button">
        Create your gift <span>↗</span>
      </Link>
    </section>
  );
}
