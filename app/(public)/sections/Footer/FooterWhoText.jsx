"use client";

import { Fragment, useMemo, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

const HEADING_WORDS = [
  { text: "Made" },
  { text: "by" },
  { text: "Alausa", strong: true },
  { text: "and" },
  { text: "George", strong: true },
];

const COPY =
  "We're the people behind Make-a-Site. We'd love to hear what you think, what could be better, or what you'd love to see next.";

const NOTE = "Your feedback helps us make Make-a-Site better.";

function buildVariants(reduceMotion) {
  const tween = (duration) =>
    reduceMotion ? { duration: 0 } : { duration, ease: EASE };

  const orchestrate = (options) =>
    reduceMotion ? {} : { transition: options };

  return {
    root: {
      hidden: {},
      visible: {},
    },
    heading: {
      hidden: {},
      visible: orchestrate({
        delayChildren: 0.1,
        staggerChildren: 0.08,
      }),
    },
    word: {
      hidden: { y: "115%", rotate: 2, opacity: 0 },
      visible: {
        y: "0%",
        rotate: 0,
        opacity: 1,
        transition: tween(0.85),
      },
    },
    copy: {
      hidden: {},
      visible: orchestrate({
        delayChildren: 0.4,
        staggerChildren: 0.012,
      }),
    },
    copyWord: {
      hidden: { opacity: 0, y: 10, filter: "blur(4px)" },
      visible: {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        transition: tween(0.55),
      },
    },
    note: {
      hidden: { opacity: 0, y: 12 },
      visible: {
        opacity: 1,
        y: 0,
        transition: reduceMotion
          ? { duration: 0 }
          : { duration: 0.6, ease: EASE, delay: 0.95 },
      },
    },
  };
}

function FooterWhoText() {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const isInView = useInView(containerRef, {
    once: true,
    amount: 0.3,
  });

  const variants = useMemo(() => buildVariants(!!reduceMotion), [reduceMotion]);

  return (
    <motion.div
      ref={containerRef}
      className="landing__footer-who-text-box"
      variants={variants.root}
      initial="hidden"
      animate={isInView || reduceMotion ? "visible" : "hidden"}
    >
      <motion.h2 variants={variants.heading}>
        {HEADING_WORDS.map((word, index) => (
          <Fragment key={`${word.text}-${index}`}>
            <span className="landing__footer-who-word-mask">
              <motion.span
                className="landing__footer-who-word"
                variants={variants.word}
              >
                {word.strong ? <strong>{word.text}</strong> : word.text}
              </motion.span>
            </span>
            {index < HEADING_WORDS.length - 1 ? " " : null}
          </Fragment>
        ))}
      </motion.h2>

      <motion.p variants={variants.copy}>
        {COPY.split(" ").map((word, index, words) => (
          <Fragment key={`${word}-${index}`}>
            <motion.span
              className="landing__footer-who-copy-word"
              variants={variants.copyWord}
            >
              {word}
            </motion.span>
            {index < words.length - 1 ? " " : null}
          </Fragment>
        ))}{" "}
        <motion.span className="landing__footer-who-note" variants={variants.note}>
          {NOTE}
        </motion.span>
      </motion.p>
    </motion.div>
  );
}

export default FooterWhoText;
