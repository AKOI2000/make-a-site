"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import "./Step.scss";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";

function Step({
  step,
  heading,
  text,
  imgLink,
  label,
  isActive,
  onActivate,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
}) {
  const shouldReduceMotion = useReducedMotion();
  const transition = (duration, delay = 0, ease = "easeInOut") =>
    shouldReduceMotion ? { duration: 0 } : { duration, delay, ease };

  return (
    <motion.div
      className="step"
      onClick={onActivate}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
      aria-pressed={isActive}
      aria-label={`Step ${step}: ${heading}`}
    >
      <motion.span
        className="step__image"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: isActive ? 1 : 0 }}
        transition={transition(0.7)}
      >
        <motion.span
          className="step__image-element"
          initial={{scale: 1.12}}
          animate={{ scale: isActive ? 1 : 1.12 }}
          transition={transition(1.1, 0, [0.2, 0.65, 0.3, 1])}
        >
          <Image
            src={imgLink}
            alt=""
            fill
            sizes="(max-width: 768px) 88vw, 33vw"
            quality={85}
            className="step__image-media"
          />
        </motion.span>
      </motion.span>

      <motion.span
        className="step__overlay"
        aria-hidden="true"
        initial={{opacity : 0}}
        animate={{ opacity: isActive ? 1 : 0 }}
        transition={transition(0.7)}
      />

      <motion.span
        className="step__number"
        initial={{y: 0}}
        animate={{
          y: isActive ? "-0.5rem" : 0,
          //   color: isActive ? "#fff" : "#b2fe30",
        }}
        transition={transition(0.5)}
      >
        {/* <span>step</span> */}
        {step}
      </motion.span>

      {/* <motion.span className="step_hint">Hover to see</motion.span> */}

      <motion.span
        className="step__content"
        initial={{ opacity: 0, visibility: "hidden" }}
        animate={{
          opacity: isActive ? 1 : 0,
          visibility: isActive ? "visible" : "hidden",
        }}
        transition={transition(0.7, 0.3)}
      >
        <motion.span
          className="step__label"
          initial={{opacity: 0, y: "1.5rem"}}
          animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : "1.5rem" }}
          transition={transition(0.5)}
        >
          {label}
        </motion.span>
        <motion.span
          className="step__heading"
          initial={{opacity: 0, y: "2.5rem"}}
          animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : "2.5rem" }}
          transition={transition(0.55, 0.1, [0.2, 0.65, 0.3, 1])}
        >
          {heading}
        </motion.span>
        <motion.span
          className="step__description"
          initial={{opacity: 0, y: "2rem"}}
          animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : "2rem" }}
          transition={transition(0.55, 0.18)}
        >
          {text}
        </motion.span>
        <motion.div
          className=""
          initial={{opacity: 0, y: "1.5rem"}}
          animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : "1.5rem" }}
          transition={transition(0.5, 0.25)}
        >
          <Link
            href="/signin"
            className="step__action"
            initial={{opacity: 0, y: "1.5rem"}}
            animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : "1.5rem" }}
            transition={transition(0.5, 0.25)}
          >
            EXPLORE STEP{" "}
            <span>
              <FaArrowRight />
            </span>
          </Link>
        </motion.div>
      </motion.span>
    </motion.div>
  );
}

export default Step;
