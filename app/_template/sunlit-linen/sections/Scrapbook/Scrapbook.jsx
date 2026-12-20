"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { sunlitStarterMemories } from "../../config";
import { useLenis } from "@/app/_context/LenisProvider";
import "./scrapbook.scss";

const LEGACY_MEMORY_URLS = new Set([
  "/memory-1.jpeg",
  "/memory-2.jpeg",
  "/memory-3.jpeg",
  "/memory-4.jpeg",
]);

export default function Scrapbook({ content, isPreview = false }) {
  const provided = Array.isArray(content?.memories) ? content.memories : [];
  const usesLegacyPlaceholders =
    provided.length > 0 &&
    provided.every((item) => LEGACY_MEMORY_URLS.has(item.imagelink));
  const memories =
    provided.length > 0 && !usesLegacyPlaceholders
      ? provided
      : isPreview
        ? sunlitStarterMemories
        : [];

  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [maxShift, setMaxShift] = useState(0);
  const [activePhoto, setActivePhoto] = useState(null);

  const shouldReduceMotion = useReducedMotion();
  const lenis = useLenis();

  // Measure real horizontal overflow across ALL screen sizes (desktop, tablet, mobile, preview iframe)
  // and re-measure when natural-dimension images finish loading.
  const measure = useCallback(() => {
    if (!viewportRef.current || !trackRef.current) {
      setMaxShift(0);
      return;
    }

    const overflow =
      trackRef.current.scrollWidth - viewportRef.current.clientWidth;
    setMaxShift(Math.max(0, overflow + 32));
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [memories.length, measure]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Live Lenis scroll velocity drives subtle film lean (skewX) while gliding.
  const rawVelocity = useMotionValue(0);
  const smoothVelocity = useSpring(rawVelocity, {
    stiffness: 180,
    damping: 26,
    mass: 0.35,
  });

  useEffect(() => {
    if (!lenis || shouldReduceMotion) return;

    function onScroll({ velocity }) {
      rawVelocity.set(Math.max(-18, Math.min(18, velocity)));
    }

    lenis.on("scroll", onScroll);
    return () => lenis.off("scroll", onScroll);
  }, [lenis, rawVelocity, shouldReduceMotion]);

  const x = useTransform(scrollYProgress, [0.04, 0.96], [0, -maxShift]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const velocitySkew = useTransform(smoothVelocity, [-18, 0, 18], [1.8, 0, -1.8]);

  useEffect(() => {
    if (!lenis) return;
    if (activePhoto) lenis.stop();
    else lenis.start();
    return () => lenis.start();
  }, [activePhoto, lenis]);

  useEffect(() => {
    if (!activePhoto) return;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") setActivePhoto(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [activePhoto]);

  if (memories.length === 0) return null;

  const usePinnedHorizontal = !shouldReduceMotion && maxShift > 0;
  const scrollHeight = usePinnedHorizontal
    ? `${Math.max(185, Math.round(115 + maxShift / 5.5))}dvh`
    : undefined;

  return (
    <section
      ref={sectionRef}
      className="sl-reel"
      style={scrollHeight ? { height: scrollHeight } : undefined}
      aria-label="Photo memories"
    >
      <div className="sl-reel__sticky">
        <div className="sl-reel__stage">
          <div className="sl-reel__left">
            <span className="sl-reel__vertical" aria-hidden="true">
              Memories +
            </span>

            <motion.div
              className="sl-reel__dial"
              style={usePinnedHorizontal ? { rotate: ringRotate } : undefined}
              aria-hidden="true"
            >
              <span>Slide</span>
            </motion.div>

            <p className="sl-reel__anchor" aria-hidden="true">
              years.
            </p>
          </div>

          <div className="sl-reel__viewport" ref={viewportRef}>
            <motion.div
              ref={trackRef}
              className="sl-reel__track"
              style={
                usePinnedHorizontal ? { x, skewX: velocitySkew } : undefined
              }
            >
              {memories.map((item, index) => (
                <figure key={item.id ?? index} className="sl-reel__card">
                  <button
                    type="button"
                    className="sl-reel__trigger"
                    onClick={() => setActivePhoto(item)}
                    aria-label={
                      item.caption
                        ? `Inspect photo: ${item.caption}`
                        : "Inspect photo"
                    }
                  >
                    <Image
                      src={item.imagelink}
                      alt={
                        item.imageAlt || item.caption || "A birthday memory"
                      }
                      width={0}
                      height={0}
                      sizes="(max-width: 768px) 78vw, 440px"
                      unoptimized
                      onLoad={measure}
                      className="sl-reel__img"
                    />
                  </button>

                  {item.caption && (
                    <figcaption className="sl-reel__caption">
                      {item.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {activePhoto && (
          <motion.div
            className="sl-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActivePhoto(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption || "Photograph detail"}
          >
            <button
              type="button"
              className="sl-lightbox__close"
              onClick={() => setActivePhoto(null)}
              aria-label="Close photograph"
            >
              Close
            </button>

            <motion.figure
              className="sl-lightbox__frame"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              onClick={(event) => event.stopPropagation()}
            >
              <Image
                src={activePhoto.imagelink}
                alt={
                  activePhoto.imageAlt ||
                  activePhoto.caption ||
                  "Birthday memory"
                }
                width={0}
                height={0}
                sizes="92vw"
                unoptimized
                className="sl-lightbox__img"
              />
              {activePhoto.caption && (
                <figcaption className="sl-lightbox__caption">
                  {activePhoto.caption}
                </figcaption>
              )}
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
