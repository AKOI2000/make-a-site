"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { voltStarterWishes } from "../../config";
import "./contributors.scss";

const PAGE_SIZE = 5;
const LEGACY_WISH_URLS = new Set([
  "/wish-1.jpeg",
  "/wish-2.jpeg",
  "/wish-3.jpeg",
]);
const INDENT_CLASSES = ["indent-0", "indent-1", "indent-2", "indent-3", "indent-4"];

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
        : voltStarterWishes;
    return sample.map((item, idx) => ({
      id: item.id ?? `volt-sample-${idx}`,
      name: item.name,
      message: item.message,
      photoUrl: item.url || null,
    }));
  }

  return [];
}

function RowGlyph({ index }) {
  const variant = index % 4;

  if (variant === 0) {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        <rect x="2" y="2" width="3.5" height="3.5" />
        <rect x="8.5" y="2" width="3.5" height="3.5" />
        <rect x="2" y="8.5" width="3.5" height="3.5" />
        <rect x="8.5" y="8.5" width="3.5" height="3.5" />
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M7 1.5V12.5M1.5 7H12.5" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (variant === 2) {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="7" cy="7" r="1.6" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="10" height="10" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export default function Contributors({ content, isPreview = false }) {
  const wishes = normaliseWishes(content, isPreview);
  const [page, setPage] = useState(0);
  const [activeId, setActiveId] = useState(wishes[0]?.id ?? null);
  const shouldReduceMotion = useReducedMotion();

  if (wishes.length === 0) {
    const guestbook = content?.guestbook;
    if (!isPreview && guestbook?.status === "OPEN" && guestbook?.slug) {
      return (
        <section className="bi-wishes" aria-label="Birthday wishes">
          <div className="bi-wishes__empty">
            <h2 className="bi-wishes__title">YOUR PEOPLE SPOKE</h2>
            <p className="bi-wishes__empty-text">
              No wishes yet — be the first to sign the guestbook.
            </p>
            <Link
              href={`/${guestbook.slug}/guestbook`}
              className="bi-wishes__empty-cta"
            >
              SIGN THE GUESTBOOK
            </Link>
          </div>
        </section>
      );
    }
    return null;
  }

  const totalPages = Math.ceil(wishes.length / PAGE_SIZE);
  const safePage = Math.min(page, totalPages - 1);
  const start = safePage * PAGE_SIZE;
  const pageWishes = wishes.slice(start, start + PAGE_SIZE);

  // Ensure an active row exists on the current page unless user collapsed all rows.
  const resolvedActiveId =
    activeId && pageWishes.some((item) => item.id === activeId)
      ? activeId
      : pageWishes[0]?.id ?? null;

  function goToPage(nextPage) {
    const clamped = Math.max(0, Math.min(totalPages - 1, nextPage));
    setPage(clamped);
    const firstOnPage = wishes[clamped * PAGE_SIZE];
    setActiveId(firstOnPage?.id ?? null);
  }

  return (
    <section className="bi-wishes" aria-label="Birthday wishes">
      <div className="bi-wishes__head">
        <h2 className="bi-wishes__title">YOUR PEOPLE SPOKE</h2>
        <span className="bi-wishes__count">
          [ {String(wishes.length).padStart(2, "0")} NOTES ]
        </span>
      </div>

      <div className="bi-ledger" role="list">
        {pageWishes.map((wish, localIdx) => {
          const globalIdx = start + localIdx;
          const isActive = wish.id === resolvedActiveId;
          const indentClass = INDENT_CLASSES[localIdx % INDENT_CLASSES.length];

          return (
            <div
              key={wish.id}
              role="listitem"
              className={`bi-ledger__row bi-ledger__row--${indentClass}`}
              data-active={isActive}
            >
              <button
                type="button"
                className="bi-ledger__bar"
                aria-expanded={isActive}
                onClick={() => setActiveId(isActive ? null : wish.id)}
              >
                <span className="bi-ledger__mark">
                  <RowGlyph index={globalIdx} />
                </span>

                <span className="bi-ledger__name-wrap">
                  <span className="bi-ledger__idx">
                    {String(globalIdx + 1).padStart(2, "0")}
                  </span>
                  <span className="bi-ledger__name">{wish.name}</span>
                </span>

                <span className="bi-ledger__chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M8 3V13M8 13L3.5 8.5M8 13L12.5 8.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isActive && (
                  <motion.div
                    className="bi-ledger__drawer"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { height: 0, opacity: 0 }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { height: "auto", opacity: 1 }
                    }
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { height: 0, opacity: 0 }
                    }
                    transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <div
                      className="bi-ledger__body"
                      data-has-photo={Boolean(wish.photoUrl)}
                    >
                      <p
                        className="bi-ledger__wish"
                        data-lenis-prevent
                      >
                        {wish.message}
                      </p>

                      {wish.photoUrl && (
                        <div className="bi-ledger__photo">
                          <Image
                            src={wish.photoUrl}
                            alt={wish.name}
                            fill
                            sizes="(max-width: 768px) 90vw, 280px"
                            unoptimized
                            className="bi-ledger__img"
                          />
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Shown automatically when there are 6–20+ wishes so the ledger stays compact and punchy. */}
      {totalPages > 1 && (
        <nav className="bi-ledger__pager" aria-label="Wishes pages">
          <button
            type="button"
            className="bi-ledger__page-step"
            onClick={() => goToPage(safePage - 1)}
            disabled={safePage === 0}
          >
            PREV
          </button>

          <div className="bi-ledger__pages">
            {Array.from({ length: totalPages }, (_, idx) => {
              const rangeStart = idx * PAGE_SIZE + 1;
              const rangeEnd = Math.min((idx + 1) * PAGE_SIZE, wishes.length);
              const label = `${String(rangeStart).padStart(2, "0")}–${String(rangeEnd).padStart(2, "0")}`;

              return (
                <button
                  key={idx}
                  type="button"
                  className="bi-ledger__page-btn"
                  data-active={idx === safePage}
                  onClick={() => goToPage(idx)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="bi-ledger__page-step"
            onClick={() => goToPage(safePage + 1)}
            disabled={safePage === totalPages - 1}
          >
            NEXT
          </button>
        </nav>
      )}
    </section>
  );
}
