import Link from "next/link";
import "./header.scss";

export default function Header() {
  return (
    <header className="landing__header">
      <Link href="/" className="landing__logo">
        Make-A-Site<span>.</span>
      </Link>

      <nav className="landing__nav">
        <Link href="#how-it-works">How it works</Link>
        <Link href="/signin" className="landing__nav-cta">
          Get started
        </Link>
      </nav>
    </header>
  );
}
