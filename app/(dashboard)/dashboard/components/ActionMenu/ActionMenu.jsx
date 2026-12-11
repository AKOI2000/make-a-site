"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import "./ActionMenu.scss";

/**
 * A ⋯ button with a small menu. Items: { label, href, external, onSelect,
 * danger }. Arrow keys move between items, Escape and outside clicks close.
 * `align` is "start" (menu grows right from the button) or "end".
 */
export default function ActionMenu({ label, items, align = "start" }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const menuId = useId();

  function getItems() {
    return [...(ref.current?.querySelectorAll('[role="menuitem"]') ?? [])];
  }

  function close({ restoreFocus = false } = {}) {
    setIsOpen(false);
    if (restoreFocus) ref.current?.querySelector("button")?.focus();
  }

  useEffect(() => {
    if (!isOpen) return;

    getItems()[0]?.focus();

    function handlePointerDown(event) {
      if (!ref.current?.contains(event.target)) setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  function handleKeyDown(event) {
    if (!isOpen) return;

    if (event.key === "Escape") {
      event.stopPropagation();
      close({ restoreFocus: true });
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const menuItems = getItems();
      const index = menuItems.indexOf(document.activeElement);
      const step = event.key === "ArrowDown" ? 1 : -1;
      menuItems[(index + step + menuItems.length) % menuItems.length]?.focus();
    }

    if (event.key === "Tab") setIsOpen(false);
  }

  return (
    <div className="action-menu" ref={ref} onKeyDown={handleKeyDown}>
      <button
        type="button"
        className="action-menu__button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="3" cy="8" r="1.3" />
          <circle cx="8" cy="8" r="1.3" />
          <circle cx="13" cy="8" r="1.3" />
        </svg>
      </button>

      <div
        id={menuId}
        className={`action-menu__menu action-menu__menu--${align}`}
        role="menu"
        aria-label={label}
        hidden={!isOpen}
      >
        {items.map((item) => {
          const className = `action-menu__item ${item.danger ? "action-menu__item--danger" : ""}`;

          if (item.href) {
            return (
              <Link
                key={item.label}
                href={item.href}
                className={className}
                role="menuitem"
                onClick={() => close()}
                {...(item.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {item.label}
              </Link>
            );
          }

          return (
            <button
              key={item.label}
              type="button"
              className={className}
              role="menuitem"
              onClick={() => {
                close();
                item.onSelect?.();
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
