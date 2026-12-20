"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import "./hero.scss";

const STACK_ROWS = [0, 1, 2, 3, 4];
const RIBBON_ITEMS = [
  "HAPPY BIRTHDAY",
  "CELEBRATE TODAY",
  "MADE WITH LOVE",
  "HAPPY BIRTHDAY",
  "CELEBRATE TODAY",
  "MADE WITH LOVE",
];

export default function Hero({ content }) {
  const recipientName =
    typeof content?.recipientName === "string" && content.recipientName.trim()
      ? content.recipientName.trim()
      : "";

  const heroRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  // Direct scrollYProgress stays 1:1 with LenisProvider's smoothed frame loop.
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Alternating background rows shear smoothly in opposite directions on scroll.
  const driftLeft = useTransform(scrollYProgress, [0, 1], ["0%", "-6%"]);
  const driftRight = useTransform(scrollYProgress, [0, 1], ["0%", "6%"]);
  const scriptY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  const lines = recipientName
    ? ["Happy", "Birthday,", recipientName]
    : ["Happy", "Birthday", "to you"];

  return (
    <div className="vc-hero-wrap">
      <section ref={heroRef} className="vc-hero" aria-label="Happy Birthday">
        {/* Stacked pink-on-blush typographic poster backdrop */}
        <div className="vc-hero__wall" aria-hidden="true">
          {STACK_ROWS.map((row) => (
            <motion.div
              key={row}
              className="vc-hero__wall-row"
              style={
                shouldReduceMotion
                  ? undefined
                  : { x: row % 2 === 0 ? driftLeft : driftRight }
              }
            >
              <span>BIRTHDAY</span>
              <span>BIRTHDAY</span>
              <span>BIRTHDAY</span>
              <span>BIRTHDAY</span>
            </motion.div>
          ))}
        </div>

        {/* Sweeping calligraphic foreground script */}
        <motion.h1
          className="vc-hero__script"
          style={shouldReduceMotion ? undefined : { y: scriptY }}
        >
          {lines.map((line, index) => (
            <motion.span
              key={`${line}-${index}`}
              className="vc-hero__script-line"
              initial={
                shouldReduceMotion ? false : { opacity: 0, y: 18 }
              }
              animate={
                shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
              }
              transition={{
                duration: 0.7,
                delay: 0.08 * index,
                ease: [0.23, 1, 0.32, 1],
              }}
            >
              {line}
            </motion.span>
          ))}
        </motion.h1>
      </section>

      <div className="vc-ribbon" aria-hidden="true">
        <div className="vc-ribbon__track">
          {[0, 1].map((dup) => (
            <div key={dup} className="vc-ribbon__group">
              {RIBBON_ITEMS.map((text, index) => (
                <span key={`${dup}-${index}`} className="vc-ribbon__item">
                  {text}
                  <span className="vc-ribbon__slash">{"//"}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
