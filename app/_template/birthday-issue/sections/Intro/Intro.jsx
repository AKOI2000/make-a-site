import WordAnimation from "@/app/components/WordAnimation/WordAnimation";
import { introContent } from "@/app/lib/content";
import "./intro.scss";

export default function Intro({ content }) {
  const message = content?.message ?? introContent.message;

  return (
    <section className="bi-intro" aria-label="Opening note">
      <div className="bi-intro__inner">
        <div className="bi-intro__rail">
          <span className="bi-intro__tag">01 / NOTE</span>
          <svg
            className="bi-intro__arrow"
            width="84"
            height="60"
            viewBox="0 0 84 60"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 8 C10 40, 38 48, 74 40M74 40L61 31M74 40L63 51"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="bi-intro__text">
          <WordAnimation value={message} small={true} />
        </div>
      </div>
    </section>
  );
}
