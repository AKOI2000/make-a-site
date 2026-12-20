"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { cherryStarterMemories } from "../../config";
import { useLenis } from "@/app/_context/LenisProvider";
import "./photo-booth.scss";

const PAGE_SIZE = 3;
const MAT_TONES = ["pink", "ink", "blush"];
const LEGACY_MEMORY_URLS = new Set([
  "/memory-1.jpeg",
  "/memory-2.jpeg",
  "/memory-3.jpeg",
  "/memory-4.jpeg",
]);

function formatNum(value) {
  return String(value).padStart(2, "0");
}

export default function PhotoBooth({ content, isPreview = false }) {
  const provided = Array.isArray(content?.memories) ? content.memories : [];
  const usesLegacyPlaceholders =
    provided.length > 0 &&
    provided.every((item) => LEGACY_MEMORY_URLS.has(item.imagelink));
  const memories =
    provided.length > 0 && !usesLegacyPlaceholders
      ? provided
      : isPreview
        ? cherryStarterMemories
        : [];

  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [activePhoto, setActivePhoto] = useState(null);

  const shouldReduceMotion = useReducedMotion();
  const lenis = useLenis();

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

  const totalPages = Math.ceil(memories.length / PAGE_SIZE);
  const safePage = Math.min(page, totalPages - 1);
  const start = safePage * PAGE_SIZE;
  const visible = memories.slice(start, start + PAGE_SIZE);
  const rangeEnd = Math.min(start + PAGE_SIZE, memories.length);

  function goToPage(nextPage, nextDirection) {
    const wrapped = (nextPage + totalPages) % totalPages;
    setDirection(nextDirection);
    setPage(wrapped);
  }

  return (
    <section className="vc-lookbook" aria-label="Photo memories">
      <div className="vc-lookbook__inner">
        <div className="vc-lookbook__head">
          <h2 className="vc-lookbook__title">
            THE LOOKBOOK.
            <span>ZERO QUIET.</span>
          </h2>

          {totalPages > 1 && (
            <div className="vc-lookbook__controls">
              <span className="vc-lookbook__counter">
                {formatNum(start + 1)}–{formatNum(rangeEnd)} /{" "}
                {formatNum(memories.length)}
              </span>

              <button
                type="button"
                className="vc-lookbook__btn"
                onClick={() => goToPage(safePage - 1, -1)}
                aria-label="Previous lookbook spread"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M10 3.5L5.5 8L10 12.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <button
                type="button"
                className="vc-lookbook__btn"
                onClick={() => goToPage(safePage + 1, 1)}
                aria-label="Next lookbook spread"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M6 3.5L10.5 8L6 12.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          )}
        </div>

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={safePage}
            className="vc-lookbook__grid"
            data-count={visible.length}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction * 24 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction * -24 }
            }
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
          >
            {visible.map((item, localIdx) => {
              const globalIdx = start + localIdx;
              const tone = MAT_TONES[globalIdx % MAT_TONES.length];

              return (
                <figure key={item.id ?? globalIdx} className="vc-card">
                  <button
                    type="button"
                    className={`vc-card__mat vc-card__mat--${tone}`}
                    onClick={() => setActivePhoto(item)}
                    aria-label={
                      item.caption
                        ? `Inspect photo: ${item.caption}`
                        : "Inspect photo"
                    }
                  >
                    <span className="vc-card__frame">
                      <Image
                        src={item.imagelink}
                        alt={
                          item.imageAlt || item.caption || "A birthday memory"
                        }
                        width={0}
                        height={0}
                        sizes="(max-width: 880px) 84vw, 360px"
                        unoptimized
                        className="vc-card__img"
                      />
                    </span>
                  </button>

                  <figcaption className="vc-card__meta">
                    <span className="vc-card__caption">
                      {item.caption || "A birthday memory"}
                    </span>
                    <span className="vc-card__num">
                      {formatNum(globalIdx + 1)}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {activePhoto && (
          <motion.div
            className="vc-lightbox"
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
              className="vc-lightbox__close"
              onClick={() => setActivePhoto(null)}
              aria-label="Close photograph"
            >
              Close
            </button>

            <motion.figure
              className="vc-lightbox__frame"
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
                className="vc-lightbox__img"
              />
              {activePhoto.caption && (
                <figcaption className="vc-lightbox__caption">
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
