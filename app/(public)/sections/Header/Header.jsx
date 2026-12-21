import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import "./header.scss";

export default function Header({
  variant = "landing",
  tone = "paper",
  activePath = "",
}) {
  if (variant === "subpage") {
    return (
      <header className={`subpage-nav subpage-nav--${tone}`}>
        <div className="subpage-nav__inner">
          <Link href="/" className="subpage-nav__brand" aria-label="Make-A-Site home">
            Make-A-Site<span>.</span>
          </Link>

          <nav className="subpage-nav__links" aria-label="Primary">
            <Link
              href="/templates"
              className="subpage-nav__link"
              data-active={activePath === "/templates"}
              aria-current={activePath === "/templates" ? "page" : undefined}
            >
              Templates
            </Link>
            <Link
              href="/faq"
              className="subpage-nav__link"
              data-active={activePath === "/faq"}
              aria-current={activePath === "/faq" ? "page" : undefined}
            >
              FAQ
            </Link>
          </nav>

          <Link href="/signin" className="subpage-nav__cta">
            <span>Get started</span>
            <FiArrowRight aria-hidden="true" />
          </Link>
        </div>
      </header>
    );
  }

  return (
    <nav className="landing__header">
      <div className="landing__header-inner">
        <Link href="/" className="landing__logo" aria-label="Make-A-Site home">
          Make-A-Site<span>.</span>
        </Link>

        <div className="landing__header-actions">
          <Link href="/templates" className="landing__nav-link">
            Templates
          </Link>

          <Link href="/signin" className="landing__nav-cta">
            Get started{" "}
            <span>
              <FiArrowRight aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
