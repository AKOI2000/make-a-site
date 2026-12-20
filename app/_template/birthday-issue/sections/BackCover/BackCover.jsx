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
import "./back-cover.scss";

function getObject(value) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};
}

export default function BackCover({ content, isPreview = false }) {
  const merged = {
    ...defaultFinalPhotograph,
    ...getObject(content),
  };

  // Use Volt's direct-flash birthday cake default when no custom photo has been uploaded.
  const imageSrc =
    !merged.image || merged.image === "/final-photograph.jpeg"
      ? "/templates/birthday-issue/final.jpg"
      : merged.image;

  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  // Direct scrollYProgress stays 1:1 with LenisProvider's smoothed loop.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // 35mm shutter-slit reveal: photograph snaps open vertically from center while settling scale,
  // then the black & volt toast bar punches cleanly up from underneath.
  const shutterClip = useTransform(
    scrollYProgress,
    [0.08, 0.68],
    ["inset(47% 0% 47% 0%)", "inset(0% 0% 0% 0%)"],
  );
  const photoScale = useTransform(scrollYProgress, [0.08, 0.72], [1.14, 1]);
  const headlineY = useTransform(scrollYProgress, [0.05, 0.55], [22, 0]);
  const toastOpacity = useTransform(scrollYProgress, [0.62, 0.86], [0, 1]);
  const toastY = useTransform(scrollYProgress, [0.62, 0.86], [24, 0]);

  return (
    <div className="bi-finale-wrap">
      {/* Crisp stepped pixel seam cutting from #111111 charcoal into #F5F5F0 chalk */}
      <svg
        className="bi-pixel-seam"
        viewBox="0 0 1440 56"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 56 H1440 V28 H1380 V14 H1320 V28 H1220 V0 H1140 V28 H1040 V14 H980 V42 H880 V14 H820 V28 H720 V0 H640 V28 H540 V14 H480 V42 H360 V14 H280 V28 H180 V0 H120 V28 H60 V14 H0 Z"
          fill="#F5F5F0"
        />
      </svg>

      <section
        ref={sectionRef}
        className="bi-finale"
        aria-label="Final photograph"
      >
        <div className="bi-finale__sticky">
          <div className="bi-finale__inner">
            <motion.h2
              className="bi-finale__headline"
              style={shouldReduceMotion ? undefined : { y: headlineY }}
            >
              {merged.line1}
            </motion.h2>

            <motion.div
              className="bi-finale__stage"
              style={shouldReduceMotion ? undefined : { clipPath: shutterClip }}
            >
              <motion.div
                className="bi-finale__photo-inner"
                style={shouldReduceMotion ? undefined : { scale: photoScale }}
              >
                <Image
                  src={imageSrc}
                  alt={merged.altText || "A personal photograph"}
                  fill
                  sizes="(max-width: 768px) 84vw, 420px"
                  className="bi-finale__img"
                  unoptimized={isPreview || imageSrc?.startsWith("/api/")}
                />
              </motion.div>
            </motion.div>

            <motion.p
              className="bi-finale__toast"
              style={
                shouldReduceMotion
                  ? undefined
                  : { opacity: toastOpacity, y: toastY }
              }
            >
              {merged.line2}
            </motion.p>
          </div>
        </div>
      </section>
    </div>
  );
}
