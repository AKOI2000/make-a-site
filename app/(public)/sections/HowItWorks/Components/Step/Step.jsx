import Image from "next/image";
import "./Step.scss";

function Step({ step, heading, text, img, alt }) {
  return (
    <li className="step">
      <div className="step__screen">
        <Image
          src={img}
          alt={alt}
          width={880}
          height={760}
          sizes="(max-width: 768px) 92vw, 32vw"
          className="step__image"
        />
      </div>
      <span className="step__number">{step}</span>
      <h3 className="step__heading">{heading}</h3>
      <p className="step__description">{text}</p>
    </li>
  );
}

export default Step;
