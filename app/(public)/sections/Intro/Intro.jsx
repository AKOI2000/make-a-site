import WordAnimation from "@/app/components/WordAnimation/WordAnimation";
import "./intro.scss";

export default function Intro() {
  return (
    <section className="landing__intro">
      <div className="landing__intro-text">
        <WordAnimation
          value={`
A birthday is a chance to celebrate someone, but the things that make it special often go beyond the day itself.
The photographs, the little moments, the words you've always wanted to say. Make-A-Site brings them together in one personal experience, created for them to enjoy on their birthday and return to whenever they want.`}
          small={true}
        />
      </div>
    </section>
  );
}
