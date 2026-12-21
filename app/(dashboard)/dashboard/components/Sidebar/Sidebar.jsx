"use client";

import { useEffect, useRef, useState } from "react";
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
import SidebarAccountMenu from "./SidebarAccountMenu";
import SidebarSitesList from "./SidebarSitesList";
import "./Sidebar.scss";

const navigation = [
  { label: "Overview", href: "/dashboard", Icon: LayoutGrid },
  { label: "My websites", href: "/dashboard/sites", Icon: Globe },
];

// The editor needs the width, so there the sidebar shrinks to icons.
const RAIL_ROUTE = /^\/dashboard\/sites\/[^/]+\/edit$/;

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Sidebar({ user, websites = [], canCreate = true }) {
  const pathname = usePathname();
  const drawerRef = useRef(null);
  const menuButtonRef = useRef(null);

  // Remember which page each menu was opened on so navigating closes them automatically.
  const [drawerPath, setDrawerPath] = useState(null);
  const [accountPath, setAccountPath] = useState(null);
  const [railPath, setRailPath] = useState(null);

  const isOpen = drawerPath === pathname;
  const isAccountOpen = accountPath === pathname;
  const isRail = RAIL_ROUTE.test(pathname);
  const isRailOpen = isRail && railPath === pathname;

  function closeDrawer() {
    setDrawerPath(null);
    menuButtonRef.current?.focus();
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key !== "Escape") return;

      if (isOpen) {
        setDrawerPath(null);
        menuButtonRef.current?.focus();
        return;
      }

      if (isRailOpen) setRailPath(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isRailOpen]);

  useEffect(() => {
    if (!isRailOpen) return;

    function handlePointerDown(event) {
      if (!drawerRef.current?.contains(event.target)) setRailPath(null);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isRailOpen]);

  // Trap focus inside the mobile drawer while open.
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
              {isRailOpen ? (
                <PanelLeftClose aria-hidden="true" />
              ) : (
                <PanelLeftOpen aria-hidden="true" />
              )}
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
          <Link
            href="/dashboard/create"
            className="sidebar__create"
            title="New website"
          >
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
            const isActive = pathname === item.href;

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

        <SidebarSitesList websites={websites} pathname={pathname} />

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

          <SidebarAccountMenu
            user={user}
            isOpen={isAccountOpen}
            onToggle={() => setAccountPath(isAccountOpen ? null : pathname)}
            onClose={() => setAccountPath(null)}
          />
        </div>
      </aside>
    </>
  );
}
