import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import "./header.scss";

export default function Header() {
  return (
    <nav className="landing__header">
      <div className="landing__header-inner">
        <Link href="/" className="landing__logo" aria-label="Make-A-Site home">
          Make-A-Site<span>.</span>
        </Link>

        <Link href="/signin" className="landing__nav-cta">
          Get started{" "}
          <span>
            <FaArrowRight />
          </span>
        </Link>
      </div>
    </nav>
  );
}
