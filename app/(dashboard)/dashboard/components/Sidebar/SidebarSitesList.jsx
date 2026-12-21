"use client";

import Link from "next/link";

export default function SidebarSitesList({ websites, pathname }) {
  if (websites.length === 0) return null;

  return (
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
  );
}
