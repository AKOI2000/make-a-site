import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import "./not-found.scss";

export default function GiftNotFound() {
  return (
    <main className="gift-not-found">
      <div className="gift-not-found__top">
        <Link href="/" className="gift-not-found__brand">
          {SITE_NAME}
        </Link>
        <span className="gift-not-found__code">404 / UNAVAILABLE</span>
      </div>

      <div className="gift-not-found__center">
        <p className="gift-not-found__num" aria-hidden="true">
          404
        </p>

        <div className="gift-not-found__copy">
          <h1 className="gift-not-found__title">
            This gift isn&apos;t open yet.
          </h1>
          <p className="gift-not-found__lead">
            It might still be a private draft, moved to a new address, or the
            link has a small typo. Ask the person who sent it to double-check.
          </p>

          <div className="gift-not-found__actions">
            <Link href="/" className="gift-not-found__btn">
              Make your own gift
            </Link>
          </div>
        </div>
      </div>

      <div className="gift-not-found__foot" aria-hidden="true">
        <span>PRIVATE BY DEFAULT</span>
        <span>ONLY VISIBLE ONCE PUBLISHED</span>
      </div>
    </main>
  );
}
