import Link from "next/link";
import "./how-it-works.scss";
import Steps from "./Components/Steps/Steps";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="how-it-works">
      {/* <div className="landing__stack how-it-works__intro">
        <span className="landing__eyebrow">Simple by design</span>

        <h2 className="landing__title">
          3 <span>easy steps</span>
          <br />
          One meaningful gift.
        </h2>
      </div> */}

      <Steps />
    </section>
  );
}
