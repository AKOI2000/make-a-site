"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { finalPhotograph as defaultFinalPhotograph } from "@/app/lib/content";
import "./ribbon-reveal.scss";

function getObject(value) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};
}

export default function RibbonReveal({ content, isPreview = false }) {
  const merged = {
    ...defaultFinalPhotograph,
    ...getObject(content),
  };

  // Use Cherry's Lambeth birthday cake default when no custom final photo has been uploaded.
  const imageSrc =
    !merged.image || merged.image === "/final-photograph.jpeg"
      ? "/templates/velvet-celebration/final.jpg"
      : merged.image;

  const cleanLine2 = (merged.line2 || defaultFinalPhotograph.line2).trim();
  const firstChar = cleanLine2.charAt(0);
  const restLine2 = cleanLine2.slice(1);

  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  // Direct scrollYProgress stays 1:1 with LenisProvider's frame loop.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Left photograph parts open horizontally from center while right panel copy rises crisply.
  const photoClip = useTransform(
    scrollYProgress,
    [0.08, 0.68],
    ["inset(0% 50% 0% 50%)", "inset(0% 0% 0% 0%)"],
  );
  const photoScale = useTransform(scrollYProgress, [0.08, 0.72], [1.14, 1]);
  const copyOpacity = useTransform(scrollYProgress, [0.45, 0.78], [0, 1]);
  const copyY = useTransform(scrollYProgress, [0.45, 0.78], [22, 0]);

  return (
    <section
      ref={sectionRef}
      className="vc-finale"
      aria-label="Final photograph"
    >
      <div className="vc-finale__sticky">
        <div className="vc-finale__inner">
          <h2 className="vc-finale__headline">{merged.line1}</h2>

          <div className="vc-finale__split">
            <motion.div
              className="vc-finale__photo"
              style={shouldReduceMotion ? undefined : { clipPath: photoClip }}
            >
              <motion.div
                className="vc-finale__photo-inner"
                style={shouldReduceMotion ? undefined : { scale: photoScale }}
              >
                <Image
                  src={imageSrc}
                  alt={merged.altText || "A personal photograph"}
                  fill
                  sizes="(max-width: 880px) 92vw, 620px"
                  className="vc-finale__img"
                  unoptimized={isPreview || imageSrc?.startsWith("/api/")}
                />
              </motion.div>
            </motion.div>

            <div className="vc-finale__panel">
              <span className="vc-finale__badge">MAKE A WISH</span>

              <motion.p
                className="vc-finale__line2"
                style={
                  shouldReduceMotion
                    ? undefined
                    : { opacity: copyOpacity, y: copyY }
                }
              >
                {firstChar && (
                  <span className="vc-finale__drop" aria-hidden="true">
                    {firstChar}
                  </span>
                )}
                {restLine2}
              </motion.p>

              <span className="vc-finale__stamp">CHEERS TO YOUR YEAR</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
