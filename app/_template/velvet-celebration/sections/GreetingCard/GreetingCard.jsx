"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import { envelope as defaultEnvelope } from "@/app/lib/content";
import "./greeting-card.scss";

function getObject(value) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};
}

export default function GreetingCard({ content }) {
  const merged = {
    ...defaultEnvelope,
    ...getObject(content),
  };

  const paragraphs = Array.isArray(merged.paragraphs)
    ? merged.paragraphs.filter(Boolean)
    : [];

  const greeting =
    merged.greeting && merged.greeting !== defaultEnvelope.greeting
      ? merged.greeting
      : content?.recipientName
        ? `Dear ${content.recipientName},`
        : merged.greeting;

  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  // Direct scrollYProgress stays 1:1 with LenisProvider's frame loop.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Stationery card tilts straight and stamps cleanly onto the blush canvas on scroll.
  const cardRotate = useTransform(scrollYProgress, [0.06, 0.7], [-3.2, 0]);
  const cardScale = useTransform(scrollYProgress, [0.06, 0.7], [0.94, 1]);
  const cardY = useTransform(scrollYProgress, [0.06, 0.7], [28, 0]);

  return (
    <section
      ref={sectionRef}
      className="vc-letter"
      aria-label="Personal letter"
    >
      <div className="vc-letter__sticky">
        <motion.article
          className="vc-letter__card"
          style={
            shouldReduceMotion
              ? undefined
              : { rotate: cardRotate, scale: cardScale, y: cardY }
          }
        >
          <h2 className="vc-letter__greeting">{greeting}</h2>

          <div className="vc-letter__body">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <footer className="vc-letter__sign">
            <span className="vc-letter__closing">{merged.closing}</span>
            <span className="vc-letter__sig">{merged.signature}</span>
          </footer>
        </motion.article>
      </div>
    </section>
  );
}
