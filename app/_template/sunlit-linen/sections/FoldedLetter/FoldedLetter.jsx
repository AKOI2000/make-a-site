"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import { envelope as defaultEnvelope } from "@/app/lib/content";
import "./folded-letter.scss";

export default function FoldedLetter({ content }) {
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const recipientName = content?.recipientName?.trim() || "";
  const paragraphs =
    Array.isArray(content?.paragraphs) && content.paragraphs.length === 2
      ? content.paragraphs
      : defaultEnvelope.paragraphs;

  const greeting = recipientName
    ? `Dear ${recipientName},`
    : content?.greeting ?? defaultEnvelope.greeting;
  const closing = content?.closing ?? defaultEnvelope.closing;
  const signature = content?.signature ?? defaultEnvelope.signature;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const sheetScale = useTransform(scrollYProgress, [0, 0.72], [0.91, 1]);
  const sheetY = useTransform(scrollYProgress, [0, 0.72], [24, 0]);

  const topRotateX = useTransform(scrollYProgress, [0, 0.7], [-54, 0]);
  const midRotateX = useTransform(scrollYProgress, [0, 0.7], [15, 0]);
  const botRotateX = useTransform(scrollYProgress, [0, 0.7], [48, 0]);

  const foldShadeOpacity = useTransform(
    scrollYProgress,
    [0, 0.62, 0.76],
    [1, 0.25, 0],
  );
  const textOpacity = useTransform(scrollYProgress, [0.12, 0.48], [0.45, 1]);

  return (
    <section
      ref={sectionRef}
      className="sl-letter"
      aria-label="Personal letter"
    >
      <div className="sl-letter__sticky">
        <div className="sl-letter__perspective">
          <motion.article
            className="sl-letter__sheet"
            style={
              shouldReduceMotion
                ? undefined
                : { scale: sheetScale, y: sheetY }
            }
          >
            <motion.div
              className="sl-letter__panel sl-letter__panel--top"
              style={shouldReduceMotion ? undefined : { rotateX: topRotateX }}
            >
              <motion.div
                className="sl-letter__shade sl-letter__shade--top"
                style={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: foldShadeOpacity }
                }
                aria-hidden="true"
              />
              <motion.div
                className="sl-letter__content"
                style={shouldReduceMotion ? undefined : { opacity: textOpacity }}
              >
                <p className="sl-letter__greeting">{greeting}</p>
                <p className="sl-letter__body">{paragraphs[0]}</p>
              </motion.div>
            </motion.div>

            <motion.div
              className="sl-letter__panel sl-letter__panel--mid"
              style={shouldReduceMotion ? undefined : { rotateX: midRotateX }}
            >
              <motion.div
                className="sl-letter__shade sl-letter__shade--mid"
                style={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: foldShadeOpacity }
                }
                aria-hidden="true"
              />
              <motion.div
                className="sl-letter__content"
                style={shouldReduceMotion ? undefined : { opacity: textOpacity }}
              >
                <p className="sl-letter__body">{paragraphs[1]}</p>
              </motion.div>
            </motion.div>

            <motion.div
              className="sl-letter__panel sl-letter__panel--bot"
              style={shouldReduceMotion ? undefined : { rotateX: botRotateX }}
            >
              <motion.div
                className="sl-letter__shade sl-letter__shade--bot"
                style={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: foldShadeOpacity }
                }
                aria-hidden="true"
              />
              <motion.footer
                className="sl-letter__sign"
                style={shouldReduceMotion ? undefined : { opacity: textOpacity }}
              >
                <span className="sl-letter__closing">{closing}</span>
                <span className="sl-letter__signature">{signature}</span>
              </motion.footer>
            </motion.div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
