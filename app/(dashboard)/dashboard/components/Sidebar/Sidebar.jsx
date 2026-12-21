"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Coffee,
  Globe,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
} from "lucide-react";
import { SUPPORT_URL } from "@/lib/site";
import "./Sidebar.scss";
import { logout } from "./actions";

const navigation = [
  { label: "Overview", href: "/dashboard", Icon: LayoutGrid },
  { label: "My websites", href: "/dashboard/sites", Icon: Globe },
];

// The editor needs the width, so there the sidebar shrinks to icons.
const RAIL_ROUTE = /^\/dashboard\/sites\/[^/]+\/edit$/;

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Exact matches only: a site's editor is marked in the site list instead.
function isNavActive(pathname, href) {
  return pathname === href;
}

export default function Sidebar({ user, websites = [], canCreate = true }) {
  const pathname = usePathname();
  const drawerRef = useRef(null);
  const menuButtonRef = useRef(null);
  const accountRef = useRef(null);

  // Remember which page the drawer and the account menu were opened on.
  // Navigating changes the pathname, so both close without an effect.
  const [drawerPath, setDrawerPath] = useState(null);
  const [accountPath, setAccountPath] = useState(null);
  const isOpen = drawerPath === pathname;
  const isAccountOpen = accountPath === pathname;
  const isRail = RAIL_ROUTE.test(pathname);
  const [railPath, setRailPath] = useState(null);
  const isRailOpen = isRail && railPath === pathname;

  function closeDrawer() {
    setDrawerPath(null);
    menuButtonRef.current?.focus();
  }

  // Escape closes the account menu first, then the drawer.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key !== "Escape") return;

      if (isAccountOpen) {
        setAccountPath(null);
        accountRef.current?.querySelector("button")?.focus();
        return;
      }

      if (isOpen) {
        setDrawerPath(null);
        menuButtonRef.current?.focus();
        return;
      }

      if (isRailOpen) setRailPath(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isAccountOpen, isRailOpen]);

  // The expanded rail overlaps the page; a click outside folds it again.
  useEffect(() => {
    if (!isRailOpen) return;

    function handlePointerDown(event) {
      if (!drawerRef.current?.contains(event.target)) setRailPath(null);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isRailOpen]);

  // A click anywhere outside the account block closes its menu.
  useEffect(() => {
    if (!isAccountOpen) return;

    function handlePointerDown(event) {
      if (!accountRef.current?.contains(event.target)) {
        setAccountPath(null);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isAccountOpen]);

  // While the drawer is open on small screens, focus starts inside it and
  // Tab stays inside it.
  useEffect(() => {
    if (!isOpen) return;

    const drawer = drawerRef.current;
    drawer?.querySelector(".sidebar__close-button")?.focus();

    function trapFocus(event) {
      if (event.key !== "Tab" || !drawer) return;

      const items = [...drawer.querySelectorAll(FOCUSABLE)].filter(
        (element) => element.offsetParent !== null,
      );
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    drawer?.addEventListener("keydown", trapFocus);
    return () => drawer?.removeEventListener("keydown", trapFocus);
  }, [isOpen]);

  const name = user?.name?.trim() || "Your account";
  const initial = name.charAt(0).toUpperCase();

  return (
    <>
      <button
        ref={menuButtonRef}
        type="button"
        className="sidebar__menu-button"
        aria-label="Open navigation menu"
        aria-controls="dashboard-sidebar"
        aria-expanded={isOpen}
        onClick={() => setDrawerPath(pathname)}
      >
        <span />
        <span />
        <span />
      </button>

      <div
        className={`sidebar__overlay ${isOpen ? "sidebar__overlay--open" : ""}`}
        aria-hidden="true"
        onClick={closeDrawer}
      />

      <aside
        ref={drawerRef}
        id="dashboard-sidebar"
        className={`sidebar ${isOpen ? "sidebar--open" : ""} ${isRail ? "sidebar--rail" : ""} ${isRailOpen ? "sidebar--rail-open" : ""}`}
        aria-label="Dashboard navigation"
      >
        <div className="sidebar__top">
          <Link href="/dashboard" className="sidebar__brand">
            Make-A-Site
          </Link>

          {isRail && (
            <button
              type="button"
              className="sidebar__expand"
              aria-expanded={isRailOpen}
              aria-controls="dashboard-sidebar"
              aria-label={isRailOpen ? "Collapse menu" : "Expand menu"}
              title={isRailOpen ? "Collapse menu" : "Expand menu"}
              onClick={() => setRailPath(isRailOpen ? null : pathname)}
            >
              {isRailOpen ? <PanelLeftClose aria-hidden="true" /> : <PanelLeftOpen aria-hidden="true" />}
            </button>
          )}

          <button
            type="button"
            className="sidebar__close-button"
            aria-label="Close navigation menu"
            onClick={closeDrawer}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
            </svg>
          </button>
        </div>

        {canCreate ? (
          <Link href="/dashboard/create" className="sidebar__create" title="New website">
            <Plus aria-hidden="true" />
            <span className="sidebar__text">New website</span>
          </Link>
        ) : (
          <p className="sidebar__limit">
            You have the maximum of {websites.length} websites.
          </p>
        )}

        <nav className="sidebar__nav" aria-label="Dashboard">
          {navigation.map((item) => {
            const isActive = isNavActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar__link ${isActive ? "sidebar__link--active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                title={item.label}
              >
                <item.Icon className="sidebar__icon" aria-hidden="true" />
                <span className="sidebar__text">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {websites.length > 0 && (
          <nav className="sidebar__sites" aria-labelledby="sidebar-sites-heading">
            <h2 id="sidebar-sites-heading" className="sidebar__group-title">
              Your websites
            </h2>

            <ul className="sidebar__site-list">
              {websites.map((website) => {
                const href = `/dashboard/sites/${website.slug}/edit`;
                const isActive = pathname === href;

                return (
                  <li key={website.id}>
                    <Link
                      href={href}
                      className={`sidebar__site ${isActive ? "sidebar__site--active" : ""}`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <span className="sidebar__site-title">
                        {website.title || "Untitled website"}
                      </span>

                      {website.status !== "PUBLISHED" && (
                        <span className="sidebar__site-status">Draft</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className="sidebar__footer">
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="sidebar__coffee"
            title="Buy us a coffee"
          >
            <Coffee className="sidebar__icon" aria-hidden="true" />
            <span className="sidebar__text">Buy us a coffee</span>
          </a>

          {user && (
            <div className="sidebar__account" ref={accountRef}>
              <button
                type="button"
                className="sidebar__account-button"
                aria-haspopup="menu"
                aria-expanded={isAccountOpen}
                aria-controls="sidebar-account-menu"
                onClick={() =>
                  setAccountPath(isAccountOpen ? null : pathname)
                }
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
                  <span className="sidebar__avatar sidebar__avatar--fallback" aria-hidden="true">
                    {initial}
                  </span>
                )}

                <span className="sidebar__account-text">
                  <span className="sidebar__account-name">{name}</span>
                  {user.email && (
                    <span className="sidebar__account-email">{user.email}</span>
                  )}
                </span>

                <svg className="sidebar__account-more" viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="3" cy="8" r="1.3" />
                  <circle cx="8" cy="8" r="1.3" />
                  <circle cx="13" cy="8" r="1.3" />
                </svg>
              </button>

              <div
                id="sidebar-account-menu"
                className={`sidebar__menu ${isAccountOpen ? "sidebar__menu--open" : ""}`}
                role="menu"
                aria-label="Account"
                hidden={!isAccountOpen}
              >
                <form action={logout}>
                  <button type="submit" className="sidebar__menu-item" role="menuitem">
                    Log out
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
