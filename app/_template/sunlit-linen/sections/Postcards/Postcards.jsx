"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sunlitStarterWishes } from "../../config";
import "./postcards.scss";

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
        : sunlitStarterWishes;
    return sample.map((item, idx) => ({
      id: item.id ?? `sample-${idx}`,
      name: item.name,
      message: item.message,
      photoUrl: item.url || null,
    }));
  }

  return [];
}

function formatCounter(index, total) {
  const pad = total >= 10 ? 2 : 1;
  return `${String(index + 1).padStart(pad, "0")} / ${String(total).padStart(pad, "0")}`;
}

export default function Postcards({ content, isPreview = false }) {
  const wishes = normaliseWishes(content, isPreview);
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [messageNode, setMessageNode] = useState(null);

  const itemRefs = useRef([]);
  const shouldReduceMotion = useReducedMotion();

  const safeIndex = wishes.length > 0 ? activeIndex % wishes.length : 0;
  const active = wishes[safeIndex] ?? null;

  // Measure overflow against the actual mounted <p> node (handles AnimatePresence
  // mode="wait" delayed mounts, viewport resizes, and late webfont loads).
  useEffect(() => {
    if (!messageNode || expanded) return;

    const measure = () => {
      setHasOverflow(messageNode.scrollHeight > messageNode.clientHeight + 2);
    };

    measure();
    const rafId = requestAnimationFrame(measure);

    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measure);
      observer.observe(messageNode);
    }

    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [messageNode, active?.id, active?.message, expanded]);

  // Keep the active guest visible inside the scrollable name rail (supports 20+ guests cleanly).
  useEffect(() => {
    const btn = itemRefs.current[safeIndex];
    if (btn && typeof btn.scrollIntoView === "function") {
      btn.scrollIntoView({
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
        <section className="sl-wishes sl-wishes--empty" aria-label="Birthday wishes">
          <div className="sl-wishes__empty">
            <h2 className="sl-wishes__empty-title">Leave the first note</h2>
            <p className="sl-wishes__empty-text">
              No wishes yet — add a birthday message and a favourite photo to the guestbook.
            </p>
            <Link
              href={`/${guestbook.slug}/guestbook`}
              className="sl-wishes__empty-cta"
            >
              Sign the guestbook
            </Link>
          </div>
        </section>
      );
    }
    return null;
  }

  const isScrollableList = wishes.length > 6;
  const initial = active.name?.trim()?.charAt(0)?.toUpperCase() || "W";

  function selectIndex(idx) {
    setActiveIndex(idx);
    setExpanded(false);
    setHasOverflow(false);
  }

  function stepPrev() {
    selectIndex((safeIndex - 1 + wishes.length) % wishes.length);
  }

  function stepNext() {
    selectIndex((safeIndex + 1) % wishes.length);
  }

  function handleKeyDown(event) {
    if (wishes.length <= 1) return;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      stepNext();
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      stepPrev();
    }
  }

  return (
    <section
      className="sl-wishes"
      aria-label="Birthday wishes"
      onKeyDown={handleKeyDown}
    >
      <div className="sl-wishes__inner">
        {/* Left: Guest name directory (handles 1 to 20+ guests smoothly) */}
        <div className="sl-wishes__rail">
          <div
            className="sl-wishes__names"
            data-scrollable={isScrollableList}
            data-lenis-prevent={isScrollableList || undefined}
            role="tablist"
            aria-label="Friends"
          >
            {wishes.map((wish, idx) => {
              const isActive = idx === safeIndex;

              return (
                <button
                  key={wish.id ?? idx}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className="sl-wishes__name-btn"
                  data-active={isActive}
                  onClick={() => selectIndex(idx)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sl-active-wish-pill"
                      className="sl-wishes__pill-bg"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", duration: 0.4, bounce: 0.12 }
                      }
                    />
                  )}
                  <span className="sl-wishes__name-label">{wish.name}</span>
                </button>
              );
            })}
          </div>

          {wishes.length > 1 && (
            <div className="sl-wishes__controls">
              <span className="sl-wishes__counter">
                {formatCounter(safeIndex, wishes.length)}
              </span>
              <div className="sl-wishes__nav">
                <button
                  type="button"
                  className="sl-wishes__arrow"
                  onClick={stepPrev}
                  aria-label="Previous wish"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M10 3.5L5.5 8L10 12.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="sl-wishes__arrow"
                  onClick={stepNext}
                  aria-label="Next wish"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 3.5L10.5 8L6 12.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Middle: Generous reading stage with inline expand for long wishes */}
        <div className="sl-wishes__stage">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              className="sl-wishes__copy"
              initial={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            >
              <div
                className="sl-wishes__message-wrap"
                data-truncated={!expanded && hasOverflow}
              >
                <p
                  ref={setMessageNode}
                  className="sl-wishes__message"
                  data-clamped={!expanded}
                >
                  {active.message}
                </p>
              </div>

              <p className="sl-wishes__byline">— {active.name}</p>
            </motion.div>
          </AnimatePresence>

          {!expanded && hasOverflow && (
            <button
              type="button"
              className="sl-wishes__toggle"
              aria-expanded={false}
              onClick={() => setExpanded(true)}
            >
              Read full note
            </button>
          )}

          {expanded && (
            <button
              type="button"
              className="sl-wishes__toggle"
              aria-expanded={true}
              onClick={() => setExpanded(false)}
            >
              Show less
            </button>
          )}
        </div>

        {/* Right: Single crisp portrait frame */}
        <div className="sl-wishes__media" aria-hidden="true">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              className="sl-wishes__media-inner"
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { clipPath: "inset(0 0 100% 0)" }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { clipPath: "inset(0 0 0% 0)" }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { clipPath: "inset(100% 0 0 0)" }
              }
              transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
            >
              {active.photoUrl ? (
                <Image
                  src={active.photoUrl}
                  alt=""
                  fill
                  sizes="(max-width: 900px) 92vw, 380px"
                  unoptimized
                  className="sl-wishes__img"
                />
              ) : (
                <div className="sl-wishes__mono">
                  <span>{initial}</span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
