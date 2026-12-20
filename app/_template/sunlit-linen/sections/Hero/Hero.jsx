"use client";

import Image from "next/image";
import "./hero.scss";

export default function Hero() {
  return (
    <section className="sl-hero" aria-label="Happy Birthday">
      <Image
        src="/templates/sunlit-linen/hero.jpg"
        alt="Happy Birthday glowing warm neon over dark eucalyptus leaves"
        fill
        priority
        sizes="100vw"
        className="sl-hero__image sl-hero__image--desktop"
      />
      <Image
        src="/templates/sunlit-linen/hero-mobile.jpg"
        alt="Happy Birthday glowing warm neon over dark eucalyptus leaves"
        fill
        priority
        sizes="100vw"
        className="sl-hero__image sl-hero__image--mobile"
      />
    </section>
  );
}
