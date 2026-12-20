"use client";

import { useScroll } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import WishCard from "@/app/components/WishCard/WishCard";
import { cards as starterWishes } from "@/app/lib/content";
import "./wishes.scss";

export default function Wishes({ content, isPreview = false }) {
  const ref = useRef(null);
  const guestbook = content?.guestbook;
  const liveWishes = Array.isArray(guestbook?.wishes) ? guestbook.wishes : [];

  const wishes =
    liveWishes.length > 0
      ? liveWishes.map((wish) => ({
          id: wish.id,
          name: wish.guestName,
          message: wish.message,
          relation: null,
          url: wish.photoUrl || null,
        }))
      : isPreview && guestbook?.status !== "CLOSED"
        ? starterWishes
        : [];

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  if (wishes.length === 0) {
    if (!isPreview && guestbook?.status === "OPEN" && guestbook?.slug) {
      return (
        <section className="wishes-empty" aria-label="Birthday wishes">
          <div className="wishes-empty__card">
            <h2 className="wishes-empty__title">Birthday wishes</h2>
            <p className="wishes-empty__text">
              No wishes yet — be the first to leave a birthday note.
            </p>
            <Link
              href={`/${guestbook.slug}/guestbook`}
              className="wishes-empty__cta"
            >
              Sign the guestbook
            </Link>
          </div>
        </section>
      );
    }
    return null;
  }

  return (
    <div ref={ref} className="wishes">
      {wishes.map((wish, index) => {
        const targetScale = 1 - (wishes.length - index) * 0.09;

        return (
          <WishCard
            key={wish.id ?? index}
            index={index}
            card={wish}
            range={[(index * (100 / wishes.length)) / 100, 1]}
            targetScale={targetScale}
            progress={scrollYProgress}
          />
        );
      })}
    </div>
  );
}
