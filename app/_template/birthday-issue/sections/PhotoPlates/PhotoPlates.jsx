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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { voltStarterMemories } from "../../config";
import { useLenis } from "@/app/_context/LenisProvider";
import "./photo-plates.scss";

const LEGACY_MEMORY_URLS = new Set([
  "/memory-1.jpeg",
  "/memory-2.jpeg",
  "/memory-3.jpeg",
  "/memory-4.jpeg",
]);

function formatIndex(num) {
  return String(num + 1).padStart(2, "0");
}

export default function PhotoPlates({ content, isPreview = false }) {
  const memories = useMemo(() => {
    const provided = Array.isArray(content?.memories) ? content.memories : [];
    const usesLegacyPlaceholders =
      provided.length > 0 &&
      provided.every((item) => LEGACY_MEMORY_URLS.has(item.imagelink));
    return provided.length > 0 && !usesLegacyPlaceholders
      ? provided
      : isPreview
        ? voltStarterMemories
        : [];
  }, [content?.memories, isPreview]);

  const useDualTracks = memories.length >= 4;
  const topRow = useMemo(
    () =>
      useDualTracks
        ? memories
            .map((item, idx) => ({ item, idx }))
            .filter(({ idx }) => idx % 2 === 0)
        : memories.map((item, idx) => ({ item, idx })),
    [memories, useDualTracks],
  );
  const bottomRow = useMemo(
    () =>
      useDualTracks
        ? memories
            .map((item, idx) => ({ item, idx }))
            .filter(({ idx }) => idx % 2 === 1)
        : [],
    [memories, useDualTracks],
  );

  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const topTrackRef = useRef(null);
  const bottomTrackRef = useRef(null);

  const [motionBounds, setMotionBounds] = useState({
    topFrom: 0,
    topTo: 0,
    bottomFrom: 0,
    bottomTo: 0,
  });
  const [activePhoto, setActivePhoto] = useState(null);

  const shouldReduceMotion = useReducedMotion();
  const lenis = useLenis();

  // Measure real horizontal overflow for both opposing tracks (handles 3 to 20+ photos cleanly).
  const measure = useCallback(() => {
    if (!viewportRef.current) {
      setMotionBounds({ topFrom: 0, topTo: 0, bottomFrom: 0, bottomTo: 0 });
      return;
    }

    const viewW = viewportRef.current.clientWidth;
    const topW = topTrackRef.current?.scrollWidth ?? 0;
    const botW = bottomTrackRef.current?.scrollWidth ?? 0;

    const topOverflow = Math.max(0, topW - viewW + 32);
    const botOverflow = Math.max(0, botW - viewW + 32);

    // When a row overflows, glide across its full overflow; when a row fits on wide screens,
    // glide smoothly within the visible frame in opposite directions so nothing clips off-edge.
    const topSlack = Math.max(0, viewW - topW);
    const botSlack = Math.max(0, viewW - botW);
    const fallbackDrift = Math.min(180, Math.round(viewW * 0.14));

    const topFrom = topOverflow > 0 ? 0 : Math.min(fallbackDrift, Math.round(topSlack * 0.45));
    const topTo = topOverflow > 0 ? -topOverflow : 0;

    const bottomFrom = botOverflow > 0 ? -botOverflow : 0;
    const bottomTo = botOverflow > 0 ? 0 : Math.min(fallbackDrift, Math.round(botSlack * 0.45));

    setMotionBounds({ topFrom, topTo, bottomFrom, bottomTo });
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (topTrackRef.current) ro.observe(topTrackRef.current);
    if (bottomTrackRef.current) ro.observe(bottomTrackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [memories.length, measure]);

  // Direct scrollYProgress stays 1:1 with LenisProvider's smoothed frame loop.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Live Lenis scroll velocity drives subtle opposing film lean on the two tracks.
  const rawVelocity = useMotionValue(0);
  const smoothVelocity = useSpring(rawVelocity, {
    stiffness: 190,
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

  // Top track glides LEFT; bottom track glides RIGHT.
  const topX = useTransform(
    scrollYProgress,
    [0.04, 0.96],
    [motionBounds.topFrom, motionBounds.topTo],
  );
  const bottomX = useTransform(
    scrollYProgress,
    [0.04, 0.96],
    [motionBounds.bottomFrom, motionBounds.bottomTo],
  );
  const topSkew = useTransform(smoothVelocity, [-18, 0, 18], [1.6, 0, -1.6]);
  const bottomSkew = useTransform(smoothVelocity, [-18, 0, 18], [-1.6, 0, 1.6]);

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

  const maxShift = Math.max(
    Math.abs(motionBounds.topTo - motionBounds.topFrom),
    Math.abs(motionBounds.bottomTo - motionBounds.bottomFrom),
  );
  const usePinned = !shouldReduceMotion && maxShift > 0;
  const scrollHeight = usePinned
    ? `${Math.max(190, Math.round(125 + maxShift / 5.2))}dvh`
    : undefined;

  return (
    <section
      ref={sectionRef}
      className="bi-tracks"
      style={scrollHeight ? { height: scrollHeight } : undefined}
      aria-label="Photo memories"
    >
      <div className="bi-tracks__sticky">
        <div className="bi-tracks__head">
          <h2 className="bi-tracks__title">
            THE ARCHIVE <span>WORTH KEEPING.</span>
          </h2>
          <span className="bi-tracks__count">
            [ {String(memories.length).padStart(2, "0")} SHOTS ]
          </span>
        </div>

        <div className="bi-tracks__viewport" ref={viewportRef}>
          <motion.div
            ref={topTrackRef}
            className="bi-tracks__row bi-tracks__row--top"
            style={usePinned ? { x: topX, skewX: topSkew } : undefined}
          >
            {topRow.map(({ item, idx }) => (
              <PhotoCard
                key={item.id ?? idx}
                item={item}
                idx={idx}
                onSelect={setActivePhoto}
                onLoad={measure}
              />
            ))}
          </motion.div>

          {useDualTracks && bottomRow.length > 0 && (
            <motion.div
              ref={bottomTrackRef}
              className="bi-tracks__row bi-tracks__row--bottom"
              style={usePinned ? { x: bottomX, skewX: bottomSkew } : undefined}
            >
              {bottomRow.map(({ item, idx }) => (
                <PhotoCard
                  key={item.id ?? idx}
                  item={item}
                  idx={idx}
                  onSelect={setActivePhoto}
                  onLoad={measure}
                />
              ))}
            </motion.div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {activePhoto && (
          <motion.div
            className="bi-lightbox"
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
              className="bi-lightbox__close"
              onClick={() => setActivePhoto(null)}
              aria-label="Close photograph"
            >
              CLOSE
            </button>

            <motion.figure
              className="bi-lightbox__frame"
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
                className="bi-lightbox__img"
              />
              {activePhoto.caption && (
                <figcaption className="bi-lightbox__caption">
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

function PhotoCard({ item, idx, onSelect, onLoad }) {
  return (
    <figure className="bi-shot">
      <button
        type="button"
        className="bi-shot__trigger"
        onClick={() => onSelect(item)}
        aria-label={
          item.caption ? `Inspect photo: ${item.caption}` : "Inspect photo"
        }
      >
        <Image
          src={item.imagelink}
          alt={item.imageAlt || item.caption || "A birthday memory"}
          width={0}
          height={0}
          sizes="(max-width: 768px) 66vw, 360px"
          unoptimized
          onLoad={onLoad}
          className="bi-shot__img"
        />
      </button>

      <figcaption className="bi-shot__meta">
        <span className="bi-shot__num">{formatIndex(idx)}</span>
        {item.caption && <span className="bi-shot__caption">{item.caption}</span>}
      </figcaption>
    </figure>
  );
}
