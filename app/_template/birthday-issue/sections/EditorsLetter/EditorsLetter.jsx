"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import { envelope as defaultEnvelope } from "@/app/lib/content";
import "./editors-letter.scss";

function getObject(value) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};
}

export default function EditorsLetter({ content }) {
  const merged = {
    ...defaultEnvelope,
    ...getObject(content),
  };

  const paragraphs = Array.isArray(merged.paragraphs)
    ? merged.paragraphs.filter(Boolean)
    : [];

  const greeting =
    merged.greeting &&
    merged.greeting !== defaultEnvelope.greeting
      ? merged.greeting
      : content?.recipientName
        ? `Dear ${content.recipientName},`
        : merged.greeting;

  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  // Direct scrollYProgress stays 1:1 with LenisProvider's smoothed frame loop.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Acid-chartreuse letter rises smoothly out of the matte-black sleeve on scroll.
  const sheetY = useTransform(scrollYProgress, [0.06, 0.72], ["36%", "0%"]);
  const sheetRotate = useTransform(scrollYProgress, [0.06, 0.72], [-1.4, 0]);

  return (
    <section
      ref={sectionRef}
      className="bi-letter"
      aria-label="Personal letter"
    >
      <div className="bi-letter__sticky">
        <div className="bi-letter__wrap">
          <div className="bi-letter__mask">
            <motion.article
              className="bi-letter__sheet"
              style={
                shouldReduceMotion
                  ? undefined
                  : { y: sheetY, rotate: sheetRotate }
              }
            >
              <header className="bi-letter__head">
                <h2 className="bi-letter__greeting">{greeting}</h2>
                <span className="bi-letter__stamp">PERSONAL NOTE</span>
              </header>

              <div className="bi-letter__body">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <footer className="bi-letter__sign">
                <span className="bi-letter__closing">{merged.closing}</span>
                <span className="bi-letter__sig">{merged.signature}</span>
              </footer>
            </motion.article>
          </div>

          <div className="bi-letter__pocket" aria-hidden="true">
            <span>SEALED &amp; DELIVERED</span>
            <span>KEEP FOREVER</span>
          </div>
        </div>
      </div>
    </section>
  );
}
