"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import "./word-animation.scss";

function WordAnimation({ value, centre, small }) {
  const words = value.split(" ");
  const ref = useRef();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.5", "start start"],
  });
  return (
    <p ref={ref} className={`word-animation ${small ? "small" : null} ${centre ? "centre" : null}`}>
      {words?.map((word, index) => {
        const start = index / words.length;
        const end = start + 1 / words.length;

        return (
          <Word
            word={word}
            key={index}
            progress={scrollYProgress}
            range={[start, end]}
            small={small}
          />
        );
      })}
    </p>
  );
}

function Word({ word, range, progress, small }) {
  const opacity = useTransform(progress, range, [0, 1]);
  return (
    <span className="word small">
      <span className="shadow">{word}</span>
      <motion.span style={{ opacity }}>{word}</motion.span>
    </span>
  );
}

export default WordAnimation;
