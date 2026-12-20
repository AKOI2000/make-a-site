"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cherryStarterWishes } from "../../config";
import "./party-wall.scss";

const LEGACY_WISH_URLS = new Set([
  "/wish-1.jpeg",
  "/wish-2.jpeg",
  "/wish-3.jpeg",
]);

function normaliseWishes(content, isPreview) {
  const liveWishes = content?.guestbook?.wishes ?? [];
  if (liveWishes.length > 0) {
    return liveWishes.map((wish) => ({
      id: wish.id,
      name: wish.guestName,
      message: wish.message,
      photoUrl: wish.photoUrl || null,
    }));
  }

  if (isPreview && content?.guestbook?.status !== "CLOSED") {
    const fallback = Array.isArray(content?.fallbackWishes)
      ? content.fallbackWishes
      : [];
    const usesLegacyPlaceholders =
      fallback.length > 0 &&
      fallback.every(
        (item) =>
          LEGACY_WISH_URLS.has(item.url) || item.name === "Your name here",
      );
    const sample =
      fallback.length > 0 && !usesLegacyPlaceholders
        ? fallback
        : cherryStarterWishes;
    return sample.map((item, idx) => ({
      id: item.id ?? `ch-sample-${idx}`,
      name: item.name,
      message: item.message,
      photoUrl: item.url || null,
    }));
  }

  return [];
}

function formatCounter(index, total) {
  return `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

export default function PartyWall({ content, isPreview = false }) {
  const wishes = normaliseWishes(content, isPreview);
  const [activeIndex, setActiveIndex] = useState(0);
  const pillRefs = useRef([]);
  const shouldReduceMotion = useReducedMotion();

  const safeIndex = wishes.length > 0 ? activeIndex % wishes.length : 0;
  const active = wishes[safeIndex] ?? null;

  // Keep the active guest pill visible inside the horizontal bar (supports 20+ guests cleanly).
  useEffect(() => {
    const node = pillRefs.current[safeIndex];
    if (node && typeof node.scrollIntoView === "function") {
      node.scrollIntoView({
        block: "nearest",
        inline: "nearest",
        behavior: shouldReduceMotion ? "auto" : "smooth",
      });
    }
  }, [safeIndex, shouldReduceMotion]);

  if (wishes.length === 0 || !active) {
    const guestbook = content?.guestbook;
    if (!isPreview && guestbook?.status === "OPEN" && guestbook?.slug) {
      return (
        <div className="vc-wishes-wrap">
          <svg
            className="vc-torn-seam"
            viewBox="0 0 1440 44"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 44 H1440 V16 L1360 26 L1280 12 L1190 24 L1110 8 L1020 22 L930 14 L840 28 L750 10 L660 24 L570 12 L480 26 L390 10 L300 24 L210 14 L120 26 L40 12 L0 22 Z"
              fill="#EB0E78"
            />
          </svg>
          <section className="vc-wishes" aria-label="Birthday wishes">
            <div className="vc-wishes__wrap">
              <div className="vc-stage vc-stage--empty">
                <h2 className="vc-wishes__title">LOVE NOTES.</h2>
                <p className="vc-stage__empty-text">
                  No notes yet — be the first to leave a birthday wish.
                </p>
                <Link
                  href={`/${guestbook.slug}/guestbook`}
                  className="vc-stage__empty-cta"
                >
                  Sign the guestbook
                </Link>
              </div>
            </div>
          </section>
        </div>
      );
    }
    return null;
  }

  const initial = active.name?.trim()?.charAt(0)?.toUpperCase() || "C";

  function stepPrev() {
    setActiveIndex((safeIndex - 1 + wishes.length) % wishes.length);
  }

  function stepNext() {
    setActiveIndex((safeIndex + 1) % wishes.length);
  }

  function handleKeyDown(event) {
    if (wishes.length <= 1) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      stepNext();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      stepPrev();
    }
  }

  return (
    <div className="vc-wishes-wrap">
      <svg
        className="vc-torn-seam"
        viewBox="0 0 1440 44"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 44 H1440 V16 L1360 26 L1280 12 L1190 24 L1110 8 L1020 22 L930 14 L840 28 L750 10 L660 24 L570 12 L480 26 L390 10 L300 24 L210 14 L120 26 L40 12 L0 22 Z"
          fill="#EB0E78"
        />
      </svg>

      <section
        className="vc-wishes"
        aria-label="Birthday wishes"
        onKeyDown={handleKeyDown}
      >
        <div className="vc-wishes__wrap">
          <div className="vc-wishes__head">
            <h2 className="vc-wishes__title">LOVE NOTES.</h2>
            <span className="vc-wishes__count">
              {formatCounter(safeIndex, wishes.length)}
            </span>
          </div>

          <div className="vc-stage">
            <div className="vc-stage__top">
              <div
                className="vc-stage__names"
                role="tablist"
                aria-label="Friends"
                data-lenis-prevent
              >
                {wishes.map((wish, idx) => {
                  const isActive = idx === safeIndex;

                  return (
                    <button
                      key={wish.id ?? idx}
                      ref={(el) => {
                        pillRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className="vc-stage__pill"
                      data-active={isActive}
                      onClick={() => setActiveIndex(idx)}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="vc-active-wish-pill"
                          className="vc-stage__pill-bg"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: "spring", duration: 0.38, bounce: 0.14 }
                          }
                        />
                      )}
                      <span className="vc-stage__pill-label">{wish.name}</span>
                    </button>
                  );
                })}
              </div>

              {wishes.length > 1 && (
                <div className="vc-stage__nav">
                  <button
                    type="button"
                    className="vc-stage__arrow"
                    onClick={stepPrev}
                    aria-label="Previous wish"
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
                    className="vc-stage__arrow"
                    onClick={stepNext}
                    aria-label="Next wish"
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

            <div className="vc-stage__body">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  className="vc-stage__copy"
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }
                  }
                  transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                >
                  <p className="vc-stage__quote" data-lenis-prevent>
                    {active.message}
                  </p>
                  <p className="vc-stage__author">{active.name}</p>
                </motion.div>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`photo-${active.id}`}
                  className="vc-polaroid"
                  aria-hidden="true"
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, rotate: -2, scale: 0.96 }
                  }
                  animate={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 1, rotate: 2.4, scale: 1 }
                  }
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, rotate: 5, scale: 0.96 }
                  }
                  transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
                >
                  <div className="vc-polaroid__img">
                    {active.photoUrl ? (
                      <Image
                        src={active.photoUrl}
                        alt=""
                        fill
                        sizes="(max-width: 880px) 84vw, 310px"
                        unoptimized
                        className="vc-polaroid__photo"
                      />
                    ) : (
                      <div className="vc-polaroid__mono">
                        <span>{initial}</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
