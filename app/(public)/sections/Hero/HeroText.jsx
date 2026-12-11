"use client";

import { Fragment, useMemo, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";

const EASE = [0.16, 1, 0.3, 1];

const HEADING_LINES = ["Your memories.", "A little piece of forever."];

const COPY =
  "Bring together photographs, personal letters, birthday wishes and memories in one beautifully designed experience. Create it, publish it and give them a link to something truly personal.";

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
        delayChildren: 0.15,
        staggerChildren: 0.18,
      }),
    },
    line: {
      hidden: {},
      visible: orchestrate({
        staggerChildren: 0.055,
      }),
    },
    word: {
      hidden: { y: "115%", rotate: 3, opacity: 0 },
      visible: {
        y: "0%",
        rotate: 0,
        opacity: 1,
        transition: tween(0.9),
      },
    },
    copy: {
      hidden: {},
      visible: orchestrate({
        delayChildren: 0.65,
        staggerChildren: 0.014,
      }),
    },
    copyWord: {
      hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
      visible: {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        transition: tween(0.5),
      },
    },
    cta: {
      hidden: { opacity: 0, y: 16 },
      visible: {
        opacity: 1,
        y: 0,
        transition: reduceMotion
          ? { duration: 0 }
          : { duration: 0.7, ease: EASE, delay: 1.05 },
      },
    },
  };
}

function HeroText() {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const isInView = useInView(containerRef, {
    once: true,
    amount: 0.2,
  });

  const variants = useMemo(() => buildVariants(!!reduceMotion), [reduceMotion]);

  return (
    <motion.div
      ref={containerRef}
      className="landing__hero-text-box"
      variants={variants.root}
      initial="hidden"
      animate={isInView || reduceMotion ? "visible" : "hidden"}
    >
      <motion.h1 variants={variants.heading}>
        {HEADING_LINES.map((line, lineIndex) => {
          const words = line.split(" ");

          return (
            <motion.span
              className="landing__hero-line"
              key={line}
              variants={variants.line}
            >
              {words.map((word, wordIndex) => (
                <Fragment key={`${lineIndex}-${wordIndex}`}>
                  <span className="landing__hero-word-mask">
                    <motion.span
                      className="landing__hero-word"
                      variants={variants.word}
                    >
                      {word}
                    </motion.span>
                  </span>
                  {wordIndex < words.length - 1 ? " " : null}
                </Fragment>
              ))}
            </motion.span>
          );
        })}
      </motion.h1>

      <div className="landing__hero-text-box-desc">
        <motion.p variants={variants.copy}>
          {COPY.split(" ").map((word, index, words) => (
            <Fragment key={`${word}-${index}`}>
              <motion.span
                className="landing__hero-copy-word"
                variants={variants.copyWord}
              >
                {word}
              </motion.span>
              {index < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </motion.p>

        <motion.div variants={variants.cta}>
          <Link href="/signin" className="landing__hero-cta">
            Build a site
            <span>
              <FaArrowRight />
            </span>
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default HeroText;
