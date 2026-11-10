
"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import "./hero.scss";

function Hero() {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end 15%"],
  });

  const containerHeight = useTransform(
    scrollYProgress,
    [0.35, 0.9],
    ["100dvh", "0dvh"],
  );

  return (
    <section className="hero" ref={containerRef}>
      <motion.div className="hero-inner" style={{ height: containerHeight }}>
        <Image
          src="/hero-bg.jpeg"
          alt="Happy birthday"
          width={2600}
          height={1900}
          priority
          unoptimized
        />
      </motion.div>
    </section>
  );
}

export default Hero;
