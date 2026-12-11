import Link from "next/link";
import "./closing.scss";
import { FaArrowRight } from "react-icons/fa";

export default function Closing() {
  return (
    <section className="section-closing">
      {/* <span className="landing__eyebrow">For the people who matter</span> */}

      <div className="text-box">
        <h2 className="section-closing__title">
          Make something <br /> they&apos;ll want to come back to.
        </h2>

        <p className="section-closing__paragraph">
          Long after the birthday celebrations are over, your words will still
          be there. Your photographs, your memories, your little corner of the
          internet made just for them.
        </p>

        <p className="section-closing__paragraph">
          Start creating something worth keeping.
        </p>
        <Link href="/signin" className="section-closing__cta">
          Create your gift{" "}
          <span>
            <FaArrowRight />
          </span>
        </Link>
      </div>
    </section>
  );
}
