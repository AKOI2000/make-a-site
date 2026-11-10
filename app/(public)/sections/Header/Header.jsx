import Link from "next/link";
import "./header.scss";

export default function Header() {
  return (
    <header className="landing__header">
      <Link href="/" className="landing__logo" aria-label="Make-A-Site home">
        Make-A-Site<span>.</span>
      </Link>
      <nav className="landing__nav" aria-label="Main navigation">
        <Link href="#features">What you can make</Link>
        <Link href="#how-it-works">How it works</Link>
      </nav>
      <Link href="/signin" className="landing__nav-cta">
        Get started <span aria-hidden="true">↗</span>
      </Link>
    </header>
  );
}
