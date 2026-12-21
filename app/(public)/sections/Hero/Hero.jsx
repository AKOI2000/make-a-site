import Image from "next/image";
import "./hero.scss";
import HeroText from "./HeroText";

export default function Hero() {
  return (
    <section className="landing__hero">
      <div className="landing__hero-inner">
        <HeroText />
      </div>

      <div className="landing__hero-visual" aria-hidden="true">
        <Image
          src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1600&q=80"
          alt=""
          width={1600}
          height={600}
          priority
          fetchPriority="high"
          sizes="(max-width: 768px) 100vw, 96vw"
        />
      </div>
    </section>
  );
}
