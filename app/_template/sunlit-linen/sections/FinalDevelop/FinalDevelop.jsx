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
import "./final-develop.scss";

function getObject(value) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};
}

/** Splits any line1 cleanly into left & right halves for the Belora split-word lockup. */
function splitHeadline(rawText) {
  const clean = (rawText || "Happy Birthday").trim();
  const words = clean.split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
  }

  const cut = Math.ceil(clean.length / 2);
  return [clean.slice(0, cut), clean.slice(cut) || clean];
}

export default function FinalDevelop({ content, isPreview = false }) {
  const merged = {
    ...defaultFinalPhotograph,
    ...getObject(content),
  };

  // Use the dusk eucalyptus sparkler default when the user hasn't uploaded their own photo yet.
  const imageSrc =
    !merged.image || merged.image === "/final-photograph.jpeg"
      ? "/templates/sunlit-linen/final.jpg"
      : merged.image;

  const [leftWord, rightWord] = splitHeadline(merged.line1);
  const maxSideChars = Math.max(5, leftWord.length, rightWord.length);

  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  // Direct scrollYProgress stays 1:1 with LenisProvider's smoothed loop.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Crisp split-word choreography: both monumental words start pulled tight together,
  // then part horizontally while the central photograph unfurls via clip-path.
  const leftWordX = useTransform(scrollYProgress, [0.06, 0.72], ["18%", "0%"]);
  const rightWordX = useTransform(
    scrollYProgress,
    [0.06, 0.72],
    ["-18%", "0%"],
  );
  const photoClip = useTransform(
    scrollYProgress,
    [0.08, 0.72],
    ["inset(0% 50% 0% 50% round 10px)", "inset(0% 0% 0% 0% round 10px)"],
  );
  const photoScale = useTransform(scrollYProgress, [0.08, 0.76], [1.14, 1]);

  // Delicate vertical stem draws downward from the photo, anchoring line2 cleanly underneath.
  const stemScaleY = useTransform(scrollYProgress, [0.62, 0.84], [0, 1]);
  const line2Opacity = useTransform(scrollYProgress, [0.68, 0.9], [0, 1]);
  const line2Y = useTransform(scrollYProgress, [0.68, 0.9], [16, 0]);

  return (
    <section
      ref={sectionRef}
      className="sl-finale"
      style={{ "--max-side-chars": maxSideChars }}
      aria-label="Final photograph"
    >
      <div className="sl-finale__sticky">
        <div className="sl-finale__poster">
          <div className="sl-finale__lockup">
            <motion.span
              className="sl-finale__word sl-finale__word--left"
              style={shouldReduceMotion ? undefined : { x: leftWordX }}
            >
              {leftWord}
            </motion.span>

            <motion.div
              className="sl-finale__photo-slot"
              style={shouldReduceMotion ? undefined : { clipPath: photoClip }}
            >
              <motion.div
                className="sl-finale__photo-inner"
                style={shouldReduceMotion ? undefined : { scale: photoScale }}
              >
                <Image
                  src={imageSrc}
                  alt={merged.altText || "A personal photograph"}
                  fill
                  sizes="(max-width: 768px) 76vw, 380px"
                  className="sl-finale__img"
                  unoptimized={isPreview || imageSrc?.startsWith("/api/")}
                />
              </motion.div>
            </motion.div>

            <motion.span
              className="sl-finale__word sl-finale__word--right"
              style={shouldReduceMotion ? undefined : { x: rightWordX }}
            >
              {rightWord}
            </motion.span>
          </div>

          <div className="sl-finale__toast">
            <motion.span
              className="sl-finale__stem"
              style={shouldReduceMotion ? undefined : { scaleY: stemScaleY }}
              aria-hidden="true"
            />
            <motion.p
              className="sl-finale__line2"
              style={
                shouldReduceMotion
                  ? undefined
                  : { opacity: line2Opacity, y: line2Y }
              }
            >
              {merged.line2}
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}
