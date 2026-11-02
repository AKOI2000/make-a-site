import Link from "next/link";
import "./footer.scss";

export default function Footer() {
  return (
    <footer className="landing__footer">
      <Link href="/" className="landing__logo">
        Make-A-Site<span>.</span>
      </Link>
      <p>Made for meaningful moments.</p>
      <span>© {new Date().getFullYear()} Make-A-Site</span>
    </footer>
  );
}
