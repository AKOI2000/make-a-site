import WordAnimation from "@/app/components/WordAnimation/WordAnimation";
import { introContent } from "@/app/lib/content";
import "./intro.scss";

export default function Intro({ content }) {
  const message = content?.message ?? introContent.message;

  return (
    <section className="sl-intro" aria-label="Opening note">
      <div className="sl-intro__grid">
        <div className="sl-intro__rail">
          <span className="sl-intro__pill">Scroll to read</span>
        </div>

        <div className="sl-intro__text">
          <WordAnimation value={message} small={true} />
        </div>
      </div>
    </section>
  );
}
