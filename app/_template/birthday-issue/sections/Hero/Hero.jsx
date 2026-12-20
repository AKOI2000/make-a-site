"use client";

import Image from "next/image";
import "./hero.scss";

export default function Hero() {
  return (
    <section className="bi-hero" aria-label="Happy Birthday">
      <Image
        src="/templates/birthday-issue/hero.jpg"
        alt="Happy Birthday glowing neon on black and chartreuse sequin wall"
        fill
        priority
        sizes="100vw"
        className="bi-hero__image bi-hero__image--desktop"
      />
      <Image
        src="/templates/birthday-issue/hero-mobile.jpg"
        alt="Happy Birthday glowing neon on black and chartreuse sequin wall"
        fill
        priority
        sizes="100vw"
        className="bi-hero__image bi-hero__image--mobile"
      />
    </section>
  );
}
