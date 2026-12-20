import WordAnimation from "@/app/components/WordAnimation/WordAnimation";
import { introContent } from "@/app/lib/content";
import "./intro.scss";

export default function Intro({ content }) {
  const message = content?.message ?? introContent.message;

  return (
    <section className="vc-intro" aria-label="Opening note">
      <div className="vc-intro__inner">
        <div className="vc-intro__rail">
          <span className="vc-intro__pill">01 / For You</span>
        </div>

        <div className="vc-intro__text">
          <WordAnimation value={message} small={true} />
        </div>
      </div>
    </section>
  );
}
