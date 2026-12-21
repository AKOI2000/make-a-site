"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { logout } from "./actions";

export default function SidebarAccountMenu({ user, isOpen, onToggle, onClose }) {
  const accountRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event) {
      if (!accountRef.current?.contains(event.target)) onClose();
    }

    function handleKeyDown(event) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onClose();
      accountRef.current?.querySelector("button")?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isOpen, onClose]);

  if (!user) return null;

  const name = user.name?.trim() || "Your account";
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="sidebar__account" ref={accountRef}>
      <button
        type="button"
        className="sidebar__account-button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="sidebar-account-menu"
        onClick={onToggle}
      >
        {user.image ? (
          <Image
            className="sidebar__avatar"
            src={user.image}
            alt=""
            width={32}
            height={32}
          />
        ) : (
          <span
            className="sidebar__avatar sidebar__avatar--fallback"
            aria-hidden="true"
          >
            {initial}
          </span>
        )}

        <span className="sidebar__account-text">
          <span className="sidebar__account-name">{name}</span>
          {user.email && (
            <span className="sidebar__account-email">{user.email}</span>
          )}
        </span>

        <svg
          className="sidebar__account-more"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <circle cx="3" cy="8" r="1.3" />
          <circle cx="8" cy="8" r="1.3" />
          <circle cx="13" cy="8" r="1.3" />
        </svg>
      </button>

      <div
        id="sidebar-account-menu"
        className={`sidebar__menu ${isOpen ? "sidebar__menu--open" : ""}`}
        role="menu"
        aria-label="Account"
        hidden={!isOpen}
      >
        <form action={logout}>
          <button type="submit" className="sidebar__menu-item" role="menuitem">
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
